import { Effect, Layer } from "effect";
import { HttpRouter, HttpServer, HttpServerResponse } from "@effect/platform";
import { NodeHttpServer } from "@effect/platform-node";
import { createServer } from "node:http";

const router = HttpRouter.empty.pipe(
  HttpRouter.get(
    "/ping",
    Effect.flatMap(
      Effect.sync(() => console.log("[HTTP] GET /pong")),
      () => HttpServerResponse.json({ message: "hello world" })
    )
  )
);

export const HttpServerLive = (port: number) =>
  router.pipe(
    HttpServer.serve(),
    Layer.provide(NodeHttpServer.layer(createServer, { port }))
  );
