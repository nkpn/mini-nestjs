import "reflect-metadata";

export type ModuleMetadata = {
  providers?: Array<any>;
  controllers?: Array<any>;
  imports?: Array<any>;
  exports?: Array<any>;
};

const MODULE_METADATA = "mini-nest:module";

export function Module(metadata: ModuleMetadata): ClassDecorator {
  return (target) => {
    Reflect.defineMetadata(MODULE_METADATA, metadata, target);
  };
}

export function getModuleMetadata(target: any): ModuleMetadata {
  return Reflect.getMetadata(MODULE_METADATA, target) ?? {};
}
