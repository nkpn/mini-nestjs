import { ZodError, type ZodSchema } from "zod";
import { BadRequestException } from "../http/http-exception";

export class ZodValidationPipe {
  constructor(private readonly schema: ZodSchema) {}

  transform(value: any) {
    try {
      return this.schema.parse(value);
    } catch (err) {
      if (err instanceof ZodError) {
        throw new BadRequestException("Validation failed");
      }
      throw err;
    }
  }
}
