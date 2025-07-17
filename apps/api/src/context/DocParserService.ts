import { Context, Effect, Layer } from "effect"

export interface ParsedDocument {
  content: string
  metadata: {
    title?: string
    author?: string
    createdAt?: Date
    modifiedAt?: Date
    pages?: number
    wordCount?: number
  }
  chunks: Array<{
    id: string
    content: string
    metadata: Record<string, unknown>
  }>
}

export interface DocParserService {
  parseDocument: (fileBuffer: Buffer, mimeType: string) => Effect.Effect<ParsedDocument>
  extractText: (fileBuffer: Buffer, mimeType: string) => Effect.Effect<string>
  chunkDocument: (content: string, chunkSize?: number) => Effect.Effect<Array<{ id: string; content: string }>>
}

export const DocParserService = Context.GenericTag<DocParserService>("DocParserService")

export const DocParserServiceLive = Layer.effect(
  DocParserService,
  Effect.die("DocParserService not implemented")
)
