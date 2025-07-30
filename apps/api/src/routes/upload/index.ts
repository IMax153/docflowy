import { HttpApiGroup, HttpApiEndpoint, HttpApiSchema } from "@effect/platform";
import { Schema } from "effect";
import { UploadResult } from "./schema.js";
import { Auth } from "../../services/Auth.js";

export class UploadApi extends HttpApiGroup.make("upload")
  .add(
    HttpApiEndpoint.post("upload", "/upload")
      .setPayload(
        HttpApiSchema.Multipart(
          Schema.Struct({
            file: Schema.Any,
          })
        )
      )
      .addSuccess(UploadResult)
  )
  .middleware(Auth)
  .prefix("/docs") {}
