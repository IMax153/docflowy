import { Effect, Context, Layer } from "effect";
import * as fs from "fs/promises";
import * as fsSync from "fs";
import { Config } from "../config/index.js";
import { VectaraClient } from "vectara";

// Vectara Service Definition
export interface VectaraService {
  uploadDocument: (docPath: string) => Effect.Effect<void, Error>;
  search: (
    query: string
  ) => Effect.Effect<
    Array<{ docId: string; score: number; text: string }>,
    Error
  >;
  labelDocument: (
    docId: string,
    labels: string[]
  ) => Effect.Effect<void, Error>;
  getDocumentText: (docId: string) => Effect.Effect<string, Error>;
}

export const VectaraService =
  Context.GenericTag<VectaraService>("VectaraService");

// Live Layer Implementation
export const VectaraLive = Layer.effect(
  VectaraService,
  Effect.gen(function* (_) {
    const config = yield* _(Config);

    const client = new VectaraClient({ apiKey: config.vectara.apiKey });

    return {
      uploadDocument: (docPath: string) =>
        Effect.tryPromise(async () => {
          // Create a ReadStream for Vectara
          const readStream = fsSync.createReadStream(docPath);
          await client.upload.file(readStream, config.vectara.corpusId, {
            filename: docPath.split("/").pop()!,
          });
        }),

      search: (query: string) =>
        Effect.tryPromise(async () => {
          // TODO: Implement actual Vectara search - need to check correct API
          console.log(
            `Would search for "${query}" in Vectara corpus ${config.vectara.corpusId}`
          );
          return [];
        }),

      labelDocument: (docId: string, labels: string[]) =>
        Effect.tryPromise(async () => {
          // TODO: Implement actual Vectara labeling - need to check correct API
          console.log(
            `Would label document ${docId} with labels: ${labels.join(", ")}`
          );
        }),

      getDocumentText: (docId: string) =>
        Effect.tryPromise(async () => {
          // TODO: Implement actual Vectara document retrieval - need to check correct API
          console.log(`Would retrieve text for document ${docId}`);
          return "";
        }),
    };
  })
);
