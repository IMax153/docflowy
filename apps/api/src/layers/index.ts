import { Layer, pipe } from "effect";
import { Logger } from "../services/Logger.js";
import { HttpServer } from "../services/Http.js";
import { Vectara } from "../services/Vectara.js";

export const ApiLayer = pipe(
  HttpServer,
  Layer.provide(Vectara.Default),
  Layer.provide(Logger.Default)
);
