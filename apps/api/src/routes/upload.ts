import { Effect } from "effect";
import { HttpRouter, HttpServerResponse } from "@effect/platform";
import { Logger } from "../services/Logger.js";
import { Vectara } from "../services/Vectara.js";
import * as crypto from "crypto";
import * as fs from "fs/promises";
import * as path from "path";
import * as os from "os";

interface handleUploadRequest {
  fileBuffer: Buffer;
  fileName: string;
  contentType: string;
}

interface handleUploadResult {
  success: boolean;
  fileName: string;
  fileUrl: string;
  message: string;
}

export const uploadHandler = HttpRouter.post(
  "/upload",
  Effect.gen(function* () {
    yield* Effect.sync(() => console.log("🛜 POST /upload"));

    const logger = yield* Logger;
    const vectara = yield* Vectara;

    // Create a test file upload
    const testFileContent = "Hello, this is a test file uploaded via the API!";
    const fileBuffer = Buffer.from(testFileContent, "utf8");

    const uploadRequest: handleUploadRequest = {
      fileBuffer,
      fileName: "test-file.txt",
      contentType: "text/plain",
    };

    yield* logger.info("Starting local file upload", {
      fileName: uploadRequest.fileName,
      size: uploadRequest.fileBuffer.length,
      contentType: uploadRequest.contentType,
    });

    // Generate a unique filename to avoid conflicts
    const timestamp = Date.now();
    const randomId = crypto.randomBytes(8).toString("hex");
    const extension = uploadRequest.fileName.split(".").pop() || "";
    const uniqueFileName = `${timestamp}-${randomId}.${extension}`;

    // Save file temporarily and upload to Vectara
    const tempDir = path.join(os.tmpdir(), "docflowy-uploads");
    yield* Effect.tryPromise(() => fs.mkdir(tempDir, { recursive: true }));

    const tempFilePath = path.join(tempDir, uniqueFileName);
    yield* Effect.tryPromise(() =>
      fs.writeFile(tempFilePath, uploadRequest.fileBuffer)
    );

    // Upload to Vectara
    yield* vectara.uploadDocument(tempFilePath);

    // Clean up temp file
    yield* Effect.tryPromise(() => fs.unlink(tempFilePath));

    yield* logger.info("File uploaded successfully", {
      fileName: uniqueFileName,
      vectaraUploaded: true,
    });

    const result: handleUploadResult = {
      success: true,
      fileName: uploadRequest.fileName,
      fileUrl: `vectara://${uniqueFileName}`,
      message: "File uploaded successfully to Vectara",
    };

    return yield* HttpServerResponse.json(result);
  })
);
