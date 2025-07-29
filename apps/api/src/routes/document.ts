import { Effect, Schema } from "effect";
import {
  HttpRouter,
  HttpServerResponse,
  HttpServerRequest,
} from "@effect/platform";
import { Vectara } from "../services/Vectara.js";

interface DocumentRequest {
  documentId: string;
}

interface DocumentResponse {
  success: boolean;
  documentId: string;
  title: string;
  text: string;
  metadata: Record<string, unknown>;
  parts: any[];
  tables: any[];
  message: string;
}

export const documentHandler = HttpRouter.post(
  "/document",
  Effect.gen(function* (_) {
    const vectara = yield* Vectara;

    // Parse JSON body
    const body = yield* HttpServerRequest.schemaBodyJson(
      Schema.Struct({
        documentId: Schema.String,
      })
    );

    const { documentId } = body;

    if (!documentId) {
      yield* Effect.log("❌ No document ID provided");
      return yield* HttpServerResponse.json(
        { success: false, message: "No document ID provided" },
        { status: 400 }
      );
    }

    yield* Effect.log(`📄 Retrieving document: ${documentId}`);

    try {
      // Retrieve document content from Vectara
      const documentContent = yield* vectara.getDocumentText(documentId);

      yield* Effect.log("✅ Document retrieved successfully", {
        documentId,
        textLength: documentContent.text.length,
        partsCount: documentContent.parts.length,
      });

      const result: DocumentResponse = {
        success: true,
        documentId: documentContent.documentId,
        title: documentContent.title,
        text: documentContent.text,
        metadata: documentContent.metadata,
        parts: documentContent.parts,
        tables: documentContent.tables,
        message: `Document retrieved successfully. Content length: ${documentContent.text.length} characters.`,
      };

      return yield* HttpServerResponse.json(result);
    } catch (error) {
      yield* Effect.logError("❌ Failed to retrieve document", error, {
        documentId,
      });

      return yield* HttpServerResponse.json(
        {
          success: false,
          message: `Failed to retrieve document: ${
            error instanceof Error ? error.message : "Unknown error"
          }`,
        },
        { status: 500 }
      );
    }
  })
);

export const listDocumentsHandler = HttpRouter.get(
  "/documents",
  Effect.gen(function* (_) {
    const vectara = yield* Vectara;

    yield* Effect.log("📋 Listing documents in corpus");

    try {
      const documents = yield* vectara.listDocuments();

      yield* Effect.log("✅ Documents listed successfully", {
        totalDocuments: documents.data?.length || 0,
      });

      return yield* HttpServerResponse.json({
        success: true,
        documents: documents.data || [],
        totalDocuments: documents.data?.length || 0,
        message: `Found ${documents.data?.length || 0} documents in corpus.`,
      });
    } catch (error) {
      yield* Effect.logError("❌ Failed to list documents", error);

      return yield* HttpServerResponse.json(
        {
          success: false,
          message: `Failed to list documents: ${
            error instanceof Error ? error.message : "Unknown error"
          }`,
        },
        { status: 500 }
      );
    }
  })
);
