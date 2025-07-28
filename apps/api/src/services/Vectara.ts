import { Effect, Config } from "effect";
import * as fsSync from "fs";
import { VectaraClient } from "vectara";

export class Vectara extends Effect.Service<Vectara>()("Vectara", {
  effect: Effect.gen(function* (_) {
    const VECTARA_API_KEY = yield* Config.string("VECTARA_API_KEY");
    const VECTARA_CORPUS_ID = yield* Config.string("VECTARA_CORPUS_ID");

    yield* Effect.logInfo("🔍 Vectara service initialized", {
      VECTARA_API_KEY,
      VECTARA_CORPUS_ID,
    });

    const client = new VectaraClient({ apiKey: VECTARA_API_KEY });

    return {
      uploadDocumentFromBuffer: (fileBuffer: Buffer, fileName: string) =>
        Effect.tryPromise(async () => {
          // Create a ReadStream from the buffer using a temporary file
          const tempPath = `/tmp/${fileName}`;
          await fsSync.promises.writeFile(tempPath, fileBuffer);
          const readStream = fsSync.createReadStream(tempPath);
          await client.upload.file(readStream, VECTARA_CORPUS_ID, {
            filename: fileName,
          });
          // Clean up temp file
          await fsSync.promises.unlink(tempPath);
        }),

      search: (query: string) =>
        Effect.gen(function* (_) {
          // TODO: Implement actual Vectara search - need to check correct API
          yield* _(
            Effect.log(
              `Would search for "${query}" in Vectara corpus ${VECTARA_CORPUS_ID}`
            )
          );
          return [];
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
