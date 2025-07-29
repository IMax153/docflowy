import { Effect, Config } from "effect";
import { PingResponse } from "./schema.js";

export const pingHandler = (_: {}) => {
  return Effect.gen(function* (_) {
    const port = yield* Config.string("PORT");
    return new PingResponse({
      message: "pong",
      port,
    });
  }).pipe(
    Effect.catchAll(() =>
      Effect.succeed(
        new PingResponse({
          message: "pong",
          port: "3000",
        })
      )
    )
  );
};
