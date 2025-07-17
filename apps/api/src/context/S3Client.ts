import { Context, Effect, Layer } from "effect"

export interface S3Client {
  upload: (key: string, data: Buffer) => Effect.Effect<{ url: string }>
  download: (key: string) => Effect.Effect<Buffer>
  delete: (key: string) => Effect.Effect<void>
}

export const S3Client = Context.GenericTag<S3Client>("S3Client")

export const S3Live = Layer.effect(
  S3Client,
  Effect.die("S3Client not implemented")
)
