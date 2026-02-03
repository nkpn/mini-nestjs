type Token = string | symbol;

export function Inject(token: Token) {
  return function (target: any, _propertyKey: string | symbol, parameterIndex: number) {
    const existing = Reflect.getMetadata("mini-nest:inject", target) ?? {};
    existing[parameterIndex] = token;
    Reflect.defineMetadata("mini-nest:inject", existing, target);
  };
}
