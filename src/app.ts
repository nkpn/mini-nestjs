import { NestFactory } from "./core/nest-factory";
import { AppModule } from "./app.module";
import { ToNumberPipe } from "./pipes/to-number.pipe";
import { TrimPipe } from "./pipes/trim.pipe";
import { HttpExceptionFilter } from "./http/http-exception-filter";
import { PassGuard } from "./guards/pass.guard";
import { WrapInterceptor } from "./interceptors/wrap.interceptor";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(TrimPipe);
  app.useGlobalGuards(PassGuard);
  app.useGlobalInterceptors(WrapInterceptor);
  app.useGlobalFilters(new HttpExceptionFilter());
  await app.listen(3000);
  console.log("Hello World");
}

bootstrap();
