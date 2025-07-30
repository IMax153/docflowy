import { Effect, Config } from "effect";
import * as fs from "fs";
import { VectaraClient } from "vectara";
import { Blob } from "buffer";

export class Vectara extends Effect.Service<Vectara>()("Vectara", {
  effect: Effect.gen(function* (_) {
    const VECTARA_API_KEY = yield* Config.string("VECTARA_API_KEY");
    const VECTARA_CORPUS_ID = yield* Config.string("VECTARA_CORPUS_ID");

    const client = new VectaraClient({ apiKey: VECTARA_API_KEY });

    return {
      uploadDocumentFromPath: (filePath: string, fileName: string) =>
        Effect.gen(function* (_) {
          // Check if file exists
          yield* Effect.tryPromise(() => fs.promises.access(filePath));
          yield* Effect.log(`📁 File exists: ${filePath}`);

          // Get file stats for logging
          const stats = yield* Effect.tryPromise(() =>
            fs.promises.stat(filePath)
          );
          yield* Effect.log(`📊 File size: ${stats.size} bytes`);

          // Read file as buffer and upload as Blob
          const fileBuffer = yield* Effect.tryPromise(() =>
            fs.promises.readFile(filePath)
          );
          const blob = new Blob([fileBuffer]);
          yield* Effect.log(`🚀 Starting upload to Vectara: ${fileName}`);

          yield* Effect.tryPromise(async () => {
            await client.upload.file(blob, VECTARA_CORPUS_ID, {
              filename: fileName,
            });
          });

          yield* Effect.log(`✅ Upload completed: ${fileName}`);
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
          console.log("🐻", response);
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

      listDocuments: () =>
        Effect.tryPromise(async () => {
          const response = await client.documents.list(VECTARA_CORPUS_ID);
          return response;
        }),

      getDocumentText: (docId: string) =>
        Effect.gen(function* (_) {
          yield* Effect.log(`📄 Retrieving document content for: ${docId}`);

          const document = yield* Effect.tryPromise(async () => {
            return await client.documents.getCorpusDocument(
              VECTARA_CORPUS_ID,
              docId
            );
          });

          // Log the raw document and each part's text type/constructor
          // eslint-disable-next-line no-console
          console.log("RAW VECTARA DOCUMENT:", document);
          if (document.parts && document.parts.length > 0) {
            document.parts.forEach((part: any, idx: number) => {
              // eslint-disable-next-line no-console
              console.log(
                `Part[${idx}] text type:`,
                typeof part.text,
                "constructor:",
                part.text?.constructor?.name,
                "value:",
                part.text
              );
            });
          }

          yield* Effect.log(`✅ Document retrieved successfully: ${docId}`);

          // Extract text content from document parts
          const textContent =
            document.parts
              ?.map((part: any) => part.text || "")
              .filter((text: string) => text.length > 0)
              .join("\n\n") || "";

          return {
            documentId: docId,
            title: docId,
            text: textContent,
            metadata: document.metadata || {},
            parts: document.parts || [],
            tables: document.tables || [],
          };
        }),
    };
  }),
}) {}
