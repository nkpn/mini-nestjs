export class WrapInterceptor {
  intercept(_ctx: any, next: () => any) {
    const result = next();
    if (result && typeof result === "object" && !Array.isArray(result)) {
      return { data: result, intercepted: true };
    }
    return result;
  }
}
