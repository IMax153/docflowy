import { Effect, Schema } from "effect";
import { DocumentResponse } from "./schema.js";
import { Vectara } from "../../services/Vectara.js";
import { HttpServerRequest } from "@effect/platform";

export const getDocumentHandler = (_: any) => {
  return Effect.gen(function* (_) {
    const vectara = yield* Vectara;

    // Parse JSON body using the original approach
    const body = yield* HttpServerRequest.schemaBodyJson(
      Schema.Struct({
        documentId: Schema.String,
      })
    );

    const { documentId } = body;

    if (!documentId) {
      yield* Effect.log("❌ No document ID provided");
      return new DocumentResponse({
        success: false,
        documentId: "",
        title: "",
        text: "",
        metadata: {},
        parts: [],
        tables: [],
        message: "No document ID provided",
      });
    }

    yield* Effect.log(`📄 Retrieving document: ${documentId}`);

    // Use Effect.catchAll to handle Vectara errors gracefully
    const result = yield* Effect.gen(function* (_) {
      const documentContent = yield* vectara.getDocumentText(documentId);

      yield* Effect.log("✅ Document retrieved successfully", {
        documentId,
        textLength: documentContent.text.length,
        partsCount: documentContent.parts.length,
      });

      return new DocumentResponse({
        success: true,
        documentId: documentContent.documentId,
        title: documentContent.title,
        text: documentContent.text,
        metadata: documentContent.metadata,
        parts: documentContent.parts,
        tables: documentContent.tables,
        message: `Document retrieved successfully. Content length: ${documentContent.text.length} characters.`,
      });
    }).pipe(
      Effect.catchAll((error) => {
        return Effect.sync(() => {
          const errorMessage =
            error instanceof Error ? error.message : "Unknown error";
          return new DocumentResponse({
            success: false,
            documentId,
            title: "",
            text: "",
            metadata: {},
            parts: [],
            tables: [],
            message: `Failed to retrieve document: ${errorMessage}`,
          });
        });
      })
    );

    return result;
  });
};
