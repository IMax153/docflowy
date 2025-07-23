import { Effect, Layer } from "effect"
import { FileStorage } from "./FileStorage"

export const S3Live = Layer.effect(
  FileStorage,
  Effect.die("S3Client not implemented")
)
