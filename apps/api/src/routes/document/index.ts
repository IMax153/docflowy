import { HttpApiGroup, HttpApiEndpoint } from "@effect/platform";
import {
  DocumentRequest,
  DocumentResponse,
  DocumentsListResponse,
} from "./schema.js";

export class DocumentApi extends HttpApiGroup.make("document")
  .add(
    HttpApiEndpoint.get("getDocument", "/:id")
      .addSuccess(DocumentResponse)
  )
  .add(
    HttpApiEndpoint.get("listDocuments", "/").addSuccess(
      DocumentsListResponse
    )
  )
  .prefix("/documents") {}

// Export handlers
export { getDocumentHandler } from "./document.js";
export { listDocumentsHandler } from "./documents.js";
