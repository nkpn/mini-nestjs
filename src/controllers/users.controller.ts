import { Controller } from "../decorators/controller";
import { Get } from "../decorators/routes";
import { Param, Query, Body } from "../decorators/params";
import { UsePipe } from "../decorators/pipe";
import { UseGuard } from "../decorators/guard";
import { UseInterceptor } from "../decorators/interceptor";
import { UseFilter } from "../decorators/filter";
import { ToNumberPipe } from "../pipes/to-number.pipe";
import { ZodValidationPipe } from "../pipes/zod-validation.pipe";
import { z } from "zod";
import { UserService } from "../services/user.service";
import { ApiKeyGuard } from "../guards/api-key.guard";
import { WrapInterceptor } from "../interceptors/wrap.interceptor";
import { BoomFilter } from "../filters/boom.filter";

@Controller("users")
export class UsersController {
  constructor(private readonly users: UserService) {}

  @Get("profile")
  profile(_req: any, res: any) {
    res.json({ ok: true, from: "users/profile" });
  }

  @Get("profile/:id")
  profileById(@Param("id") @UsePipe(ToNumberPipe) id: number, @Query("sort") sort?: string) {
    return { ...this.users.getProfile(id), sort: sort ?? null };
  }

  @Get("secure")
  @UseGuard(ApiKeyGuard)
  @UseInterceptor(WrapInterceptor)
  secure() {
    return { ok: true, secure: true };
  }

  @Get("boom")
  @UseFilter(BoomFilter)
  boom() {
    throw new Error("boom");
  }

  @Get("echo")
  echo(@Body() @UsePipe(new ZodValidationPipe(z.object({ name: z.string() }))) body: any) {
    return body;
  }
}
