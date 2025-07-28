import { Effect } from "effect";
import { HttpRouter, HttpServerResponse } from "@effect/platform";

// Test route that throws an error to demonstrate error logging
export const errorTestHandler = HttpRouter.get(
  "/error-test",
  Effect.gen(function* (_) {
    yield* Effect.log("🛜 GET /error-test - About to throw an error");

    // Intentionally throw an error to test error logging
    yield* Effect.fail(new Error("This is a test error to demonstrate HTTP error logging"));

    return yield* HttpServerResponse.json({
      message: "This should never be reached",
    });
  })
);
