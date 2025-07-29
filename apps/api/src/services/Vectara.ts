import { Effect, Config } from "effect";
import * as fsSync from "fs";
import { VectaraClient } from "vectara";

export class Vectara extends Effect.Service<Vectara>()("Vectara", {
  effect: Effect.gen(function* (_) {
    const VECTARA_API_KEY = yield* Config.string("VECTARA_API_KEY");
    const VECTARA_CORPUS_ID = yield* Config.string("VECTARA_CORPUS_ID");

    const client = new VectaraClient({ apiKey: VECTARA_API_KEY });

    return {
      uploadDocumentFromPath: (filePath: string, fileName: string) =>
        Effect.tryPromise(async () => {
          const readStream = fsSync.createReadStream(filePath);
          await client.upload.file(readStream, VECTARA_CORPUS_ID, {
            filename: fileName,
          });
        }),

      search: (query: string) =>
        Effect.tryPromise(async () => {
          const response = await client.query({
            query,
            search: {
              corpora: [
                {
                  corpusKey: VECTARA_CORPUS_ID,
                },
              ],
            },
          });
          return response;
        }),

      labelDocument: (docId: string, labels: string[]) =>
        Effect.gen(function* (_) {
          // TODO: Implement actual Vectara labeling - need to check correct API
          yield* _(
            Effect.log(
              `Would label document ${docId} with labels: ${labels.join(", ")}`
            )
          );
        }),

      getDocumentText: (docId: string) =>
        Effect.gen(function* (_) {
          // TODO: Implement actual Vectara document retrieval - need to check correct API
          yield* _(Effect.log(`Would retrieve text for document ${docId}`));
          return "";
        }),
    };
  }),
}) {}
