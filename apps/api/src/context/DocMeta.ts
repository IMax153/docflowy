import { Context, Effect, Layer } from "effect"

export interface DocumentSummary {
  title: string
  summary: string
  tags: string[]
  category?: string
  language?: string
}

export interface DocMetaService {
  generateTitle: (content: string) => Effect.Effect<string>
  generateSummary: (content: string, maxLength?: number) => Effect.Effect<string>
  extractTags: (content: string) => Effect.Effect<string[]>
  categorizeDocument: (content: string) => Effect.Effect<string>
  analyzeDocument: (content: string) => Effect.Effect<DocumentSummary>
}

export const DocMetaService = Context.GenericTag<DocMetaService>("DocMetaService")

export const DocMetaServiceLive = Layer.effect(
  DocMetaService,
  Effect.die("DocMetaService not implemented")
)
