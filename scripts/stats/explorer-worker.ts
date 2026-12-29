/** A thread of `writeExplorerFiles`: takes entries until none are left, and writes each one's files. */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parentPort, workerData } from "node:worker_threads";
import { gzipSync } from "node:zlib";
import { RANK_OPTIONS } from "../../src/lib/data/constants.ts";
import { EXPLORER_FILES } from "../../src/lib/explorer/files.ts";
import { encodeExplorer } from "../../src/lib/explorer/format.ts";
import { emptyFigures, type ExplorerWork } from "./explorer-files.ts";
import { boardsByRank } from "./explorer.ts";

const { dir, packed, entries, next, ranks, defaultRank, population } = workerData as ExplorerWork;
const figures = emptyFigures();

for (let i = Atomics.add(next, 0, 1); i < entries.length; i = Atomics.add(next, 0, 1)) {
  const entry = entries[i]!;
  for (const [rank, boards] of boardsByRank(packed, entry, ranks).entries()) {
    // gzip's default level: level 9 takes about eight times as long for files only 1.5% smaller.
    const contents = gzipSync(encodeExplorer(boards, defaultRank, population));
    const path = join(dir, EXPLORER_FILES[entry.kind](entry.apiName, RANK_OPTIONS[rank]!));
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, contents);
    figures[entry.kind].files += 1;
    figures[entry.kind].bytes += contents.byteLength;
  }
}

parentPort!.postMessage(figures);
