import "reflect-metadata";

type Method = "get" | "post" | "put" | "patch" | "delete";

// create and define prefix + path + methods

export function createRoute(method: Method, path = '') {
    return function (target: any, handlerName: string) {
        const routes =
          Reflect.getMetadata("mini-nest:routes", target.constructor) ?? [];

        routes.push({ method, path, handlerName: handlerName });
        Reflect.defineMetadata("mini-nest:routes", routes, target.constructor);
    }
}

export const Get = (parameter = '') => createRoute('get', parameter);
export const Post = (parameter = "") => createRoute("post", parameter);
export const Put = (parameter = "") => createRoute("put", parameter);
export const Patch = (parameter = "") => createRoute("patch", parameter);
export const Delete = (parameter = "") => createRoute("delete", parameter);
