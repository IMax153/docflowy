import { Schema } from "effect";

export class PingResponse extends Schema.Class<PingResponse>("PingResponse")({
  message: Schema.String,
  port: Schema.String,
}) {}
