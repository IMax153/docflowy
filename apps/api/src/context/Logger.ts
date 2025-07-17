import { Context, Effect, Layer } from "effect"

export interface Logger {
  info: (message: string, meta?: Record<string, unknown>) => Effect.Effect<void>
  error: (message: string, error?: unknown, meta?: Record<string, unknown>) => Effect.Effect<void>
  warn: (message: string, meta?: Record<string, unknown>) => Effect.Effect<void>
  debug: (message: string, meta?: Record<string, unknown>) => Effect.Effect<void>
}

export const Logger = Context.GenericTag<Logger>("Logger")

export const LoggerLive = Layer.effect(
  Logger,
  Effect.sync(() => ({
    info: (message: string, meta?: Record<string, unknown>) =>
      Effect.sync(() => console.log(`[INFO] ${message}`, meta || {})),
    error: (message: string, error?: unknown, meta?: Record<string, unknown>) =>
      Effect.sync(() => console.error(`[ERROR] ${message}`, error, meta || {})),
    warn: (message: string, meta?: Record<string, unknown>) =>
      Effect.sync(() => console.warn(`[WARN] ${message}`, meta || {})),
    debug: (message: string, meta?: Record<string, unknown>) =>
      Effect.sync(() => console.debug(`[DEBUG] ${message}`, meta || {}))
  }))
)
