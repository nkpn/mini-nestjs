import "reflect-metadata";

type FilterToken = { catch: (err: any, ctx: any) => boolean | void } | Function;

const FILTERS_METADATA = "mini-nest:filters";

export function UseFilter(...filters: FilterToken[]): ClassDecorator & MethodDecorator {
  const decorator: ClassDecorator & MethodDecorator = (
    target: any,
    propertyKey?: string | symbol,
  ) => {
    const metaTarget = propertyKey ? target.constructor : target;
    const existing = Reflect.getMetadata(FILTERS_METADATA, metaTarget, propertyKey!) ?? [];
    Reflect.defineMetadata(FILTERS_METADATA, existing.concat(filters), metaTarget, propertyKey!);
  };

  return decorator;
}
