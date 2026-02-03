import "reflect-metadata";
import { ArgumentMetadata } from "../types";

export function Param(data?: string) {
  return function (target: any, name: string, idx: number) {
    const paramTypes = Reflect.getMetadata("design:paramtypes", target, name) ?? [];
    const metatype = paramTypes[idx];
    const params: Array<ArgumentMetadata> =
      Reflect.getMetadata("mini-nest:params", target.constructor, name) ?? [];
    params.push({ index: idx, metatype, type: "param", data, name });
    Reflect.defineMetadata("mini-nest:params", params, target.constructor, name);
  };
}

export function Body() {
  return function (target: any, name: string, idx: number) {
    const paramTypes = Reflect.getMetadata("design:paramtypes", target, name) ?? [];
    const metatype = paramTypes[idx];
    const params: Array<ArgumentMetadata> =
      Reflect.getMetadata("mini-nest:params", target.constructor, name) ?? [];
    params.push({ index: idx, type: "body", metatype, name });
    Reflect.defineMetadata("mini-nest:params", params, target.constructor, name);
  };
}

export function Query(data?: string) {
  return function (target: any, name: string, idx: number) {
    const paramTypes = Reflect.getMetadata("design:paramtypes", target, name) ?? [];
    const metatype = paramTypes[idx];
    const params: Array<ArgumentMetadata> =
      Reflect.getMetadata("mini-nest:params", target.constructor, name) ?? [];
    params.push({ index: idx, type: "query", metatype, data, name });
    Reflect.defineMetadata("mini-nest:params", params, target.constructor, name);
  };
}
