import { Controller } from "../decorators/controller";
import { Get } from "../decorators/routes";
import { Param } from "../decorators/params";
import { UsePipe } from "../decorators/pipe";
import { ToNumberPipe } from "../pipes/to-number.pipe";
import { UserService } from "../services/user.service";

@Controller("reports")
export class ReportsController {
  constructor(private readonly users: UserService) {}

  @Get("user/:id")
  reportByUser(@Param("id") @UsePipe(ToNumberPipe) id: number) {
    return { report: "ok", user: this.users.getProfile(id) };
  }
}
