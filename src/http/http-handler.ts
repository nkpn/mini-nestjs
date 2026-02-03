
import "reflect-metadata";

// 1) read metadata (prefix + routes) from controller class
// 2) create controller instance via container
// 3) register routes in HTTP layer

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

export function HttpHandler(
  app: AppType,
  container: ContainerType,
  controllers: ControllerClass[],
) {
  for (const Controller of controllers) {
    const prefix = readMetadata<string>(PREFIX_KEYS, Controller) ?? "";
    const routes = readMetadata<RouteDefinition[]>(ROUTES_KEYS, Controller) ?? [];
    const instance = container.resolve(Controller);

    for (const route of routes) {
      const method = route.method.toLowerCase();
      const handlerKey = route.handlerName ?? route.key;
      if (!handlerKey) {
        throw new Error(`Route handler name is missing on ${Controller.name}`);
      }

      const handler = (instance as any)[handlerKey].bind(instance);
      const path = joinPath(prefix, route.path);
      const register = (app as any)[method] as ((path: string, handler: any) => void) | undefined;

      if (typeof register !== "function") {
        throw new Error(`HTTP method not supported: ${method}`);
      }

      register.call(app, path, handler);
    }
  }
}
