import { container } from "../container/container";

export function Injectable(): ClassDecorator {
  return function (target: any) {
    container.registerIfAbsent(target);
  };
}
