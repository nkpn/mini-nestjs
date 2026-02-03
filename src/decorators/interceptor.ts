import "reflect-metadata";

type InterceptorToken = {
  intercept: (ctx: any, next: () => any) => any;
} | Function;

const INTERCEPTORS_METADATA = "mini-nest:interceptors";

export function UseInterceptor(
  ...interceptors: InterceptorToken[]
): ClassDecorator & MethodDecorator {
  const decorator: ClassDecorator & MethodDecorator = (
    target: any,
    propertyKey?: string | symbol,
  ) => {
    const metaTarget = propertyKey ? target.constructor : target;
    const existing = Reflect.getMetadata(INTERCEPTORS_METADATA, metaTarget, propertyKey!) ?? [];
    Reflect.defineMetadata(
      INTERCEPTORS_METADATA,
      existing.concat(interceptors),
      metaTarget,
      propertyKey!,
    );
  };

  return decorator;
}
