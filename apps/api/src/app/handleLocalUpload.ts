import { Effect } from "effect";
import { FileStorage } from "../context/FileStorage.js";
import { Logger } from "../context/Logger.js";
import * as crypto from "crypto";

export interface LocalUploadRequest {
  fileBuffer: Buffer;
  fileName: string;
  contentType: string;
}

export interface LocalUploadResult {
  success: boolean;
  fileName: string;
  fileUrl: string;
  message: string;
}

export const handleLocalUpload = (
  request: LocalUploadRequest
): Effect.Effect<LocalUploadResult, never, FileStorage | Logger> =>
  Effect.gen(function* () {
    const logger = yield* Logger;
    const fileStorage = yield* FileStorage;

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

    // Upload to local storage
    const uploadResult = yield* fileStorage.upload(
      uniqueFileName,
      request.fileBuffer
    );

    yield* logger.info("File uploaded successfully", {
      fileName: uniqueFileName,
      url: uploadResult.url,
    });

    return {
      success: true,
      fileName: request.fileName,
      fileUrl: uploadResult.url,
      message: "File uploaded successfully",
    };
  });
