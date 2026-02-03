import "reflect-metadata";

type Constructor<T = any> = new (...args: any[]) => T;
type Token<T = any> = Constructor<T> | string | symbol;
type Factory<T> = (c: Container) => T;

class Container {
  private registered = new Map<Token<any>, Factory<any>>();
  private singletons = new Map<Token<any>, unknown>();

  private createWithDependencies<T>(target: Constructor<T>): T {
    const paramTypes: unknown[] | undefined = Reflect.getMetadata(
      "design:paramtypes",
      target,
    );
    const injectTokens: Record<number, Token<any>> =
      Reflect.getMetadata("mini-nest:inject", target) ?? {};

    if (!paramTypes && target.length > 0) {
      throw new Error(
        `No metadata for ${target.name}. Add @Injectable().`,
      );
    }

    const dependencies = (paramTypes ?? []).map((dep, index) => {
      const token = injectTokens[index] ?? (dep as Token);
      return this.resolve(token);
    });

    return new target(...dependencies);
  }

  register<T>(token: Token<T>, factory?: Factory<T>) {
    if (this.registered.has(token)) {
      throw new Error(`Token ${this.tokenToString(token)} is already registered`);
    }

    if (!factory && !this.isConstructor(token)) {
      throw new Error(`Token ${this.tokenToString(token)} requires a factory`);
    }

    const create = factory ?? ((c) => c.createWithDependencies(token as Constructor<T>));
    this.registered.set(token, create);
  }

  registerIfAbsent<T>(token: Token<T>, factory?: Factory<T>) {
    if (this.registered.has(token)) return;
    this.register(token, factory);
  }

  resolve<T>(token: Token<T>): T {
    if (this.singletons.has(token)) {
      return this.singletons.get(token) as T;
    }

    const registeredToken = this.registered.get(token);

    if (registeredToken) {
      const instance = registeredToken(this);
      this.singletons.set(token, instance);
      return instance;
    }

    if (!this.isConstructor(token)) {
      throw new Error(`Token ${this.tokenToString(token)} is not registered`);
    }

    const instance = this.createWithDependencies(token);
    this.singletons.set(token, instance);
    return instance;
  }

  private isConstructor<T>(token: Token<T>): token is Constructor<T> {
    return typeof token === "function";
  }

  private tokenToString(token: Token): string {
    if (typeof token === "string") return token;
    if (typeof token === "symbol") return token.toString();
    return token.name || "<anonymous>";
  }
}

export const container = new Container();

// @Injectable()
// class Logger {}

// @Injectable()
// class UserService {
//   constructor(public logger: Logger) {}
// }

// container.register(Logger);
// container.register(UserService);
// container.resolve(UserService);
