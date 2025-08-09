import { Layer, pipe } from "effect";
import { DevTools } from "@effect/experimental";
import { Logger } from "../services/Logger.js";
import { HttpServer } from "../services/Http.js";
import { Vectara } from "../services/Vectara.js";
import { AuthLive } from "../services/Auth.js";

export const ApiLayer = pipe(
  HttpServer,
  Layer.provide(AuthLive),
  Layer.provide(Vectara.Default),
  Layer.provide(Logger.Default),
  // This is all that is required to wire up the dev tools. It is also possible
  // to wire the dev tools into your application's main layer conditionally, so
  // that you can use the dev tools in development and your actual OTEL tracing
  // backend in production.
  Layer.provide(DevTools.layer())
);
