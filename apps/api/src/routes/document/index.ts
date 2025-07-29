import { HttpApiGroup, HttpApiEndpoint } from "@effect/platform";
import {
  DocumentRequest,
  DocumentResponse,
  DocumentsListResponse,
} from "./schema.js";

export class DocumentApi extends HttpApiGroup.make("document")
  .add(
    HttpApiEndpoint.post("getDocument", "/document")
      .setPayload(DocumentRequest)
      .addSuccess(DocumentResponse)
  )
  .add(
    HttpApiEndpoint.get("listDocuments", "/documents").addSuccess(
      DocumentsListResponse
    )
  )
  .prefix("/document") {}

// Export handlers
export { getDocumentHandler } from "./document.js";
export { listDocumentsHandler } from "./documents.js";
