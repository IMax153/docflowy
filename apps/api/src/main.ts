import { Effect } from "effect";
import { AppLayer } from "./layers/index.js";
import { Logger } from "./context/Logger.js";
import { Config } from "./config/index.js";

const program = Effect.gen(function* () {
  const logger = yield* Logger;
  const config = yield* Config;

  yield* logger.info("Docflowy backend started", {
    environment: config.environment,
    port: config.port,
  });

  yield* logger.info(
    "All services loaded successfully (placeholder implementations)"
  );
  yield* logger.info(`HTTP server running on port ${config.port}`);

  yield* Effect.never;
});

Effect.runPromise(program.pipe(Effect.provide(AppLayer))).catch(console.error);
