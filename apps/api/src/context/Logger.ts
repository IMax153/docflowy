import { Context, Effect, Layer } from "effect";

export interface Logger {
  info: (
    message: string,
    meta?: Record<string, unknown>
  ) => Effect.Effect<void>;
  error: (
    message: string,
    error?: unknown,
    meta?: Record<string, unknown>
  ) => Effect.Effect<void>;
  warn: (
    message: string,
    meta?: Record<string, unknown>
  ) => Effect.Effect<void>;
  debug: (
    message: string,
    meta?: Record<string, unknown>
  ) => Effect.Effect<void>;
}

export const Logger = Context.GenericTag<Logger>("Logger");

export const LoggerLive = Layer.effect(
  Logger,
  Effect.sync(() => ({
    info: (message: string, meta?: Record<string, unknown>) =>
      Effect.log(`[INFO] ${message}`, meta ? { meta } : undefined),
    error: (message: string, error?: unknown, meta?: Record<string, unknown>) =>
      Effect.logError(`[ERROR] ${message}`, error, meta ? { meta } : undefined),
    warn: (message: string, meta?: Record<string, unknown>) =>
      Effect.logWarning(`[WARN] ${message}`, meta ? { meta } : undefined),
    debug: (message: string, meta?: Record<string, unknown>) =>
      Effect.logDebug(`[DEBUG] ${message}`, meta ? { meta } : undefined),
  }))
);
