import { OpenAiClient, OpenAiCompletions } from "@effect/ai-openai";
import { Config, Layer } from "effect";

export const OpenAI = OpenAiClient.layerConfig({
  apiKey: Config.redacted("OPENAI_API_KEY"),
  // transformClient: HttpClient.retryTransient({
  //   times: 3,
  //   schedule: Schedule.exponential(500)
  // })
});

export const OpenAILive = OpenAiCompletions.layerCompletions({
  model: "gpt-3.5-turbo",
}).pipe(Layer.provide(OpenAI));
