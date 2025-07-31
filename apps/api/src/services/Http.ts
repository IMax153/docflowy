import { Effect, Layer, pipe, Config } from "effect";
import {
  HttpApi,
  HttpApiBuilder,
  HttpApiSwagger,
  HttpMiddleware,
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
import { AuthLive } from "./Auth.js";

// Construct the API definitions
class API extends HttpApi.make("api")
  .add(UploadApi)
  .add(SearchApi)
  .add(DocumentApi)
  .add(SystemApi) {}

// ? API above has all the definitions for the API but no implementation
/// -------------------------------------------------------------
// ? Below we create the implementation layers for the API

const UploadRoutes = HttpApiBuilder.group(API, "upload", (handlers) =>
  handlers.handle("upload", uploadHandler)
);

const SearchRoutes = HttpApiBuilder.group(API, "search", (handlers) =>
  handlers.handle("search", searchHandler)
);

const DocumentRoutes = HttpApiBuilder.group(API, "document", (handlers) =>
  handlers
    .handle("getDocument", getDocumentHandler)
    .handle("listDocuments", listDocumentsHandler)
);

// ? Expose all the endpoint via console log
function getApiEndpointMap() {
  const result: Record<string, string> = {};
  for (const [groupName, group] of Object.entries(API.groups)) {
    for (const [endpointName, endpoint] of Object.entries(group.endpoints)) {
      // endpoint should have .path and .method
      if (endpoint && endpoint.path && endpoint.method) {
        result[endpointName] = `${endpoint.method.toUpperCase()} ${
          endpoint.path
        }`;
      }
    }
  }
  return { ...result, spec: "GET /openapi.json" };
}
console.log("👉👉 Endpoints: ", getApiEndpointMap());

const HelpersRoutes = HttpApiBuilder.group(API, "system", (handlers) =>
  handlers.handle("ping", pingHandler).handle("errorTest", errorTestHandler)
);

// ? No we can provide the implementations to the API, creating out complete ApiLive layer

const ApiLive = pipe(
  HttpApiBuilder.api(API),
  Layer.provide([
    AuthLive,
    UploadRoutes,
    SearchRoutes,
    DocumentRoutes,
    HelpersRoutes,
  ])
);

const port = Effect.runSync(Config.string("PORT").pipe(Effect.map(Number)));

export const HttpServer = pipe(
  HttpApiBuilder.serve(HttpMiddleware.logger),
  Layer.provide(HttpApiSwagger.layer()),
  Layer.provide(HttpApiBuilder.middlewareOpenApi()),
  Layer.provide(HttpApiBuilder.middlewareCors()),
  Layer.provide(ApiLive),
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
