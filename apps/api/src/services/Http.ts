import { Effect, Layer, pipe } from "effect";
import {
  HttpMiddleware,
  HttpRouter,
  HttpServer as HttpServerPlatform,
  HttpServerResponse,
} from "@effect/platform";
import { NodeHttpServer } from "@effect/platform-node";
import { createServer } from "node:http";
import { uploadHandler } from "../routes/upload.js";

const router = pipe(
  HttpRouter.empty,
  HttpRouter.get("/ping", HttpServerResponse.json({ message: "pong" })),
  uploadHandler
);

export const HttpServer = (port: number) =>
  pipe(
    router,
    HttpServerPlatform.serve(HttpMiddleware.logger),
    Layer.provide(NodeHttpServer.layer(createServer, { port })),
    Layer.tapErrorCause(() =>
      Effect.sync(() => console.error(`🛜 App on port ${port} is closing`))
    ),
    Layer.tap(() =>
      Effect.sync(() =>
        console.log(
          `🛜 App started on port ${port} - http://localhost:${port}/ping`
        )
      )
    )
  );
