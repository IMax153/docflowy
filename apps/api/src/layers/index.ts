import { Layer } from "effect";
import { S3Live } from "../context/S3.js";
import { OpenAILive } from "../context/OpenAI.js";
import { OpenAIEmbeddingsLive } from "../context/OpenAIEmbeddings.js";
import { QdrantLive } from "../context/Qdrant.js";

import { DocParserServiceLive } from "../context/DocParser.js";
import { DocMetaServiceLive } from "../context/DocMeta.js";
import { LoggerLive } from "../context/Logger.js";
import { ConfigLive } from "../config/index.js";
import { HttpServerLive } from "../context/Http.js";
import { makeLocalStorageLayer } from "../context/LocalStorage.js";
import * as os from "os";
import * as path from "path";

// Only include working layers for now
// Other services are placeholder implementations that throw errors
export const AppLayer = Layer.mergeAll(
  ConfigLive,
  LoggerLive,
  makeLocalStorageLayer(path.join(os.homedir(), "Downloads")),
  HttpServerLive(3000)
);

// Full layer with all services (for future use)
export const FullAppLayer = Layer.mergeAll(
  ConfigLive,
  LoggerLive,
  S3Live,
  OpenAILive,
  OpenAIEmbeddingsLive,
  QdrantLive,
  DocParserServiceLive,
  DocMetaServiceLive
);
