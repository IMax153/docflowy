import { Context, Effect, Layer } from "effect"

export interface OpenAIClient {
  createEmbedding: (text: string) => Effect.Effect<number[]>
  chat: (messages: Array<{ role: string; content: string }>) => Effect.Effect<string>
}

export const OpenAIClient = Context.GenericTag<OpenAIClient>("OpenAIClient")

export const OpenAILive = Layer.effect(
  OpenAIClient,
  Effect.die("OpenAIClient not implemented")
)
