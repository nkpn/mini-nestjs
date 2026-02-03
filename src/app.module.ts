import { Module } from "./decorators/module";
import { UsersModule } from "./users.module";
import { ReportsModule } from "./reports.module";

@Module({
  controllers: [],
  providers: [],
  imports: [UsersModule, ReportsModule],
})
export class AppModule {}
