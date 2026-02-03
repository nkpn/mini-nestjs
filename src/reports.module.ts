import { Module } from "./decorators/module";
import { ReportsController } from "./controllers/reports.controller";
import { UsersModule } from "./users.module";

@Module({
  controllers: [ReportsController],
  providers: [],
  imports: [UsersModule],
})
export class ReportsModule {}
