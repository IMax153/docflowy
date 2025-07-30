import { HttpApiGroup, HttpApiEndpoint } from "@effect/platform";
import { DocumentResponse, DocumentsListResponse } from "./schema.js";
import { Auth } from "../../services/Auth.js";

export class DocumentApi extends HttpApiGroup.make("document")
  .add(HttpApiEndpoint.get("getDocument", "/:id").addSuccess(DocumentResponse))
  .add(
    HttpApiEndpoint.get("listDocuments", "/").addSuccess(DocumentsListResponse)
  )
  .middleware(Auth)
  .prefix("/documents") {}

// Export handlers
export { getDocumentHandler } from "./document.js";
export { listDocumentsHandler } from "./documents.js";
