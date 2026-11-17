// 插件描述符
export interface Manifest {
  id: string;
  sequence?: number;
  requires?: string[];
  api?: string;
  web?: string;
  disabled?: boolean;
}

export interface Headinfo {
  root: string;
  alias: string;
}

export interface Descriptor {
  manifest: Manifest;
  headinfo: Headinfo;
  relative: string;
  sequence: number;
}
