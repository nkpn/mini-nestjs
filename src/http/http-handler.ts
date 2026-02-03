
import "reflect-metadata";
import type { ArgumentMetadata } from "../types";
import { HttpException } from "./http-exception";
import { runGuards } from "./guards-middleware";

// HTTP handler flow (high level):
// 1) read controller metadata (prefix + routes)
// 2) create controller instance via DI
// 3) resolve method + handler name from route metadata
// 4) bind handler to controller instance
// 5) build final path and pick express registrar
// 6) collect metadata for params, pipes, guards, interceptors
// 7) run guards (block if forbidden)
// 8) handle methods without param decorators
// 9) extract param values + apply pipes
// 10) run interceptors + handler, then serialize result

type ControllerClass<T = any> = new (...args: any[]) => T;

type RouteDefinition = {
  method: string;
  path: string;
  handlerName?: string;
  key?: string;
};

type ContainerType = {
  resolve<T>(token: ControllerClass<T>): T;
};

type AppType = {
  get: (path: string, handler: any) => void;
  post: (path: string, handler: any) => void;
  put: (path: string, handler: any) => void;
  patch: (path: string, handler: any) => void;
  delete: (path: string, handler: any) => void;
};

const PREFIX_KEYS = ["mini-nest:prefix", "prefix"];
const ROUTES_KEYS = ["mini-nest:routes", "routes"];

function readMetadata<T>(keys: string[], target: Function): T | undefined {
  for (const key of keys) {
    const value = Reflect.getMetadata(key, target);
    if (value !== undefined) return value as T;
  }
  return undefined;
}

function joinPath(prefix = "", path = ""): string {
  const cleanPrefix = prefix.replace(/^\/+|\/+$/g, "");
  const cleanPath = path.replace(/^\/+|\/+$/g, "");

  if (!cleanPrefix && !cleanPath) return "/";
  if (!cleanPrefix) return `/${cleanPath}`;
  if (!cleanPath) return `/${cleanPrefix}`;
  return `/${cleanPrefix}/${cleanPath}`;
}

function extractParam(req: any, meta: ArgumentMetadata) {
  if (meta.type === "param") {
    return meta.data ? req.params?.[meta.data] : req.params;
  }
  if (meta.type === "query") {
    return meta.data ? req.query?.[meta.data] : req.query;
  }
  return req.body;
}

function applyPipes(value: any, pipes: any[], meta: ArgumentMetadata) {
  let current = value;
  for (const pipe of pipes) {
    if (pipe && typeof pipe.transform === "function") {
      current = pipe.transform(current, meta);
      continue;
    }
    if (typeof pipe === "function") {
      const isClass =
        /^class\s/.test(Function.prototype.toString.call(pipe)) ||
        typeof (pipe as any).prototype?.transform === "function";
      if (isClass) {
        const instance = new (pipe as any)();
        if (typeof instance.transform === "function") {
          current = instance.transform(current, meta);
          continue;
        }
      } else {
        current = pipe(current, meta);
        continue;
      }
    }
  }
  return current;
}

function applyInterceptors(interceptors: any[], ctx: any, handler: () => any) {
  let next = handler;
  for (let i = interceptors.length - 1; i >= 0; i -= 1) {
    const interceptor = interceptors[i];
    const prev = next;
    if (interceptor && typeof interceptor.intercept === "function") {
      next = () => interceptor.intercept(ctx, prev);
      continue;
    }
    if (typeof interceptor === "function") {
      try {
        const instance = new (interceptor as any)();
        if (typeof instance.intercept === "function") {
          next = () => instance.intercept(ctx, prev);
          continue;
        }
      } catch {
        // ignore, fall through to direct call
      }
      next = () => interceptor(ctx, prev);
    }
  }
  return next();
}

