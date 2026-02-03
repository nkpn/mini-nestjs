import { Controller } from "../decorators/controller";
import { Get } from "../decorators/routes";

@Controller("users")
export class UsersController {
  @Get("profile")
  profile(_req: any, res: any) {
    res.json({ ok: true, from: "users/profile" });
  }
}
