import { Effect, Layer } from "effect";
import { NodeRuntime } from "@effect/platform-node";
import { makeLocalStorageLayer } from "./src/context/LocalStorage.js";
import { handleLocalUpload } from "./src/app/handleLocalUpload.js";
import { LoggerLive } from "./src/context/Logger.js";
import * as os from "os";
import * as path from "path";

const testUpload = Effect.gen(function* () {
  console.log("Testing file upload to Downloads folder...");

  // Create a test file
  const testContent = "Hello, this is a test file uploaded via the API!";
  const fileBuffer = Buffer.from(testContent, "utf8");

  const result = yield* handleLocalUpload({
    fileBuffer,
    fileName: "test-file.txt",
    contentType: "text/plain",
  });

  console.log("Upload result:", result);
  console.log(`File saved to: ${result.fileUrl}`);
});

// Run the test with LocalStorage layer pointing to Downloads folder
const downloadsPath = path.join(os.homedir(), "Downloads");
const testLayer = Layer.mergeAll(
  LoggerLive,
  makeLocalStorageLayer(downloadsPath)
);

// Run the test
Effect.runPromise(testUpload.pipe(Effect.provide(testLayer))).then(
  (result) => console.log("Test completed successfully:", result),
  (error) => console.error("Test failed:", error)
);
