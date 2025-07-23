import { Effect, Layer } from "effect";
import { HttpRouter, HttpServer, HttpServerResponse } from "@effect/platform";
import { NodeHttpServer } from "@effect/platform-node";
import { createServer } from "node:http";
import { FileStorage } from "./FileStorage.js";
import { Logger } from "./Logger.js";
import {
  handleLocalUpload,
  type LocalUploadRequest,
} from "../app/handleLocalUpload.js";

const router = HttpRouter.empty.pipe(
  HttpRouter.get(
    "/ping",
    Effect.flatMap(
      Effect.sync(() => console.log("🛜 GET /ping")),
      () => HttpServerResponse.json({ message: "pong" })
    )
  ),
  HttpRouter.post(
    "/upload",
    Effect.flatMap(
      Effect.sync(() => console.log("🛜 POST /upload")),
      () =>
        Effect.gen(function* () {
          const logger = yield* Logger;

          yield* logger.info("Upload route called");

          // Create a test file upload
          const testFileContent =
            "Hello, this is a test file uploaded via the API!";
          const fileBuffer = Buffer.from(testFileContent, "utf8");

          const uploadRequest: LocalUploadRequest = {
            fileBuffer,
            fileName: "test-file.txt",
            contentType: "text/plain",
          };

          const result = yield* handleLocalUpload(uploadRequest);

          return HttpServerResponse.json(result);
        })
    )
  )
);

export const HttpServerLive = (port: number) =>
  router.pipe(
    HttpServer.serve(),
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
