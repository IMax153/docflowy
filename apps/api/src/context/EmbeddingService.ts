import { Context, Effect, Layer } from "effect"

export interface EmbeddingResult {
  dense: number[]
  sparse: Record<string, number>
}

export interface EmbeddingService {
  createEmbedding: (text: string) => Effect.Effect<EmbeddingResult>
  createBatchEmbeddings: (texts: string[]) => Effect.Effect<EmbeddingResult[]>
}

export const EmbeddingService = Context.GenericTag<EmbeddingService>("EmbeddingService")

export const EmbeddingServiceLive = Layer.effect(
  EmbeddingService,
  Effect.die("EmbeddingService not implemented")
)
