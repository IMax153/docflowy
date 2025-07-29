import { Effect, Schema } from "effect";
import { SearchResult } from "./schema.js";
import { Vectara } from "../../services/Vectara.js";
import { HttpServerRequest } from "@effect/platform";

export const searchHandler = (request: any) => {
  return Effect.gen(function* (_) {
    const vectara = yield* Vectara;

    // Get query parameter from URL
    const url = new URL(request.url, 'http://localhost');
    const query = url.searchParams.get('q');

    if (!query) {
      return new SearchResult({
        success: false,
        query: "",
        results: [],
        totalResults: 0,
        message: "Query parameter 'q' is required",
      });
    }

    yield* Effect.log(`🔍 Searching for: "${query}"`);

    // Perform search using Vectara
    const searchResponse = yield* vectara.search(query);

    yield* Effect.log("✅ Search completed successfully", {
      query: query,
      resultsCount: (searchResponse as any).response?.length || 0,
    });

    return new SearchResult({
      success: true,
      query: query,
      results: (searchResponse as any).response || [],
      totalResults: (searchResponse as any).response?.length || 0,
      message: `Search completed successfully. Found ${
        (searchResponse as any).response?.length || 0
      } results.`,
    });
  });
};
