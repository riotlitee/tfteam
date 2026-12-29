import type { ExplorerBoard } from "../../src/lib/explorer/format.ts";
import { TotalsAccumulator } from "../../src/lib/explorer/totals.ts";
import { RANK_BUCKETS, type RankBucket } from "../store/types.ts";
import type { ResolvedBoard } from "./boards.ts";

/** A growable list of non-negative integers, stored in a typed array: 16-bit for small values, else 32-bit. */
class NumberList<T extends Uint16Array | Uint32Array> {
  private values: T;
  length = 0;

  constructor(private readonly Values: new (length: number | SharedArrayBuffer) => T) {
    this.values = new Values(16);
  }

  push(value: number) {
    if (this.length === this.values.length) {
      const grown = new this.Values(this.values.length * 2);
      grown.set(this.values);
      this.values = grown;
    }
    this.values[this.length++] = value;
  }

  /** The numbers in memory that worker threads can read without copying. */
  shared(): T {
    const shared = new this.Values(new SharedArrayBuffer(this.length * this.values.BYTES_PER_ELEMENT));
    shared.set(this.values.subarray(0, this.length));
    return shared;
  }
}

/** Names as small integers, so packed boards hold numbers rather than strings. */
class Dictionary {
  readonly names: string[] = [];
  private readonly indices = new Map<string, number>();

  index(name: string) {
    let index = this.indices.get(name);
    if (index === undefined) this.indices.set(name, (index = this.names.push(name) - 1));
    return index;
  }
}

/**
 * Boards packed as numbers one after another: placement, level, rank, then a count and the entries of its units (name,
 * star, item count, items) and traits (name, breakpoint), each in 16 bits. A board as objects takes a couple of
 * kilobytes of memory; packed, about a hundred bytes.
 */
export interface PackedBoards {
  words: Uint16Array;
  /** Where each board starts in `words`. */
  starts: Uint32Array;
  units: string[];
  items: string[];
  traits: string[];
}

class BoardPacker {
  private readonly words = new NumberList(Uint16Array);
  private readonly starts = new NumberList(Uint32Array);
  private readonly units = new Dictionary();
  private readonly items = new Dictionary();
  private readonly traits = new Dictionary();

  add(board: ExplorerBoard): number {
    const { words } = this;
    this.starts.push(words.length);
    words.push(board.placement);
    words.push(board.level);
    words.push(board.rank);
    words.push(board.units.length);
    for (const unit of board.units) {
      words.push(this.units.index(unit.apiName));
      words.push(unit.star);
      words.push(unit.items.length);
      for (const item of unit.items) words.push(this.items.index(item));
    }
    words.push(board.traits.length);
    for (const trait of board.traits) {
      words.push(this.traits.index(trait.apiName));
      words.push(trait.minUnits);
    }
    return this.starts.length - 1;
  }

  packed(): PackedBoards {
    return {
      words: this.words.shared(),
      starts: this.starts.shared(),
      units: this.units.names,
      items: this.items.names,
      traits: this.traits.names,
    };
  }
}

function unpack({ words, starts, units, items, traits }: PackedBoards, id: number): ExplorerBoard {
  let at = starts[id]!;
  const next = () => words[at++]!;
  const board: ExplorerBoard = { placement: next(), level: next(), rank: next(), units: [], traits: [] };
  for (let count = next(); count > 0; count--) {
    const apiName = units[next()]!;
    const star = next();
    board.units.push({ apiName, star, items: Array.from({ length: next() }, () => items[next()]!) });
  }
  for (let count = next(); count > 0; count--) board.traits.push({ apiName: traits[next()]!, minUnits: next() });
  return board;
}

/** The boards one champion, trait or item is on. */
export interface ExplorerEntry {
  kind: "champion" | "trait" | "item";
  apiName: string;
  /** Indices into `PackedBoards.starts`. */
  ids: Uint32Array;
}

/**
 * An entry's boards at each of the first `ranks` ranks (indices into `RANK_BUCKETS`), each a file. A rank without boards
 * still gets one, so a missing file always means something went wrong.
 */
export function boardsByRank(packed: PackedBoards, { ids }: ExplorerEntry, ranks: number): ExplorerBoard[][] {
  const byRank = Array.from({ length: ranks }, (): ExplorerBoard[] => []);
  for (const id of ids) byRank[packed.words[packed.starts[id]! + 2]!]?.push(unpack(packed, id));
  return byRank;
}

/**
 * Sorts the Explorer's boards (see `EXPLORER_FILES`): each into the files of every champion, active trait and
 * `boardItems` item on it, by rank, and into the totals. Boards are kept packed until
 * a file is written (see `writeExplorerFiles`).
 */
export class ExplorerCollector {
  /** Boards per rank (an index into `RANK_BUCKETS`), so a champion's or trait's shares can be of the whole patch. */
  readonly population: number[] = RANK_BUCKETS.map(() => 0);
  readonly totals = new TotalsAccumulator();
  private readonly boards = new BoardPacker();
  /** Board IDs per champion, trait and item. */
  private readonly files = {
    champion: new Map<string, NumberList<Uint32Array>>(),
    trait: new Map<string, NumberList<Uint32Array>>(),
    item: new Map<string, NumberList<Uint32Array>>(),
  };

  /** `boardItems`: the items that get files of their own (see `BOARD_ITEM_KINDS`). */
  constructor(private readonly boardItems: ReadonlySet<string> = new Set()) {}

  add(bucket: RankBucket, resolved: ResolvedBoard) {
    const rank = RANK_BUCKETS.indexOf(bucket);
    const board: ExplorerBoard = {
      placement: resolved.placement,
      level: resolved.level,
      rank,
      units: resolved.units,
      traits: resolved.traits.map(({ apiName, minUnits }) => ({ apiName, minUnits })),
    };
    this.population[rank]! += 1;
    this.totals.add(board);
    const id = this.boards.add(board);
    for (const apiName of new Set(board.units.map((unit) => unit.apiName))) file(this.files.champion, apiName, id);
    for (const apiName of new Set(board.traits.map((trait) => trait.apiName))) file(this.files.trait, apiName, id);
    const items = new Set(board.units.flatMap((unit) => unit.items).filter((apiName) => this.boardItems.has(apiName)));
    for (const apiName of items) file(this.files.item, apiName, id);
  }

  /** Every board added and the champions, traits and items they're filed under, in memory worker threads can share. */
  results(): { packed: PackedBoards; entries: ExplorerEntry[] } {
    const entries = (["champion", "trait", "item"] as const).flatMap((kind) =>
      [...this.files[kind]].map(([apiName, ids]) => ({ kind, apiName, ids: ids.shared() })),
    );
    return { packed: this.boards.packed(), entries };
  }
}

function file(files: Map<string, NumberList<Uint32Array>>, apiName: string, id: number) {
  let ids = files.get(apiName);
  if (!ids) files.set(apiName, (ids = new NumberList(Uint32Array)));
  ids.push(id);
}
