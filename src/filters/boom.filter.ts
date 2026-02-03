export class BoomFilter {
  catch(err: any, ctx: { res: any }) {
    if (err && err.message === "boom") {
      ctx.res.status(418).json({ message: "Boom handled by filter" });
      return true;
    }
    return false;
  }
}
