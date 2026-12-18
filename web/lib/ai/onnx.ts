import path from "path";
import fs from "fs";
import * as ort from "onnxruntime-node";

const cache = new Map<string, Promise<ort.InferenceSession | null>>();

export function getSession(filename: string): Promise<ort.InferenceSession | null> {
  if (cache.has(filename)) return cache.get(filename)!;
  const promise = (async () => {
    try {
      const modelPath = path.join(process.cwd(), "models", filename);
      if (!fs.existsSync(modelPath)) {
        console.warn(`[ai] model not found: ${modelPath}`);
        return null;
      }
      return await ort.InferenceSession.create(modelPath, {
        executionProviders: ["cpu"],
        graphOptimizationLevel: "all",
      });
    } catch (e) {
      console.error(`[ai] failed to load ${filename}:`, e);
      return null;
    }
  })();
  cache.set(filename, promise);
  return promise;
}