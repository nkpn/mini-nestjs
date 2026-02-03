import { container } from "src/container/container";

export function Injectable(): ClassDecorator {
  return function (target: any) {
    container.register(target, target);
  };
}
