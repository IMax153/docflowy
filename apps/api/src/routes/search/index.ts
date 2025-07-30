import { HttpApiGroup, HttpApiEndpoint } from "@effect/platform";
import { SearchResult } from "./schema.js";
import { Auth } from "../../services/Auth.js";
import { Schema } from "effect";

export class SearchApi extends HttpApiGroup.make("search")
  .add(
    HttpApiEndpoint.get("search", "/search")
      .setUrlParams(
        Schema.Struct({
          q: Schema.String,
        })
      )
      .addSuccess(SearchResult)
  )
  .middleware(Auth)
  .prefix("/docs") {}
