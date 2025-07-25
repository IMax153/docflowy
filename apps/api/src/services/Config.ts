import { Effect } from "effect";

export class Config extends Effect.Service<Config>()("Config", {
  sync: () => ({
    port: Number(process.env.PORT) || 3000,
    s3: {
      bucket: process.env.S3_BUCKET || "docflowy-dev",
      region: process.env.S3_REGION || "us-east-1",
    },
    openai: {
      apiKey: process.env.OPENAI_API_KEY || "placeholder",
      model: process.env.OPENAI_MODEL || "text-embedding-3-small",
    },
    qdrant: {
      url: process.env.QDRANT_URL || "http://localhost:6333",
      apiKey: process.env.QDRANT_API_KEY,
    },
    vectara: {
      apiKey: process.env.VECTARA_API_KEY || "placeholder",
      corpusId: process.env.VECTARA_CORPUS_ID || "placeholder",
    },
    environment:
      (process.env.NODE_ENV as "development" | "production" | "test") ||
      "development",
  }),
}) {}
