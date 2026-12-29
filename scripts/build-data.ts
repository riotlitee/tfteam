import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { PATCHES } from "../src/lib/data/constants.ts";
import {
  type Augment,
  type Manifest,
  manifestSchema,
  type Patch,
  type SetData,
  setDataSchema,
} from "../src/lib/data/schema.ts";
import { setOfApiName } from "../src/lib/game/api-names.ts";
import { fetchMapData, fetchTeamPlanner, fetchTftData, fetchVersion, patchLabel } from "./data/cdragon.ts";
import { dataDragonImage, fetchDataDragon } from "./data/ddragon.ts";
import { buildShop } from "./data/shop.ts";
import { fetchTftPatches, switcherLabels } from "./lib/tft-patches.ts";
import { augmentKey, buildSet, mainlineSets, NEW_FORMAT_FROM } from "./data/transform.ts";

const OUT_DIR = join(import.meta.dirname, "..", "public", "data");
const force = process.argv.includes("--force");

async function readManifest(): Promise<Manifest | null> {
  try {
    return manifestSchema.parse(JSON.parse(await readFile(join(OUT_DIR, "manifest.json"), "utf8")));
  } catch {
    return null;
  }
}

/**
 * The client patch to read a finished set from: its last one. Later clients drop what the live set doesn't use (after
 * Set 19 launched, Set 18 lost half its augments), which the set's guides and pages still need.
 */
const FINAL_CLIENT: Record<number, string> = { 18: "16.23" };

async function finishedSet(number: number, client: string) {
  const [data, teamPlanner] = await Promise.all([fetchTftData(client), fetchTeamPlanner(client)]);
  const raw = data.setData.find((set) => set.mutator === `TFTSet${number}`);
  if (!raw) throw new Error(`Client ${client} has no set ${number}; check FINAL_CLIENT`);
  return buildSet(raw, new Map(data.items.map((item) => [item.apiName, item])), teamPlanner, client);
}
/** Both patches show the same finished sets, so each is read once. */
const finishedSets = new Map<number, ReturnType<typeof finishedSet>>();

/**
 * Augments the client's data leaves out though the set has them (Set 19's Zeke's Herald), from Riot's Data Dragon. It
 * only covers the live set, and has no tiers.
 */
async function missingAugments({ number, augments }: SetData): Promise<Augment[]> {
  const dataDragon = await fetchDataDragon();
  if (!dataDragon.champions.some((champion) => setOfApiName(champion.id) === number)) return [];
  const known = new Set(augments.flatMap(({ apiName, name }) => [apiName, augmentKey(name)]));
  return dataDragon.augments
    .filter(({ id, name }) => !known.has(id) && !known.has(augmentKey(name)))
    .map((augment) => ({
      apiName: augment.id,
      name: augment.name,
      desc: augment.description,
      icon: dataDragonImage(dataDragon.version, augment.image),
      effects: {},
      associatedTraits: [],
    }));
}

async function buildPatch(patch: Patch, version: string) {
  console.log(`[${patch}] fetching ${version}`);
  const [data, teamPlanner, map] = await Promise.all([
    fetchTftData(patch),
    fetchTeamPlanner(patch),
    // The roll odds calculator needs this; the rest of the site works without it.
    fetchMapData(patch).catch((error: unknown) => {
      console.warn(`[${patch}] couldn't read the map data, so sets will have no shop odds`, error);
      return null;
    }),
  ]);
  const itemsByApi = new Map(data.items.map((item) => [item.apiName, item]));
  const dir = join(OUT_DIR, patch);
  await mkdir(dir, { recursive: true });

  const sets = mainlineSets(data.setData);
  let previous: SetData | undefined;
  // Oldest first, since a set's shared items keep the previous one's ids.
  for (const raw of sets.toReversed()) {
    const shop = map ? buildShop(map, raw.number) : null;
    const client = FINAL_CLIENT[raw.number];
    if (client && !finishedSets.has(raw.number)) finishedSets.set(raw.number, finishedSet(raw.number, client));
    const built =
      (await finishedSets.get(raw.number)) ??
      buildSet(raw, itemsByApi, teamPlanner, patch, raw.number >= NEW_FORMAT_FROM ? previous : undefined);
    const set = setDataSchema.parse({ ...built, ...(shop && { shop }) });
    if (set.number >= NEW_FORMAT_FROM) {
      const missing = await missingAugments(set).catch((error: unknown) => {
        console.warn(`[${patch}] couldn't check Data Dragon for missing augments`, error);
        return [];
      });
      if (missing.length) console.log(`[${patch}] from Data Dragon: ${missing.map(({ name }) => name).join(", ")}`);
      set.augments = [...set.augments, ...missing].sort((a, b) => a.name.localeCompare(b.name));
    }
    previous = set;
    await writeFile(join(dir, `set${set.number}.json`), JSON.stringify(set));
    console.log(
      `[${patch}] set ${set.number}: ${set.champions.length} champions, ${set.traits.length} traits, ` +
        `${set.items.length} items, ${set.augments.length} augments`,
    );
  }
  return sets.map((set) => set.number);
}

async function main() {
  const previous = await readManifest();
  const patches = {} as Manifest["patches"];

  for (const patch of PATCHES) {
    const version = patchLabel(await fetchVersion(patch));
    const cached = previous?.patches[patch];
    if (!force && cached?.version === version) {
      console.log(`[${patch}] ${version} is up to date`);
      patches[patch] = cached;
      continue;
    }
    patches[patch] = { version, label: version, sets: await buildPatch(patch, version) };
  }

  // A b patch keeps the same client version, so labels are refreshed on every run.
  try {
    const labels = switcherLabels(
      await fetchTftPatches(),
      patches.latest.sets[0] ?? 0,
      patches.pbe.sets[0] ?? 0,
      Date.now(),
    );
    if (labels) for (const patch of PATCHES) patches[patch].label = labels[patch];
  } catch (error) {
    console.warn("Couldn't read Riot's patch notes; showing client versions instead.", error);
  }
  console.log(`labels: live ${patches.latest.label}, PBE ${patches.pbe.label}`);

  const manifest: Manifest = { generatedAt: new Date().toISOString(), patches };
  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(join(OUT_DIR, "manifest.json"), JSON.stringify(manifestSchema.parse(manifest), null, 2));
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
