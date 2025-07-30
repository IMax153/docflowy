import { Layer, pipe } from "effect";
import { Logger } from "../services/Logger.js";
import { HttpServer } from "../services/Http.js";
import { Vectara } from "../services/Vectara.js";
import { AuthLive } from "../services/Auth.js";

export const ApiLayer = pipe(
  HttpServer,
  Layer.provide(AuthLive),
  Layer.provide(Vectara.Default),
  Layer.provide(Logger.Default)
);
