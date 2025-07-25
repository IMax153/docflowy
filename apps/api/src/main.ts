import { NodeRuntime } from "@effect/platform-node";
import { Layer } from "effect";
import { ApiLayer } from "./layers/index.js";

ApiLayer.pipe(Layer.launch, NodeRuntime.runMain);

/*
TODO support for Cloudflare Workers via Bun.serve
*/
