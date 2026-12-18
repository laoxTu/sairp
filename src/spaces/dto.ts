export interface EntryDesc {
  type: string;
  meta: Record<string, any>;
  views: string[];
}
export interface Entry {
  path: string;
  content: {
    desc: EntryDesc;
    data: Record<string, any>;
  } | null;
}
export type EntryChanges = Entry[];
