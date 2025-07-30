import { Effect } from "effect";
import { PingResponse } from "./schema.js";

export const pingHandler = () => {
  return Effect.gen(function* () {
    yield* Effect.log("pingHandler");
    return new PingResponse({ message: "pong" });
  }).pipe(
    Effect.catchAll(() =>
      Effect.succeed(
        new PingResponse({
          message: "pong",
        })
      )
    )
  );
};
