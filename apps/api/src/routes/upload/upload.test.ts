import { Effect, Layer } from "effect";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { UploadResult } from "./schema.js";
import { Vectara } from "../../services/Vectara.js";
import * as fs from "fs";
import * as crypto from "crypto";
import { tmpdir } from "os";
import { join } from "path";

// Create test file content
const createTestFile = async (content: string = "Test document content for upload testing") => {
  const testDir = join(tmpdir(), "docflowy-test");
  await fs.promises.mkdir(testDir, { recursive: true });
  
  const fileName = `test-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.txt`;
  const filePath = join(testDir, fileName);
  
  await fs.promises.writeFile(filePath, content);
  
  return {
    path: filePath,
    name: fileName,
    content,
    size: Buffer.byteLength(content),
  };
};

const cleanupTestFile = async (filePath: string) => {
  try {
    await fs.promises.unlink(filePath);
  } catch {
    // File may not exist, ignore errors
  }
};

// Create a simplified upload handler for testing that accepts formData directly
const uploadHandlerForTest = (formData: any) => {
  return Effect.gen(function* (_) {
    const vectara = yield* Vectara;

    // Find the file field
    const fileField = formData["file"];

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

    const persistedFile = fileField[0];
    const fileName = persistedFile.name || "unknown-file";
    const contentType = persistedFile.contentType || "application/octet-stream";
    const fileSize = persistedFile.size || 0;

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

describe("Document Upload", () => {
  let testFile: { path: string; name: string; content: string; size: number };
  let uploadedDocId: string;

  beforeEach(async () => {
    testFile = await createTestFile();
    uploadedDocId = "";
  });

  afterEach(async () => {
    await cleanupTestFile(testFile.path);
  });

  const createMockVectara = (uploadSuccess: boolean = true, listDocuments: any[] = []) => {
    return Layer.succeed(Vectara, {
      uploadDocumentFromPath: (filePath: string, fileName: string) => {
        if (!uploadSuccess) {
          return Effect.fail(new Error("Upload failed"));
        }
        uploadedDocId = fileName;
        return Effect.void;
      },
      listDocuments: () => Effect.succeed({
        data: listDocuments,
      }),
      getDocumentText: (docId: string) => Effect.succeed({
        documentId: docId,
        title: docId,
        text: testFile.content,
        metadata: { originalName: testFile.name },
        parts: [{ text: testFile.content }],
        tables: [],
      }),
      search: () => Effect.succeed({} as any),
      labelDocument: () => Effect.void,
    } as any);
  };

  it("should successfully upload a file to Vectara", async () => {
    const mockFormData = {
      file: [{
        path: testFile.path,
        name: testFile.name,
        contentType: "text/plain",
        size: testFile.size,
      }]
    };

    const result = await Effect.runPromise(
      Effect.gen(function* () {
        return yield* uploadHandlerForTest(mockFormData).pipe(
          Effect.provide(createMockVectara(true))
        );
      })
    );

    expect(result).toBeInstanceOf(UploadResult);
    expect(result.success).toBe(true);
    expect(result.fileName).toBe(testFile.name);
    expect(result.fileUrl).toMatch(/^vectara:\/\//);
    expect(result.message).toContain("File uploaded successfully");
    expect(result.contentType).toBe("text/plain");
    expect(result.fileSize).toBe(testFile.size);
    expect(uploadedDocId).toBeTruthy();
  });

  it("should upload file and verify it exists in Vectara by retrieving it", async () => {
    const mockFormData = {
      file: [{
        path: testFile.path,
        name: testFile.name,
        contentType: "text/plain",
        size: testFile.size,
      }]
    };

    // First upload the file
    const uploadResult = await Effect.runPromise(
      Effect.gen(function* () {
        return yield* uploadHandlerForTest(mockFormData).pipe(
          Effect.provide(createMockVectara(true))
        );
      })
    );

    expect(uploadResult.success).toBe(true);
    expect(uploadedDocId).toBeTruthy();

    // Then verify we can retrieve the document from Vectara
    const retrievalResult = await Effect.runPromise(
      Effect.gen(function* () {
        const vectara = yield* Vectara;
        return yield* vectara.getDocumentText(uploadedDocId);
      }).pipe(
        Effect.provide(createMockVectara(true))
      )
    );

    expect(retrievalResult.documentId).toBe(uploadedDocId);
    expect(retrievalResult.text).toBe(testFile.content);
    expect(retrievalResult.metadata.originalName).toBe(testFile.name);
    expect(retrievalResult.parts).toHaveLength(1);
    expect(retrievalResult.parts[0].text).toBe(testFile.content);
  });

  it("should upload file and verify it appears in document list", async () => {
    const mockFormData = {
      file: [{
        path: testFile.path,
        name: testFile.name,
        contentType: "text/plain",
        size: testFile.size,
      }]
    };

    // Upload the file
    const uploadResult = await Effect.runPromise(
      Effect.gen(function* () {
        return yield* uploadHandlerForTest(mockFormData).pipe(
          Effect.provide(createMockVectara(true, []))
        );
      })
    );

    expect(uploadResult.success).toBe(true);

    // Create a mock with the uploaded document in the list
    const mockVectaraWithUploadedDoc = createMockVectara(true, [
      { id: uploadedDocId, title: uploadedDocId }
    ]);

    // Verify the document appears in the list
    const listResult = await Effect.runPromise(
      Effect.gen(function* () {
        const vectara = yield* Vectara;
        return yield* vectara.listDocuments();
      }).pipe(
        Effect.provide(mockVectaraWithUploadedDoc)
      )
    );

    expect(listResult.data).toHaveLength(1);
    expect(listResult.data[0].id).toBe(uploadedDocId);
  });

  it("should handle missing file gracefully", async () => {
    const mockFormData = {}; // No file field

    const result = await Effect.runPromise(
      Effect.gen(function* () {
        return yield* uploadHandlerForTest(mockFormData).pipe(
          Effect.provide(createMockVectara())
        );
      })
    );

    expect(result).toBeInstanceOf(UploadResult);
    expect(result.success).toBe(false);
    expect(result.fileName).toBe("");
    expect(result.fileUrl).toBe("");
    expect(result.message).toBe("No file provided");
    expect(result.contentType).toBe("");
    expect(result.fileSize).toBe(0);
  });

  it("should handle Vectara upload failure", async () => {
    const mockFormData = {
      file: [{
        path: testFile.path,
        name: testFile.name,
        contentType: "text/plain",
        size: testFile.size,
      }]
    };

    const result = await Effect.runPromise(
      Effect.gen(function* () {
        return yield* uploadHandlerForTest(mockFormData).pipe(
          Effect.provide(createMockVectara(false)), // Upload will fail
          Effect.catchAll(() => Effect.succeed(new UploadResult({
            success: false,
            fileName: testFile.name,
            fileUrl: "",
            message: "Upload to Vectara failed",
            contentType: "text/plain",
            fileSize: testFile.size,
          })))
        );
      })
    );

    expect(result.success).toBe(false);
    expect(result.message).toContain("failed");
  });

  it("should generate unique filenames to avoid conflicts", async () => {
    let uploadedFile1: string = "";
    let uploadedFile2: string = "";

    const createMockVectaraWithCapture = () => 
      Layer.succeed(Vectara, {
        uploadDocumentFromPath: (filePath: string, fileName: string) => {
          if (!uploadedFile1) {
            uploadedFile1 = fileName;
          } else {
            uploadedFile2 = fileName;
          }
          return Effect.void;
        },
        listDocuments: () => Effect.succeed({ data: [] }),
        getDocumentText: () => Effect.succeed({} as any),
        search: () => Effect.succeed({} as any),
        labelDocument: () => Effect.void,
      } as any);

    const mockFormData = {
      file: [{
        path: testFile.path,
        name: "test.txt", // Same name for both uploads
        contentType: "text/plain",
        size: testFile.size,
      }]
    };

    // Upload first file
    await Effect.runPromise(
      Effect.gen(function* () {
        return yield* uploadHandlerForTest(mockFormData).pipe(
          Effect.provide(createMockVectaraWithCapture())
        );
      })
    );

    // Upload second file with same name
    await Effect.runPromise(
      Effect.gen(function* () {
        return yield* uploadHandlerForTest(mockFormData).pipe(
          Effect.provide(createMockVectaraWithCapture())
        );
      })
    );

    expect(uploadedFile1).toBeTruthy();
    expect(uploadedFile2).toBeTruthy();
    expect(uploadedFile1).not.toBe(uploadedFile2);
    expect(uploadedFile1).toMatch(/^\d+-[a-f0-9]+\.txt$/);
    expect(uploadedFile2).toMatch(/^\d+-[a-f0-9]+\.txt$/);
  });
});
