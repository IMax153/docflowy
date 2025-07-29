import { HttpApiGroup, HttpApiEndpoint } from "@effect/platform";
import { SearchRequest, SearchResult } from "./schema.js";

export class SearchApi extends HttpApiGroup.make("search")
  .add(
    HttpApiEndpoint.get("search", "/search")
      .addSuccess(SearchResult)
  )
  .prefix("/docs") {}
