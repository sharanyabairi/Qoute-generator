import { rm, rename } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();

async function removeWithFallback(relativeDir) {
  const fullPath = path.join(root, relativeDir);

  try {
    await rm(fullPath, {
      recursive: true,
      force: true,
      maxRetries: 12,
      retryDelay: 250,
    });
    console.log(`cleaned ${relativeDir}`);
    return;
  } catch (error) {
    const code = error && typeof error === "object" ? error.code : undefined;
    if (code !== "EBUSY" && code !== "EPERM") {
      throw error;
    }

    const fallbackDir = `${fullPath}.stale-${Date.now()}`;
    try {
      await rename(fullPath, fallbackDir);
      console.warn(`locked ${relativeDir}; moved to ${path.basename(fallbackDir)}`);
      return;
    } catch (renameError) {
      const detail =
        renameError instanceof Error ? renameError.message : String(renameError);
      throw new Error(
        `Unable to clear ${relativeDir}. OneDrive may still be locking files. ${detail}`
      );
    }
  }
}

await removeWithFallback(".next");
await removeWithFallback(".turbo");
