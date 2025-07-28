import { Layer } from "effect";
import { Logger } from "../services/Logger.js";
import { AppConfig } from "../services/AppConfig.js";
import { HttpServer } from "../services/Http.js";
import { Vectara } from "../services/Vectara.js";

export const ApiLayer = Layer.mergeAll(
  AppConfig.Default,
  HttpServer(3000)
    .pipe(Layer.provide(Vectara.Default))
    .pipe(Layer.provide(Logger.Default))
);
