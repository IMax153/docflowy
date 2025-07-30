import { Effect } from "effect";

import { SearchResult } from "./schema.js";
import { Vectara } from "../../services/Vectara.js";

export const searchHandler = (request: unknown) => {
  return Effect.gen(function* (_) {
    const vectara = yield* Vectara;
    console.log("🥜", typeof request, request);

    // @ts-expect-error - TODO: fix this
    const question = request.urlParams.q;

    yield* Effect.log(`🔍 Searching for: "${question}"`);

    // Perform search using Vectara
    const searchResponse = yield* vectara.search(question);

    yield* Effect.log("✅ Search completed successfully", {
      query: question,
      resultsCount: (searchResponse as any).response?.length || 0,
    });

    return new SearchResult({
      success: true,
      query: question,
      results: (searchResponse as any).response || [],
      totalResults: (searchResponse as any).response?.length || 0,
      message: `Search completed successfully. Found ${
        (searchResponse as any).response?.length || 0
      } results.`,
    });
  });
};
