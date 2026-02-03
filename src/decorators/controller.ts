import "reflect-metadata";

export function Controller(prefix = ""): ClassDecorator {
  return (target) => {
    Reflect.defineMetadata( "mini-nest:prefix", prefix, target);
  };
}
