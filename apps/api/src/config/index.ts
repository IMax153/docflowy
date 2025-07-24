import { Context, Effect, Layer } from "effect";

export interface Config {
  port: number;
  s3: {
    bucket: string;
    region: string;
  };
  openai: {
    apiKey: string;
    model: string;
  };
  qdrant: {
    url: string;
    apiKey?: string;
  };
  vectara: {
    apiKey: string;
    corpusId: string;
  };
  environment: "development" | "production" | "test";
}

export const Config = Context.GenericTag<Config>("Config");

export const ConfigLive = Layer.effect(
  Config,
  Effect.sync(
    (): Config => ({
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
        (process.env.NODE_ENV as Config["environment"]) || "development",
    })
  )
);
