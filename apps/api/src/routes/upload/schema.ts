import { Schema } from "effect";

export class UploadResult extends Schema.Class<UploadResult>("UploadResult")({
  success: Schema.Boolean,
  fileName: Schema.String,
  fileUrl: Schema.String,
  message: Schema.String,
  contentType: Schema.String,
  fileSize: Schema.Number,
}) {}
