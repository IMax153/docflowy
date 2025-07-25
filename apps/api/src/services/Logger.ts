import { Effect } from "effect";

export class Logger extends Effect.Service<Logger>()("Logger", {
  sync: () => ({
    info: (message: string, meta?: Record<string, unknown>) =>
      Effect.log(`[INFO] ${message}`, meta ? { meta } : undefined),
    error: (message: string, error?: unknown, meta?: Record<string, unknown>) =>
      Effect.logError(`[ERROR] ${message}`, error, meta ? { meta } : undefined),
    warn: (message: string, meta?: Record<string, unknown>) =>
      Effect.logWarning(`[WARN] ${message}`, meta ? { meta } : undefined),
    debug: (message: string, meta?: Record<string, unknown>) =>
      Effect.logDebug(`[DEBUG] ${message}`, meta ? { meta } : undefined),
  }),
}) {}
