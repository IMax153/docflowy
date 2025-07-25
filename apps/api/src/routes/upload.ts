import { Effect } from "effect";
import { HttpRouter, HttpServerResponse } from "@effect/platform";
import { Logger } from "../services/Logger.js";
import { Vectara } from "../services/Vectara.js";
import * as crypto from "crypto";

interface UploadResult {
  success: boolean;
  fileName: string;
  fileUrl: string;
  message: string;
  contentType: string;
  fileSize: number;
}

// Helper function to create test files of different types
const createTestFile = (
  fileType: string
): { content: string; fileName: string; contentType: string } => {
  switch (fileType) {
    case "pdf":
      return {
        content:
          "%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n/Contents 4 0 R\n>>\nendobj\n4 0 obj\n<<\n/Length 44\n>>\nstream\nBT\n/F1 12 Tf\n72 720 Td\n(Hello World) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000204 00000 n \ntrailer\n<<\n/Size 5\n/Root 1 0 R\n>>\nstartxref\n297\n%%EOF",
        fileName: "test-document.pdf",
        contentType: "application/pdf",
      };
    case "doc":
      return {
        content:
          "{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Times New Roman;}}\n\\f0\\fs24 Hello, this is a test document.\n}",
        fileName: "test-document.doc",
        contentType: "application/msword",
      };
    case "txt":
    default:
      return {
        content: "Hello, this is a test text file uploaded via the API!",
        fileName: "test-file.txt",
        contentType: "text/plain",
      };
  }
};

export const uploadHandler = HttpRouter.post(
  "/upload",
  Effect.gen(function* (_) {
    yield* Effect.log("🛜 POST /upload");

    const logger = yield* Logger;
    const vectara = yield* Vectara;

    // For demonstration, we'll create different types of test files
    // In a real implementation, this would come from multipart form data
    const fileTypes = ["txt", "pdf", "doc"];
    const randomFileType =
      fileTypes[Math.floor(Math.random() * fileTypes.length)];
    const testFile = createTestFile(randomFileType);

    const fileBuffer = Buffer.from(testFile.content, "utf8");

    yield* logger.info("Starting file upload", {
      fileName: testFile.fileName,
      contentType: testFile.contentType,
      size: fileBuffer.length,
    });

    // Generate a unique filename to avoid conflicts
    const timestamp = Date.now();
    const randomId = crypto.randomBytes(8).toString("hex");
    const extension = testFile.fileName.split(".").pop() || "";
    const uniqueFileName = `${timestamp}-${randomId}.${extension}`;

    // Upload to Vectara
    yield* vectara.uploadDocumentFromBuffer(fileBuffer, uniqueFileName);

    yield* logger.info("File uploaded successfully", {
      fileName: uniqueFileName,
      originalName: testFile.fileName,
      contentType: testFile.contentType,
      vectaraUploaded: true,
    });

    const result: UploadResult = {
      success: true,
      fileName: testFile.fileName,
      fileUrl: `vectara://${uniqueFileName}`,
      message: `File uploaded successfully to Vectara (${testFile.contentType})`,
      contentType: testFile.contentType,
      fileSize: fileBuffer.length,
    };

    return yield* HttpServerResponse.json(result);
  })
);
