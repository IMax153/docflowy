import { Effect, Schema } from "effect";
import {
  HttpRouter,
  HttpServerResponse,
  HttpServerRequest,
} from "@effect/platform";
import { Vectara } from "../services/Vectara.js";

interface SearchRequest {
  query: string;
}

interface SearchResult {
  success: boolean;
  query: string;
  results: any[];
  totalResults: number;
  message: string;
}

export const searchHandler = HttpRouter.post(
  "/search",
  Effect.gen(function* (_) {
    const vectara = yield* Vectara;

    // Parse JSON body
    const body = yield* HttpServerRequest.schemaBodyJson(
      Schema.Struct({
        query: Schema.String,
      })
    );

    yield* Effect.log(`🔍 Searching for: "${body.query}"`);

    // Perform search using Vectara
    const searchResponse = yield* vectara.search(body.query);

    yield* Effect.log("✅ Search completed successfully", {
      query: body.query,
      resultsCount: searchResponse.response?.length || 0,
    });

    const result: SearchResult = {
      success: true,
      query: body.query,
      results: searchResponse.response || [],
      totalResults: searchResponse.response?.length || 0,
      message: `Search completed successfully. Found ${
        searchResponse.response?.length || 0
      } results.`,
    };

    return yield* HttpServerResponse.json(result);
  })
);
