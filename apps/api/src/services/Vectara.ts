import { Effect } from "effect";
import * as fsSync from "fs";
import { AppConfig } from "./AppConfig.js";
import { VectaraClient } from "vectara";

export class Vectara extends Effect.Service<Vectara>()("Vectara", {
  effect: Effect.gen(function* (_) {
    const config = yield* _(AppConfig);

    // ! FIX THIS
    // @ts-expect-error fucking config is not working
    config.vectara = {
      apiKey: "zwt_ApXOKPp8NXntwp19Gf5GYNpn4c3kcOH5bAxXIQ",
      corpusId: "Default",
    };

    const client = new VectaraClient({ apiKey: config.vectara.apiKey });

    return {
      uploadDocumentFromBuffer: (fileBuffer: Buffer, fileName: string) =>
        Effect.tryPromise(async () => {
          // Create a ReadStream from the buffer using a temporary file
          const tempPath = `/tmp/${fileName}`;
          await fsSync.promises.writeFile(tempPath, fileBuffer);
          const readStream = fsSync.createReadStream(tempPath);
          await client.upload.file(readStream, config.vectara.corpusId, {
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
              `Would search for "${query}" in Vectara corpus ${config.vectara.corpusId}`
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
  dependencies: [AppConfig.Default],
}) {}
