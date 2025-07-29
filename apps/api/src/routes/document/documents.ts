import { Effect } from "effect";
import { DocumentsListResponse } from "./schema.js";
import { Vectara } from "../../services/Vectara.js";

export const listDocumentsHandler = (_: any) => {
  return Effect.gen(function* (_) {
    const vectara = yield* Vectara;

    yield* Effect.log("📋 Listing documents in corpus");

    // Use Effect.catchAll to handle Vectara errors gracefully
    const result = yield* Effect.gen(function* (_) {
      const documents = yield* vectara.listDocuments();

      yield* Effect.log("✅ Documents listed successfully", {
        totalDocuments: (documents as any).data?.length || 0,
      });

      return new DocumentsListResponse({
        success: true,
        documents: (documents as any).data || [],
        totalDocuments: (documents as any).data?.length || 0,
        message: `Found ${
          (documents as any).data?.length || 0
        } documents in corpus.`,
      });
    }).pipe(
      Effect.catchAll((error) => {
        return Effect.sync(() => {
          const errorMessage =
            error instanceof Error ? error.message : "Unknown error";
          return new DocumentsListResponse({
            success: false,
            documents: [],
            totalDocuments: 0,
            message: `Failed to list documents: ${errorMessage}`,
          });
        });
      })
    );

    return result;
  });
};
