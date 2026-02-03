import "reflect-metadata";

type GuardToken = { canActivate: (ctx: any) => boolean } | Function;

const GUARDS_METADATA = "mini-nest:guards";

export function UseGuard(...guards: GuardToken[]): ClassDecorator & MethodDecorator {
  const decorator: ClassDecorator & MethodDecorator = (target: any, propertyKey?: string | symbol) => {
    const metaTarget = propertyKey ? target.constructor : target;
    const existing = Reflect.getMetadata(GUARDS_METADATA, metaTarget, propertyKey!) ?? [];
    Reflect.defineMetadata(GUARDS_METADATA, existing.concat(guards), metaTarget, propertyKey!);
  };

  return decorator;
}
