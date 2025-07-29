import { HttpApiGroup, HttpApiEndpoint, HttpApiSchema } from "@effect/platform";
import { Schema } from "effect";
import { UploadResult } from "./schema.js";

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
  .prefix("/upload") {}
