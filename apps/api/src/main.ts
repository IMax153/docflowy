import { NodeRuntime } from "@effect/platform-node";
import { Layer } from "effect";
import { ApiLayer } from "./layers/index.js";

NodeRuntime.runMain(Layer.launch(ApiLayer));

/*
TODO support for Cloudflare Workers via Bun.serve
*/
