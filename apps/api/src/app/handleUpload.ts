import { Effect } from "effect";
import { Logger } from "../services/Logger.js";
import { VectaraService } from "../services/Vectara.js";
import * as crypto from "crypto";
import * as fs from "fs/promises";
import * as path from "path";
import * as os from "os";

export interface handleUploadRequest {
  fileBuffer: Buffer;
  fileName: string;
  contentType: string;
}

export interface handleUploadResult {
  success: boolean;
  fileName: string;
  fileUrl: string;
  message: string;
}

export const handleUpload = (
  request: handleUploadRequest
): Effect.Effect<handleUploadResult, Error, Logger | VectaraService> =>
  Effect.gen(function* () {
    const logger = yield* Logger;
    const vectara = yield* VectaraService;

    yield* logger.info("Starting local file upload", {
      fileName: request.fileName,
      size: request.fileBuffer.length,
      contentType: request.contentType,
    });

    // Generate a unique filename to avoid conflicts
    const timestamp = Date.now();
    const randomId = crypto.randomBytes(8).toString("hex");
    const extension = request.fileName.split(".").pop() || "";
    const uniqueFileName = `${timestamp}-${randomId}.${extension}`;

    // Save file temporarily and upload to Vectara
    const tempDir = path.join(os.tmpdir(), "docflowy-uploads");
    yield* Effect.tryPromise(() => fs.mkdir(tempDir, { recursive: true }));

    const tempFilePath = path.join(tempDir, uniqueFileName);
    yield* Effect.tryPromise(() =>
      fs.writeFile(tempFilePath, request.fileBuffer)
    );

    // Upload to Vectara
    yield* vectara.uploadDocument(tempFilePath);

    // Clean up temp file
    yield* Effect.tryPromise(() => fs.unlink(tempFilePath));

    yield* logger.info("File uploaded successfully", {
      fileName: uniqueFileName,
      vectaraUploaded: true,
    });

    return {
      success: true,
      fileName: request.fileName,
      fileUrl: `vectara://${uniqueFileName}`,
      message: "File uploaded successfully to Vectara",
    };
  });
