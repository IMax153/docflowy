import { HttpApiGroup, HttpApiEndpoint } from "@effect/platform";
import { Schema } from "effect";
import { PingResponse } from "./schema.js";

export class SystemApi extends HttpApiGroup.make("system")
  .add(HttpApiEndpoint.get("ping", "/ping").addSuccess(PingResponse))
  .add(
    HttpApiEndpoint.get("errorTest", "/error-test").addSuccess(
      Schema.Struct({
        message: Schema.String,
      })
    )
  )
  .prefix("/system") {}

// Export handlers
export { pingHandler } from "./ping.js";
export { errorTestHandler } from "./error-test.js";
