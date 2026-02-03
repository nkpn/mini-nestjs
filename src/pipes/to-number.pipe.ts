import { BadRequestException } from "../http/http-exception";

export class ToNumberPipe {
  transform(value: any) {
    const num = Number(value);
    if (Number.isNaN(num)) {
      throw new BadRequestException("Validation failed: not a number");
    }
    return num;
  }
}