export function HttpHandler(
  app: AppType,
  container: ContainerType,
  controllers: ControllerClass[],
  globals: {
    pipes?: any[];
    guards?: any[];
    interceptors?: any[];
    filters?: any[];
  } = {},
) {
  for (const Controller of controllers) {
    // 1) read controller metadata (prefix + routes)
    const prefix = readMetadata<string>(PREFIX_KEYS, Controller) ?? "";
    const routes = readMetadata<RouteDefinition[]>(ROUTES_KEYS, Controller) ?? [];
    // 2) create controller instance via DI
    const instance = container.resolve(Controller);

    for (const route of routes) {
      // 3) resolve method + handler name from route metadata
      const method = route.method.toLowerCase();
      const handlerKey = route.handlerName ?? route.key;
      if (!handlerKey) {
        throw new Error(`Route handler name is missing on ${Controller.name}`);
      }

      // 4) bind handler to controller instance
      const rawHandler = (instance as any)[handlerKey].bind(instance);
      // 5) build final path and pick express registrar
      const path = joinPath(prefix, route.path);
      const register = (app as any)[method] as ((path: string, handler: any) => void) | undefined;

      if (typeof register !== "function") {
        throw new Error(`HTTP method not supported: ${method}`);
      }

      const handler = (req: any, res: any, next: any) => {
        // 6) collect metadata for params, pipes, guards, interceptors
        const params: ArgumentMetadata[] =
          Reflect.getMetadata("mini-nest:params", Controller, handlerKey) ?? [];
        const controllerPipes: any[] =
          Reflect.getMetadata("mini-nest:pipes", Controller) ?? [];
        const methodPipes: any[] =
          Reflect.getMetadata("mini-nest:pipes", Controller, handlerKey) ?? [];
        const paramPipesMap: Record<number, any[]> =
          Reflect.getMetadata("mini-nest:param-pipes", Controller, handlerKey) ?? {};
        const controllerGuards: any[] =
          Reflect.getMetadata("mini-nest:guards", Controller) ?? [];
        const methodGuards: any[] =
          Reflect.getMetadata("mini-nest:guards", Controller, handlerKey) ?? [];
        const controllerInterceptors: any[] =
          Reflect.getMetadata("mini-nest:interceptors", Controller) ?? [];
        const methodInterceptors: any[] =
          Reflect.getMetadata("mini-nest:interceptors", Controller, handlerKey) ?? [];
        const controllerFilters: any[] =
          Reflect.getMetadata("mini-nest:filters", Controller) ?? [];
        const methodFilters: any[] =
          Reflect.getMetadata("mini-nest:filters", Controller, handlerKey) ?? [];

        try {
          // 7) run guards (block if forbidden)
          const ctx = { req, res, controller: instance, handler: handlerKey };
          const guards = (globals.guards ?? []).concat(controllerGuards, methodGuards);
          if (!runGuards(guards, ctx)) {
            return res.status(403).json({ message: "Forbidden" });
          }

          // 8) handle methods without param decorators
          if (params.length === 0) {
            const result = applyInterceptors(
              (globals.interceptors ?? []).concat(
                controllerInterceptors,
                methodInterceptors,
              ),
              ctx,
              () => rawHandler(req, res, next),
            );
            if (result !== undefined) {
              return res.json(result);
            }
            return undefined;
          }

          // 9) extract param values + apply pipes
          const args: any[] = [];
          for (const meta of params) {
            const paramPipes = paramPipesMap[meta.index] ?? [];
            const allPipes = (globals.pipes ?? []).concat(
              controllerPipes,
              methodPipes,
              paramPipes,
            );
            const value = extractParam(req, meta);
            args[meta.index] = applyPipes(value, allPipes, meta);
          }
          // 10) run interceptors + handler, then serialize result
          const result = applyInterceptors(
            (globals.interceptors ?? []).concat(
              controllerInterceptors,
              methodInterceptors,
            ),
            ctx,
            () => rawHandler(...args),
          );
          if (result !== undefined) {
            return res.json(result);
          }
          return undefined;
        } catch (err) {
          console.error("[mini-nest] handler error:", err);
          if (err instanceof Error && err.stack) {
            console.error("[mini-nest] stack:", err.stack);
          }
          const filters = (globals.filters ?? []).concat(
            controllerFilters,
            methodFilters,
          );
          const ctx = { req, res, controller: instance, handler: handlerKey };
          for (const filter of filters) {
            if (filter && typeof filter.catch === "function") {
              if (filter.catch(err, ctx)) return undefined;
              continue;
            }
            if (typeof filter === "function") {
              try {
                const instanceFilter = new (filter as any)();
                if (typeof instanceFilter.catch === "function") {
                  if (instanceFilter.catch(err, ctx)) return undefined;
                  continue;
                }
              } catch {
                // ignore, fall through
              }
            }
          }
          if (err instanceof HttpException) {
            return res.status(err.status).json({ message: err.message });
          }
          return res.status(500).json({ message: "Internal Server Error" });
        }
      };

      register.call(app, path, handler);
    }
  }
}
