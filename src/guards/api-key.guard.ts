export class ApiKeyGuard {
  canActivate(ctx: { req: any }) {
    const key = ctx.req?.headers?.["x-api-key"];
    return key === "secret";
  }
}
