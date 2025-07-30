import {
  HttpApiMiddleware,
  HttpApiSchema,
  HttpApiSecurity,
} from "@effect/platform";
import { Effect, Layer, Schema } from "effect";
import { CurrentUser, User } from "./User";

// Define a schema for the "Unauthorized" error
class Unauthorized extends Schema.TaggedError<Unauthorized>()(
  "Unauthorized",
  {},
  // Specify the HTTP status code for unauthorized errors
  HttpApiSchema.annotations({ status: 401 })
) {}

// Create the Auth middleware
export class Auth extends HttpApiMiddleware.Tag<Auth>()("Auth", {
  // Define the error schema for unauthorized access
  failure: Unauthorized,
  // Specify the resource this middleware will provide
  provides: CurrentUser,
  // Add security definitions
  security: {
    // ┌─── Custom name for the security definition
    // ▼
    key: HttpApiSecurity.apiKey({
      key: "X-API-KEY",
      in: "header",
    }),
    // Additional security definitions can be added here.
    // They will attempt to be resolved in the order they are defined.
  },
}) {}

export const AuthLive = Layer.effect(
  Auth,
  Effect.gen(function* () {
    yield* Effect.log("creating Auth middleware");

    // Return the security handlers for the middleware
    return {
      // Define the handler for the Bearer token
      // The Bearer token is redacted for security
      key: (bearerToken) =>
        Effect.gen(function* () {
          yield* Effect.log(
            "🐻 checking bearer token",
            // Redacted.value(bearerToken)
            bearerToken
          );
          // Return a mock User object as the CurrentUser
          return new User({ id: 1 });
        }),
    };
  })
);
