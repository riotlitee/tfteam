import { X } from "lucide-react";
import { type ReactNode, useState } from "react";
import { ItemCard } from "@/components/game/cards";
import { GameHoverCard } from "@/components/game/game-hover-card";
import { ItemIcon } from "@/components/game/icons";
import { matchesItemFilters, itemKindsIn, type ItemFilters } from "@/components/game/filter-params";
import { ItemFilterBar } from "@/components/game/filters";
import { ItemLink } from "@/components/game/links";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGameData } from "@/lib/data/hooks";
import { MIN_LISTED_GAMES } from "@/lib/game/stat-line";
import { type Build, nextItems, remainder } from "../builds";
import { StatTable } from "./stat-table";

const MAX_ITEMS = 3;
const SIZE_LABELS = ["Items", "Pairs", "Full builds"];

/** A build's item icons, each linking to its item page (with the name for a single item). */
function BuildLabel({ items }: { items: string[] }) {
  const { itemsByApi } = useGameData();
  const only = items.length === 1 ? itemsByApi.get(items[0]!) : undefined;
  if (only) return <ItemLink item={only} />;
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      {items.map((apiName, index) => {
        const item = itemsByApi.get(apiName);
        return item ? <ItemLink key={index} item={item} label={null} /> : null;
      })}
    </span>
  );
}

interface BuildFinderProps {
  builds: Build[];
  /** Always held, e.g. the item whose page this is. */
  fixed: string[];
  chosen: string[];
  onChange: (chosen: string[]) => void;
  /** Whether a next item passes the item filters. */
  shown: (item: string) => boolean;
  deltaBaseline?: string;
  playBaseline: string;
}

/** Pick items one at a time and see which next item does best. */
function BuildFinder({ builds, fixed, chosen, onChange, shown, deltaBaseline, playBaseline }: BuildFinderProps) {
  const { itemsByApi } = useGameData();
  const held = [...fixed, ...chosen];
  const candidates = held.length < MAX_ITEMS ? nextItems(builds, held) : [];
  const rows = candidates.flatMap(({ item: apiName, build }) => {
    const item = itemsByApi.get(apiName);
    if (!item || !shown(apiName)) return [];
    return [
      {
        key: apiName,
        pick: { label: `Add ${item.name}`, onPick: () => onChange([...chosen, apiName]) },
        label: (
          <>
            {/* The row is the button, so its icon isn't focusable itself. */}
            <GameHoverCard content={<ItemCard item={item} />}>
              <span className="flex">
                <ItemIcon item={item} className="size-7" decorative />
              </span>
            </GameHoverCard>
            <span className="truncate">{item.name}</span>
          </>
        ),
        line: build,
      },
    ];
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground">Holding:</span>
        {held.length === 0 && <span className="text-muted-foreground">nothing yet — pick a first item below</span>}
        {fixed.map((apiName) => {
          const item = itemsByApi.get(apiName);
          return item ? (
            <span key={apiName} className="flex items-center gap-1 rounded-md border bg-card py-0.5 pr-1.5 pl-0.5">
              <ItemIcon item={item} className="size-6" decorative />
              {item.name}
            </span>
          ) : null;
        })}
        {chosen.map((apiName, index) => {
          const item = itemsByApi.get(apiName);
          return item ? (
            <button
              key={index}
              type="button"
              onClick={() => onChange(chosen.filter((_, i) => i !== index))}
              className="flex items-center gap-1 rounded-md border bg-card py-0.5 pr-1.5 pl-0.5 hover:border-destructive/60"
              aria-label={`Remove ${item.name}`}
            >
              <ItemIcon item={item} className="size-6" />
              <span>{item.name}</span>
              <X className="size-3.5 text-muted-foreground" />
            </button>
          ) : null;
        })}
      </div>
      {held.length === MAX_ITEMS ? (
        <p className="py-4 text-center text-sm text-muted-foreground">That's a full build.</p>
      ) : (
        <StatTable
          rows={rows}
          deltaBaseline={deltaBaseline}
          playBaseline={playBaseline}
          empty={
            candidates.length > 0
              ? "No items match these filters."
              : `No item has ${MIN_LISTED_GAMES} or more games alongside this build yet.`
          }
        />
      )}
    </div>
  );
}

interface ItemBuildsProps {
  builds: Build[];
  /** An item every build includes, on its own page: it starts out held, and builds list what goes with it. */
  item?: string;
  /** What Δ is measured against; the champion's own average by default. */
  deltaBaseline?: string;
  playBaseline: string;
  /** Shown beside the filters, given the items picked in the build finder. */
  action?: (chosen: string[]) => ReactNode;
}

/** The build finder and the top builds of each size, with item filters shared by every tab. */
export function ItemBuilds({ builds, item, deltaBaseline, playBaseline, action }: ItemBuildsProps) {
  const { itemsByApi } = useGameData();
  const [chosen, setChosen] = useState<string[]>([]);
  const [filters, setFilters] = useState<ItemFilters>({});
  const fixed = item ? [item] : [];
  const entries = builds.map((build) => ({ build, others: remainder(build.items, fixed) ?? build.items }));
  const itemsOf = (apiNames: string[]) => apiNames.flatMap((apiName) => itemsByApi.get(apiName) ?? []);
  const kinds = itemKindsIn(itemsOf([...new Set(entries.flatMap(({ others }) => others))]));
  const passes = (apiNames: string[]) => matchesItemFilters(itemsOf(apiNames), filters);
  const sizes = [1, 2, 3].filter((size) => size > fixed.length);
  // Nothing to find step by step when only the first step is recorded (item pages of sets frozen with pairs alone).
  const steps = sizes.filter((size) => builds.some((build) => build.items.length === size));
  const finder = steps.length !== 1;
  const tabs = finder ? sizes : steps;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ItemFilterBar value={filters} onChange={setFilters} kinds={kinds} />
        {action?.(chosen)}
      </div>
      <Tabs defaultValue={finder ? "finder" : String(tabs[0])}>
        <TabsList>
          {finder && <TabsTrigger value="finder">Build finder</TabsTrigger>}
          {tabs.map((size) => (
            <TabsTrigger key={size} value={String(size)}>
              {SIZE_LABELS[size - 1]}
            </TabsTrigger>
          ))}
        </TabsList>
        {finder && (
          <TabsContent value="finder" className="pt-3">
            <BuildFinder
              builds={builds}
              fixed={fixed}
              chosen={chosen}
              onChange={(next) => {
                setChosen(next);
                // The search found the item just picked; kept, it would hide everything that goes with it.
                if (next.length > chosen.length) setFilters({ ...filters, q: undefined });
              }}
              shown={(apiName) => passes([apiName])}
              deltaBaseline={deltaBaseline}
              playBaseline={playBaseline}
            />
          </TabsContent>
        )}
        {tabs.map((size) => (
          <TabsContent key={size} value={String(size)} className="pt-3">
            <StatTable
              rows={entries
                .filter(({ build, others }) => build.items.length === size && passes(others))
                .map(({ build, others }) => ({
                  key: build.items.join(","),
                  label: <BuildLabel items={others} />,
                  line: build,
                }))}
              deltaBaseline={deltaBaseline}
              playBaseline={playBaseline}
              empty={steps.includes(size) ? "No builds match these filters." : undefined}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
