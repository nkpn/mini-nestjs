export class TrimPipe {
  transform(value: any) {
    if (typeof value === "string") return value.trim();
    return value;
  }
}
