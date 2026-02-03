import { Module } from "./decorators/module";
import { UsersController } from "./controllers/users.controller";
import { UserService } from "./services/user.service";

@Module({
  controllers: [UsersController],
  providers: [UserService],
  exports: [UserService],
  imports: [],
})
export class UsersModule {}
