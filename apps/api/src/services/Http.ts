import { Effect, Layer, pipe, Config } from "effect";
import {
  HttpApiBuilder,
  HttpMiddleware,
  HttpRouter,
  HttpServer as HttpServerPlatform,
  HttpServerResponse,
} from "@effect/platform";
import { NodeHttpServer } from "@effect/platform-node";
import { createServer } from "node:http";
import { uploadHandler } from "../routes/upload.js";
import { errorTestHandler } from "../routes/error-test.js";
import { searchHandler } from "../routes/search.js";
import { documentHandler } from "../routes/document.js";
import { listDocumentsHandler } from "../routes/document.js";

// Global error handling middleware
const errorMiddleware = HttpMiddleware.make((app) =>
  Effect.catchAllCause(app, (cause) => {
    console.error("❌ HTTP Error caught by middleware", cause.toJSON());
    // this is required but 1000000% not working.
    // if you want to return a custom error response to the client
    // then you have to pipe it in the Effect.gen().pipe(Effect.catchAllCause(...))
    // I think this is because the HttpRouter.[post/get] has it's own catchAllCause
    // that closes the connection with the error. so we did not have time to capture it
    return HttpServerResponse.json({ message: "error" }, { status: 201 });
  })
);

// Create router
const router = pipe(
  HttpRouter.empty,
  HttpRouter.get(
    "/ping",
    Effect.gen(function* (_) {
      const port = yield* Config.string("PORT");
      return yield* HttpServerResponse.json({ message: `pong`, port });
    })
  ),
  uploadHandler,
  errorTestHandler,
  searchHandler,
  documentHandler,
  listDocumentsHandler
);

export const HttpServer = (port: number) =>
  pipe(
    router,
    HttpServerPlatform.serve(errorMiddleware),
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
