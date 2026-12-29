/**
 * Keeps the last game data that passed the tests, so new data that fails them doesn't stop deploys:
 *
 *   npm run game-data -- save      after the tests pass
 *   npm run game-data -- restore   after they fail (or the data can't be downloaded); run the tests again after it
 *
 * Restoring fails when there's nothing saved. `--store <dir>` uses a local folder instead of the stats bucket.
 */
import { appendFile, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { type Manifest, manifestSchema } from "../src/lib/data/schema.ts";
import { restoreGameData, saveGameData } from "./data/last-good.ts";
import { refreshLabels } from "./lib/tft-patches.ts";
import { createStatsStore } from "./store/state.ts";

const DATA_DIR = join(import.meta.dirname, "..", "public", "data");

async function main() {
  const { values: args, positionals } = parseArgs({ allowPositionals: true, options: { store: { type: "string" } } });
  const [command] = positionals;
  if (command !== "save" && command !== "restore") throw new Error("Usage: game-data <save|restore> [--store <dir>]");
  const store = createStatsStore(args.store)?.blobs;
  if (!store) {
    if (command === "restore") throw new Error("No R2 credentials or --store directory to restore game data from");
    console.log("No R2 credentials or --store directory; not saving game data.");
    return;
  }

  if (command === "save") {
    console.log(`Saved ${await saveGameData(store, DATA_DIR)} game data files as the last good ones`);
    return;
  }

  const savedAt = await restoreGameData(store, DATA_DIR);
  if (!savedAt) throw new Error("No game data has been saved to fall back to");
  // Patch names come from Riot's notes, not the game data, so they needn't be as old.
  const file = join(DATA_DIR, "manifest.json");
  const manifest = JSON.parse(await readFile(file, "utf8")) as Manifest;
  await refreshLabels(manifest.patches);
  await writeFile(file, JSON.stringify(manifestSchema.parse(manifest), null, 2));

  const note = `New game data couldn't be used, so this deploy uses the last that passed the tests, from ${savedAt}.`;
  console.warn(note);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, `\n**${note}**\n`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
