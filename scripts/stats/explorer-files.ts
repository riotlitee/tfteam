import { availableParallelism } from "node:os";
import { Worker } from "node:worker_threads";
import type { ExplorerEntry, PackedBoards } from "./explorer.ts";

/** What each worker thread gets. The typed arrays are shared between them, not copied. */
export interface ExplorerWork {
  dir: string;
  packed: PackedBoards;
  entries: ExplorerEntry[];
  /** One number: the index of the next entry no worker has taken. */
  next: Int32Array;
  ranks: number;
  defaultRank: number;
  population: number[];
}

export type ExplorerFigures = Record<ExplorerEntry["kind"], { files: number; bytes: number }>;
export const emptyFigures = (): ExplorerFigures => ({
  champion: { files: 0, bytes: 0 },
  trait: { files: 0, bytes: 0 },
  item: { files: 0, bytes: 0 },
});

function runWorker(work: ExplorerWork): Promise<ExplorerFigures> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./explorer-worker.ts", import.meta.url), {
      workerData: work,
      // Runs TypeScript like the scripts themselves, whatever started this one (tests don't use tsx).
      execArgv: ["--import", "tsx"],
    });
    worker.once("message", resolve);
    worker.once("error", reject);
    // After a message this changes nothing; without one, the worker's files are missing.
    worker.once("exit", (code) => reject(new Error(`Explorer worker stopped early (exit code ${code})`)));
  });
}

/**
 * Writes every entry's files under `dir`, one per rank, on `threads` threads: they're hundreds of megabytes to encode and
 * compress, and don't depend on each other. Returns how many were written, and their size.
 */
export async function writeExplorerFiles(
  { entries, ...work }: Omit<ExplorerWork, "next">,
  threads = availableParallelism(),
): Promise<ExplorerFigures> {
  // Largest first, so no worker is left with a big one at the end.
  const sorted = [...entries].sort((a, b) => b.ids.length - a.ids.length);
  const next = new Int32Array(new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT));
  const figures = await Promise.all(
    Array.from({ length: Math.min(threads, sorted.length) }, () => runWorker({ ...work, entries: sorted, next })),
  );
  const total = emptyFigures();
  for (const part of figures) {
    for (const kind of ["champion", "trait", "item"] as const) {
      total[kind].files += part[kind].files;
      total[kind].bytes += part[kind].bytes;
    }
  }
  return total;
}
