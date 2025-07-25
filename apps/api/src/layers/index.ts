import { Layer } from "effect";
import { Logger } from "../services/Logger.js";
import { Config } from "../services/Config.js";
import { HttpServer } from "../services/Http.js";
import { Vectara } from "../services/Vectara.js";

export const ApiLayer = Layer.mergeAll(
  Config.Default,
  Logger.Default,
  Vectara.Default,
  HttpServer(3000)
);
