import "reflect-metadata";
import express, { type Express } from "express";
import { container } from "../container/container";
import { HttpHandler } from "../http/http-handler";
import { getModuleMetadata, type ModuleMetadata } from "../decorators/module";

// NestFactory flow:
// 1) walk module graph (imports tree)
// 2) collect providers (and exported providers)
// 3) register providers in DI container
// 4) create HTTP app (express)
// 5) collect controllers
// 6) register routes via HttpHandler
// 7) return NestApplication with listen()

function walkModules(root: any, visited = new Set<any>()) {
  if (visited.has(root)) return;
  visited.add(root);

  const meta = getModuleMetadata(root);
  const imports = meta.imports ?? [];
  for (const mod of imports) {
    walkModules(mod, visited);
  }
}

function collectProviders(root: any): any[] {
  const result: any[] = [];
  const visited = new Set<any>();

  const visit = (mod: any) => {
    if (visited.has(mod)) return;
    visited.add(mod);

    const meta = getModuleMetadata(mod);
    const imports = meta.imports ?? [];
    for (const m of imports) visit(m);

    const providers = meta.providers ?? [];
    const exports = meta.exports ?? [];

    result.push(...providers);

    if (exports.length > 0) {
      result.push(...exports);
    }
  };

  visit(root);
  return result;
}

function collectControllers(root: any): any[] {
  const result: any[] = [];
  const visited = new Set<any>();

  const visit = (mod: any) => {
    if (visited.has(mod)) return;
    visited.add(mod);

    const meta: ModuleMetadata = getModuleMetadata(mod);
    const imports = meta.imports ?? [];
    for (const m of imports) visit(m);

    const controllers = meta.controllers ?? [];
    result.push(...controllers);
  };

  visit(root);
  return result;
}

export class NestApplication {
  private globalPipes: any[] = [];
  private globalGuards: any[] = [];
  private globalInterceptors: any[] = [];
  private globalFilters: any[] = [];

  constructor(private readonly app: Express) {}

  useGlobalPipes(...pipes: any[]) {
    this.globalPipes.push(...pipes);
  }

  useGlobalGuards(...guards: any[]) {
    this.globalGuards.push(...guards);
  }

  useGlobalInterceptors(...interceptors: any[]) {
    this.globalInterceptors.push(...interceptors);
  }

  useGlobalFilters(...filters: any[]) {
    this.globalFilters.push(...filters);
  }

  // starts HTTP server
  async listen(port: number) {
    return new Promise<void>((resolve) => {
      this.app.listen(port, () => resolve());
    });
  }

  _getGlobals() {
    return {
      pipes: this.globalPipes,
      guards: this.globalGuards,
      interceptors: this.globalInterceptors,
      filters: this.globalFilters,
    };
  }
}

export class NestFactory {
  static async create(rootModule: any) {
    // 1) ensure module graph is traversed
    walkModules(rootModule);

    // 2) register all providers
    const providers = collectProviders(rootModule);
    for (const provider of providers) {
      container.registerIfAbsent(provider);
    }

    // 3) create express app
    const app = express();
    app.use(express.json());

    // 4) register controllers in HTTP layer
    const controllers = collectControllers(rootModule);
    const nestApp = new NestApplication(app);
    HttpHandler(app, container, controllers, nestApp._getGlobals());

    // 5) return app wrapper
    return nestApp;
  }
}
