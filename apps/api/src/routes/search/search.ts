import { Effect, Schema } from "effect";
import { SearchResult } from "./schema.js";
import { Vectara } from "../../services/Vectara.js";
import { HttpServerRequest } from "@effect/platform";

export const searchHandler = (_: any) => {
  return Effect.gen(function* (_) {
    const vectara = yield* Vectara;

    // Parse JSON body using the original approach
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
      resultsCount: (searchResponse as any).response?.length || 0,
    });

    return new SearchResult({
      success: true,
      query: body.query,
      results: (searchResponse as any).response || [],
      totalResults: (searchResponse as any).response?.length || 0,
      message: `Search completed successfully. Found ${
        (searchResponse as any).response?.length || 0
      } results.`,
    });
  });
};
