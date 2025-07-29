import { Effect } from "effect";
import { UploadResult } from "./schema.js";
import { Vectara } from "../../services/Vectara.js";
import { HttpServerRequest } from "@effect/platform";
import * as crypto from "crypto";

export const uploadHandler = (_: any) => {
  return Effect.gen(function* (_) {
    const vectara = yield* Vectara;

    // Parse multipart form data using the original approach
    const formData = yield* HttpServerRequest.persistedMultipart;

    // Find the file field
    const fileField = (formData as any)["file"];

    if (!fileField || !Array.isArray(fileField) || fileField.length === 0) {
      yield* Effect.log("❌ No file provided");
      return new UploadResult({
        success: false,
        fileName: "",
        fileUrl: "",
        message: "No file provided",
        contentType: "",
        fileSize: 0,
      });
    }

    const persistedFile = fileField[0] as any;
    const fileName = persistedFile.name || "unknown-file";
    const contentType = persistedFile.contentType || "application/octet-stream";
    const fileSize = persistedFile.size || 0; // Provide fallback for fileSize

    // Generate a unique filename to avoid conflicts
    const timestamp = Date.now();
    const randomId = crypto.randomBytes(8).toString("hex");
    const extension = fileName.split(".").pop() || "";
    const uniqueFileName = `${timestamp}-${randomId}.${extension}`;

    // Upload to Vectara using the file path directly
    yield* vectara.uploadDocumentFromPath(persistedFile.path, uniqueFileName);
    yield* Effect.log("✅ File uploaded successfully to Vectara", {
      fileName: uniqueFileName,
      originalName: fileName,
      contentType,
      fileSize,
    });

    return new UploadResult({
      success: true,
      fileName,
      fileUrl: `vectara://${uniqueFileName}`,
      message: `File uploaded successfully to Vectara (${contentType})`,
      contentType,
      fileSize,
    });
  });
};
