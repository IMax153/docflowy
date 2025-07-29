import { Effect, Layer, pipe, Config } from "effect";
import {
  HttpApi,
  HttpApiBuilder,
  HttpApiSchema,
  HttpApiSwagger,
  HttpMiddleware,
  HttpServer as HttpServerPlatform,
} from "@effect/platform";
import { NodeHttpServer } from "@effect/platform-node";
import { createServer } from "node:http";

// Import API groups from their modular locations
import { SearchApi } from "../routes/search/index.js";
import { UploadApi } from "../routes/upload/index.js";
import { DocumentApi } from "../routes/document/index.js";
import { SystemApi } from "../routes/system/index.js";

// Import handlers
import { searchHandler } from "../routes/search/search.js";
import { uploadHandler } from "../routes/upload/upload.js";
import {
  getDocumentHandler,
  listDocumentsHandler,
} from "../routes/document/index.js";
import { pingHandler, errorTestHandler } from "../routes/system/index.js";

// Main API
class DocflowyApi extends HttpApi.make("docflowy")
  .add(UploadApi)
  .add(SearchApi)
  .add(DocumentApi)
  .add(SystemApi) {}

// Implementation layers
const UploadLive = HttpApiBuilder.group(DocflowyApi, "upload", (handlers) =>
  handlers.handle("upload", uploadHandler)
);

const SearchLive = HttpApiBuilder.group(DocflowyApi, "search", (handlers) =>
  handlers.handle("search", searchHandler)
);

const DocumentLive = HttpApiBuilder.group(DocflowyApi, "document", (handlers) =>
  handlers
    .handle("getDocument", getDocumentHandler)
    .handle("listDocuments", listDocumentsHandler)
);

const SystemLive = HttpApiBuilder.group(DocflowyApi, "system", (handlers) =>
  handlers.handle("ping", pingHandler).handle("errorTest", errorTestHandler)
);

const ApiLive = HttpApiBuilder.api(DocflowyApi).pipe(
  Layer.provide([UploadLive, SearchLive, DocumentLive, SystemLive])
);

export const HttpServer = (port: number) =>
  pipe(
    HttpApiBuilder.serve(HttpMiddleware.logger),
    Layer.provide(HttpApiSwagger.layer()),
    Layer.provide(HttpApiBuilder.middlewareOpenApi()),
    Layer.provide(ApiLive),
    Layer.provide(HttpApiBuilder.middlewareCors()),
    Layer.provide(NodeHttpServer.layer(createServer, { port })),
    Layer.tapErrorCause(() =>
      Effect.sync(() => console.error(`🛜 App on port ${port} is closing`))
    ),
    Layer.tap(() =>
      Effect.sync(() =>
        console.log(
          `🛜 App started on port ${port} - http://localhost:${port}/system/ping`
        )
      )
    )
  );
