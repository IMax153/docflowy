import { Schema } from "effect";

export class SearchResult extends Schema.Class<SearchResult>("SearchResult")({
  success: Schema.Boolean,
  query: Schema.String,
  result: Schema.Any,
}) {}
