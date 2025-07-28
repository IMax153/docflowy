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

    const vectara = yield* Vectara;

    // Parse multipart form data
    const formData = yield* HttpServerRequest.persistedMultipart;
    // Find the file field
    const fileField = (formData as any)["file"];

    if (!fileField || !Array.isArray(fileField) || fileField.length === 0) {
      yield* Effect.log("❌ No file field found or file field is empty");
      return yield* HttpServerResponse.json(
        { success: false, message: "No file provided" },
        { status: 400 }
      );
    }
    const persistedFile = fileField[0] as any;
    const fileName = persistedFile.name || "unknown-file";
    const contentType = persistedFile.contentType || "application/octet-stream";

    // Read file from disk
    const fileBuffer = yield* Effect.tryPromise(() =>
      fs.promises.readFile(persistedFile.path)
    );

    // Generate a unique filename to avoid conflicts
    const timestamp = Date.now();
    const randomId = crypto.randomBytes(8).toString("hex");
    const extension = fileName.split(".").pop() || "";
    const uniqueFileName = `${timestamp}-${randomId}.${extension}`;

    // Upload to Vectara
    yield* vectara.uploadDocumentFromBuffer(fileBuffer, uniqueFileName);
    yield* Effect.log("✅ Vectara upload completed successfully", {
      fileName: uniqueFileName,
      originalName: fileName,
      contentType,
      vectaraUploaded: true,
    });

    const result: UploadResult = {
      success: true,
      fileName,
      fileUrl: `vectara://${uniqueFileName}`,
      message: `File uploaded successfully to Vectara (${contentType})`,
      contentType,
      fileSize: fileBuffer.length,
    };

    return yield* HttpServerResponse.json(result);
  })
);
