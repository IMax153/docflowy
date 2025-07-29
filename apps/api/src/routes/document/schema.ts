import { Schema } from "effect";

export class DocumentRequest extends Schema.Class<DocumentRequest>(
  "DocumentRequest"
)({
  documentId: Schema.String,
}) {}

export class DocumentResponse extends Schema.Class<DocumentResponse>(
  "DocumentResponse"
)({
  success: Schema.Boolean,
  documentId: Schema.String,
  title: Schema.String,
  text: Schema.String,
  metadata: Schema.Record({ key: Schema.String, value: Schema.Any }),
  parts: Schema.Array(Schema.Any),
  tables: Schema.Array(Schema.Any),
  message: Schema.String,
}) {}

export class DocumentsListResponse extends Schema.Class<DocumentsListResponse>(
  "DocumentsListResponse"
)({
  success: Schema.Boolean,
  documents: Schema.Array(Schema.Any),
  totalDocuments: Schema.Number,
  message: Schema.String,
}) {}
