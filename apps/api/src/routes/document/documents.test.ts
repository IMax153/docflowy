import { Effect, Layer } from "effect";
import { describe, it, expect } from "vitest";
import { listDocumentsHandler } from "./documents.js";
import { DocumentsListResponse } from "./schema.js";
import { Vectara } from "../../services/Vectara.js";

// Mock Vectara service implementation using Layer.succeed
const createMockVectara = (mockData: unknown) =>
  Layer.succeed(Vectara, {
    uploadDocumentFromPath: () => Effect.void,
    search: () => Effect.succeed({} as any),
    labelDocument: () => Effect.void,
    listDocuments: () => Effect.succeed(mockData as any),
    getDocumentText: () =>
      Effect.succeed({
        documentId: "test-doc",
        title: "Test Document",
        text: "Test content",
        metadata: {},
        parts: [],
        tables: [],
      }),
  } as any);

describe("Documents Listing", () => {
  it("should successfully list documents when Vectara returns data", async () => {
    const result = await Effect.runPromise(
      Effect.gen(function* () {
        const mockDocuments = {
          data: [
            { id: "doc1", title: "Document 1" },
            { id: "doc2", title: "Document 2" },
          ],
        };

        const result = yield* listDocumentsHandler({}).pipe(
          Effect.provide(createMockVectara(mockDocuments))
        );

        return result;
      })
    );

    expect(result).toBeInstanceOf(DocumentsListResponse);
    expect(result.success).toBe(true);
    expect(result.documents).toEqual([
      { id: "doc1", title: "Document 1" },
      { id: "doc2", title: "Document 2" },
    ]);
    expect(result.totalDocuments).toBe(2);
    expect(result.message).toContain("Found 2 documents");
  });

  it("should handle empty document list", async () => {
    const result = await Effect.runPromise(
      Effect.gen(function* () {
        const mockDocuments = { data: [] };

        return yield* listDocumentsHandler({}).pipe(
          Effect.provide(createMockVectara(mockDocuments))
        );
      })
    );

    expect(result).toBeInstanceOf(DocumentsListResponse);
    expect(result.success).toBe(true);
    expect(result.documents).toEqual([]);
    expect(result.totalDocuments).toBe(0);
    expect(result.message).toContain("Found 0 documents");
  });

  it("should handle Vectara service errors gracefully", async () => {
    const result = await Effect.runPromise(
      Effect.gen(function* () {
        const mockVectaraWithError = Layer.succeed(Vectara, {
          uploadDocumentFromPath: () => Effect.void,
          search: () => Effect.succeed({} as any),
          labelDocument: () => Effect.void,
          listDocuments: () =>
            Effect.tryPromise(() => Promise.reject(new Error("API Error"))),
          getDocumentText: () =>
            Effect.succeed({
              documentId: "test-doc",
              title: "Test Document",
              text: "Test content",
              metadata: {},
              parts: [],
              tables: [],
            }),
        } as any);

        return yield* listDocumentsHandler({}).pipe(
          Effect.provide(mockVectaraWithError)
        );
      })
    );

    expect(result).toBeInstanceOf(DocumentsListResponse);
    expect(result.success).toBe(false);
    expect(result.documents).toEqual([]);
    expect(result.totalDocuments).toBe(0);
    expect(result.message).toContain("Failed to list documents:");
  });

  it("should handle malformed Vectara response", async () => {
    const result = await Effect.runPromise(
      Effect.gen(function* () {
        const malformedResponse = { invalid: "data structure" };

        return yield* listDocumentsHandler({}).pipe(
          Effect.provide(createMockVectara(malformedResponse))
        );
      })
    );

    expect(result).toBeInstanceOf(DocumentsListResponse);
    expect(result.success).toBe(true);
    expect(result.documents).toEqual([]);
    expect(result.totalDocuments).toBe(0);
    expect(result.message).toContain("Found 0 documents");
  });

  it("should handle null response from Vectara", async () => {
    const result = await Effect.runPromise(
      Effect.gen(function* () {
        return yield* listDocumentsHandler({}).pipe(
          Effect.provide(createMockVectara(null))
        );
      })
    );

    expect(result).toBeInstanceOf(DocumentsListResponse);
    expect(result.success).toBe(true);
    expect(result.documents).toEqual([]);
    expect(result.totalDocuments).toBe(0);
    expect(result.message).toContain("Found 0 documents");
  });
});
