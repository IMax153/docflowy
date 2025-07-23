import { Context, type Effect } from "effect";

export interface FileStorage {
  upload: (key: string, data: Buffer) => Effect.Effect<{ url: string }>;
  download: (key: string) => Effect.Effect<Buffer>;
  delete: (key: string) => Effect.Effect<void>;
}

export const FileStorage = Context.GenericTag<FileStorage>("FileStorage");
