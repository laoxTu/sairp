export interface EntryDesc {
  meta: Record<string, any>;
  views: string[];
}
export interface Entry {
  path: string;
  content: {
    type: string;
    desc: EntryDesc;
    data: Record<string, any>;
  } | null;
}
export type EntryChanges = Entry[];
