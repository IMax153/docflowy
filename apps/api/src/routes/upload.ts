import { Effect } from "effect";
import {
  HttpRouter,
  HttpServerResponse,
  HttpServerRequest,
} from "@effect/platform";
import { Vectara } from "../services/Vectara.js";
import * as crypto from "crypto";
import * as fs from "fs";

interface UploadResult {
  success: boolean;
  fileName: string;
  fileUrl: string;
  message: string;
  contentType: string;
  fileSize: number;
}

export const uploadHandler = HttpRouter.post(
  "/upload",
  Effect.gen(function* (_) {
    yield* Effect.log("🛜 POST /upload - Starting upload process");
    yield* Effect.logInfo("📝 Upload handler initialized");

    const vectara = yield* Vectara;
    yield* Effect.logInfo("🔗 Vectara service acquired");

    // Parse multipart form data
    yield* Effect.logInfo("🔄 Parsing multipart form data...");
    const formData = yield* HttpServerRequest.persistedMultipart;
    yield* Effect.logInfo("✅ Multipart form data parsed successfully", {
      formDataKeys: Object.keys(formData as Record<string, unknown>),
    });

    // Find the file field
    const fileField = (formData as any)["file"];
    yield* Effect.logInfo("🔍 File field extracted", {
      hasFileField: !!fileField,
      isArray: Array.isArray(fileField),
      length: Array.isArray(fileField) ? fileField.length : "N/A",
    });

    if (!fileField || !Array.isArray(fileField) || fileField.length === 0) {
      yield* Effect.log("❌ No file field found or file field is empty");
      yield* Effect.logInfo("🚫 File validation failed", {
        hasFileField: !!fileField,
        isArray: Array.isArray(fileField),
        length: Array.isArray(fileField) ? fileField.length : "N/A",
      });
      return yield* HttpServerResponse.json(
        { success: false, message: "No file provided" },
        { status: 400 }
      );
    }

    const persistedFile = fileField[0] as any;
    const fileName = persistedFile.name || "unknown-file";
    const contentType = persistedFile.contentType || "application/octet-stream";

    yield* Effect.logInfo("📄 File metadata extracted", {
      originalFileName: fileName,
      contentType,
      filePath: persistedFile.path,
      fileSize: persistedFile.size,
    });

    // Read file from disk
    yield* Effect.logInfo("📖 Reading file from disk...", {
      filePath: persistedFile.path,
    });
    const fileBuffer = yield* Effect.tryPromise(() =>
      fs.promises.readFile(persistedFile.path)
    );
    yield* Effect.logInfo("✅ File read successfully", {
      bufferSize: fileBuffer.length,
      bufferType: typeof fileBuffer,
    });

    // Generate a unique filename to avoid conflicts
    yield* Effect.logInfo("🆔 Generating unique filename...");
    const timestamp = Date.now();
    const randomId = crypto.randomBytes(8).toString("hex");
    const extension = fileName.split(".").pop() || "";
    const uniqueFileName = `${timestamp}-${randomId}.${extension}`;
    yield* Effect.logInfo("✅ Unique filename generated", {
      timestamp,
      randomId,
      extension,
      uniqueFileName,
      originalFileName: fileName,
    });

    // Upload to Vectara
    yield* Effect.logInfo("🚀 Starting Vectara upload...", {
      fileName: uniqueFileName,
      bufferSize: fileBuffer.length,
    });
    yield* vectara.uploadDocumentFromBuffer(fileBuffer, uniqueFileName);
    yield* Effect.log("✅ Vectara upload completed successfully", {
      fileName: uniqueFileName,
      originalName: fileName,
      contentType,
      vectaraUploaded: true,
    });
    yield* Effect.logInfo("🎉 Vectara upload process completed", {
      uniqueFileName,
      originalFileName: fileName,
      contentType,
      fileSize: fileBuffer.length,
    });

    const result: UploadResult = {
      success: true,
      fileName,
      fileUrl: `vectara://${uniqueFileName}`,
      message: `File uploaded successfully to Vectara (${contentType})`,
      contentType,
      fileSize: fileBuffer.length,
    };

    yield* Effect.logInfo("📤 Preparing response", { result });
    return yield* HttpServerResponse.json(result);
  })
);
