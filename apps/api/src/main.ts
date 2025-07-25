import { NodeRuntime } from "@effect/platform-node";
import { Layer } from "effect";
import { AppLayer } from "./layers/index.js";

AppLayer.pipe(Layer.launch, NodeRuntime.runMain);

/*
TODO support for Cloudflare Workers via Bun.serve
*/
