import type { Request, Response, NextFunction } from "express";

export type GuardToken = { canActivate: (ctx: any) => boolean } | Function;

export function runGuards(guards: GuardToken[], ctx: any): boolean {
  for (const guard of guards) {
    if (guard && typeof (guard as any).canActivate === "function") {
      if (!(guard as any).canActivate(ctx)) return false;
      continue;
    }
    if (typeof guard === "function") {
      try {
        const instance = new (guard as any)();
        if (typeof instance.canActivate === "function") {
          if (!instance.canActivate(ctx)) return false;
          continue;
        }
      } catch {
        // ignore, fall through
      }
      if (!(guard as any)(ctx)) return false;
    }
  }
  return true;
}

export function GuardsMiddleware(guards: GuardToken[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ctx = { req, res };
    const ok = runGuards(guards, ctx);
    if (!ok) {
      return res.status(403).json({ message: "Forbidden" });
    }
    return next();
  };
}
