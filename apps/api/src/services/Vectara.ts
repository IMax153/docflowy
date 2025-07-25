import { Effect } from "effect";
import * as fsSync from "fs";
import { Config } from "./config.js";
import { VectaraClient } from "vectara";

export class Vectara extends Effect.Service<Vectara>()("Vectara", {
  effect: Effect.gen(function* (_) {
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
  }),
  dependencies: [Config.Default],
}) {}
