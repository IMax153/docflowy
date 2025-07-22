import { OpenAiEmbeddings } from "@effect/ai-openai";
import { Layer } from "effect";
import { OpenAI } from "./OpenAI";

export const OpenAIEmbeddingsLive = OpenAiEmbeddings.layer({
  model: "text-embedding-3-small",
}).pipe(Layer.provide(OpenAI));
