import { Layer } from "effect"
import { S3Live } from "../context/S3Client.js"
import { OpenAILive } from "../context/OpenAIClient.js"
import { QdrantLive } from "../context/QdrantClient.js"
import { EmbeddingServiceLive } from "../context/EmbeddingService.js"
import { DocParserServiceLive } from "../context/DocParserService.js"
import { DocMetaServiceLive } from "../context/DocMetaService.js"
import { LoggerLive } from "../context/Logger.js"
import { ConfigLive } from "../config/index.js"

// Only include working layers for now (Logger and Config)
// Other services are placeholder implementations that throw errors
export const AppLayer = Layer.mergeAll(
  ConfigLive,
  LoggerLive
)

// Full layer with all services (for future use)
export const FullAppLayer = Layer.mergeAll(
  ConfigLive,
  LoggerLive,
  S3Live,
  OpenAILive,
  QdrantLive,
  EmbeddingServiceLive,
  DocParserServiceLive,
  DocMetaServiceLive
)
