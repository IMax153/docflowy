import { Context, Effect, Layer } from "effect"

export interface Vector {
  id: string
  vector: number[]
  metadata?: Record<string, unknown>
}

export interface QdrantClient {
  upsert: (collectionName: string, vectors: Vector[]) => Effect.Effect<void>
  search: (collectionName: string, vector: number[], limit: number) => Effect.Effect<Vector[]>
  delete: (collectionName: string, ids: string[]) => Effect.Effect<void>
  createCollection: (name: string, vectorSize: number) => Effect.Effect<void>
}

export const QdrantClient = Context.GenericTag<QdrantClient>("QdrantClient")

export const QdrantLive = Layer.effect(
  QdrantClient,
  Effect.die("QdrantClient not implemented")
)
