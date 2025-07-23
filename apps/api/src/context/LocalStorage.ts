import { Context, Effect, Layer } from "effect";
import { FileStorage } from "./FileStorage";
import * as fs from "fs/promises";
import * as path from "path";

export interface LocalStorageConfig {
  basePath: string;
}

export const LocalStorageConfig =
  Context.GenericTag<LocalStorageConfig>("LocalStorageConfig");

const ensureDirectory = (filePath: string) =>
  Effect.promise(() => fs.mkdir(path.dirname(filePath), { recursive: true }));

// Create the LocalStorage layer that provides FileStorage
export const LocalStorageFileStorageLayer = Layer.effect(
  FileStorage,
  Effect.gen(function* () {
    const config = yield* LocalStorageConfig;

    const localStorageImpl: FileStorage = {
      upload: (key: string, data: Buffer) =>
        Effect.gen(function* () {
          const filePath = path.join(config.basePath, key);

          yield* ensureDirectory(filePath);
          yield* Effect.promise(() => fs.writeFile(filePath, data));

          return { url: `file://${filePath}` };
        }),

      download: (key: string) =>
        Effect.gen(function* () {
          const filePath = path.join(config.basePath, key);

          const data = yield* Effect.promise(() => fs.readFile(filePath));
          return data;
        }),

      delete: (key: string) =>
        Effect.gen(function* () {
          const filePath = path.join(config.basePath, key);

          yield* Effect.promise(() => fs.unlink(filePath));
        }),
    };

    return localStorageImpl;
  })
).pipe(
  Layer.provide(Layer.succeed(LocalStorageConfig, { basePath: "./storage" }))
);

export const makeLocalStorageLayer = (basePath: string) =>
  Layer.effect(
    FileStorage,
    Effect.gen(function* () {
      const config = yield* LocalStorageConfig;

      const localStorageImpl: FileStorage = {
        upload: (key: string, data: Buffer) =>
          Effect.gen(function* () {
            const filePath = path.join(config.basePath, key);

            yield* ensureDirectory(filePath);
            yield* Effect.promise(() => fs.writeFile(filePath, data));

            return { url: `file://${filePath}` };
          }),

        download: (key: string) =>
          Effect.gen(function* () {
            const filePath = path.join(config.basePath, key);

            const data = yield* Effect.promise(() => fs.readFile(filePath));
            return data;
          }),

        delete: (key: string) =>
          Effect.gen(function* () {
            const filePath = path.join(config.basePath, key);

            yield* Effect.promise(() => fs.unlink(filePath));
          }),
      };

      return localStorageImpl;
    })
  ).pipe(Layer.provide(Layer.succeed(LocalStorageConfig, { basePath })));
