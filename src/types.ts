export type ParamSource = "param" | "query" | "body";

export type ArgumentMetadata = {
  index: number;
  type: ParamSource;
  name?: string;
  data?: string;
  metatype?: unknown;
};
