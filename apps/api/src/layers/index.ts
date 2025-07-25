import { Layer } from "effect";
import { Logger } from "../services/Logger.js";
import { Config } from "../services/config.js";
import { HttpServer } from "../services/Http.js";
import { Vectara } from "../services/Vectara.js";

// Only include working layers for now
// Other services are placeholder implementations that throw errors
export const AppLayer = Layer.mergeAll(
  Config.Default,
  Logger.Default,
  Vectara.Default,
  HttpServer(3000)
);
