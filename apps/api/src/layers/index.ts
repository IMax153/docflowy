import { Layer } from "effect";
import { OpenAILive } from "../context/OpenAI.js";
import { OpenAIEmbeddingsLive } from "../context/OpenAIEmbeddings.js";
import { QdrantLive } from "../context/Qdrant.js";
import { LoggerLive } from "../context/Logger.js";
import { ConfigLive } from "../config/index.js";
import { HttpServerLive } from "../context/Http.js";
import { VectaraLive } from "../context/Vectara.js";

// Only include working layers for now
// Other services are placeholder implementations that throw errors
export const AppLayer = Layer.mergeAll(
  ConfigLive,
  LoggerLive,
  VectaraLive,
  HttpServerLive(3000)
);

// Full layer with all services (for future use)
export const FullAppLayer = Layer.mergeAll(
  ConfigLive,
  LoggerLive,
  OpenAILive,
  OpenAIEmbeddingsLive,
  QdrantLive
);
