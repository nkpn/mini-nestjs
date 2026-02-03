import { HttpException } from "./http-exception";

export class HttpExceptionFilter {
  catch(err: any, ctx: { res: any }) {
    if (err instanceof HttpException) {
      ctx.res.status(err.status).json({ message: err.message });
      return true;
    }
    return false;
  }
}
