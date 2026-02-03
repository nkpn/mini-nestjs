import "reflect-metadata";
import express from "express";
import { logMiddleware } from "./middlewares/log-middleware";
import { HttpHandler } from "./http/http-handler";
import { container } from "./container/container";
import { UsersController } from "./controllers/users.controller";

const app = express();
app.use(express.json());
app.use(logMiddleware)

const controllers: Array<new (...args: any[]) => any> = [UsersController];
HttpHandler(app, container, controllers);

app.listen(3000, () => {
  console.log("Hello World");
});
