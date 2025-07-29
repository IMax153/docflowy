import { Effect } from "effect";

export const errorTestHandler = (_: {}) => {
  return Effect.succeed({ message: "This should never be reached" });
};
