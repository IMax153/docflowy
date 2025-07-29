import { Schema } from "effect";

export class SearchRequest extends Schema.Class<SearchRequest>("SearchRequest")(
  {
    query: Schema.String,
  }
) {}

export class SearchResult extends Schema.Class<SearchResult>("SearchResult")({
  success: Schema.Boolean,
  query: Schema.String,
  results: Schema.Array(Schema.Any),
  totalResults: Schema.Number,
  message: Schema.String,
}) {}
