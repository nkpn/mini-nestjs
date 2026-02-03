import "reflect-metadata";

type PipeToken = { transform: (value: any, meta?: any) => any } | Function;

export function UsePipe(...pipes: PipeToken[]): ClassDecorator & MethodDecorator & ParameterDecorator {
    const decorator: ClassDecorator & MethodDecorator & ParameterDecorator = (
    target: any,
    propertyKey?: string | symbol,
    third?: number | TypedPropertyDescriptor<any>,
  ) => {
    if (typeof third === "number") {
      const existing =
        Reflect.getMetadata("mini-nest:param-pipes", target.constructor, propertyKey!) ?? {};
      const list = existing[third] ?? [];
      existing[third] = list.concat(pipes);
      Reflect.defineMetadata("mini-nest:param-pipes", existing, target.constructor, propertyKey!);
      return;
    }

    const metaTarget = propertyKey ? target.constructor : target;
    const existing =
      Reflect.getMetadata("mini-nest:pipes", metaTarget, propertyKey!) ?? [];
    Reflect.defineMetadata("mini-nest:pipes", existing.concat(pipes), metaTarget, propertyKey!);
  };

  return decorator;
}
