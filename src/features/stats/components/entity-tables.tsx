import { ChampionLink, TraitLink } from "@/components/game/links";
import { useGameData } from "@/lib/data/hooks";
import type { DeltaStat } from "@/lib/data/schema";
import { traitBreakpoint, traitKey, traitStyle } from "@/lib/game/traits";
import { StatTable } from "./stat-table";

interface BaselineProps {
  /** What Δ is measured against; the champion's own average by default. */
  deltaBaseline?: string;
  /** What each row's play rate is a share of. */
  playBaseline: string;
}

/** Champions that go with a page's entry, each linking to its own page. */
export function ChampionTable({
  entries,
  ...baselines
}: { entries: (DeltaStat & { unit: string })[] } & BaselineProps) {
  const { championsByApi } = useGameData();
  return (
    <StatTable
      {...baselines}
      search="Search champions"
      rows={entries.flatMap((entry) => {
        const champion = championsByApi.get(entry.unit);
        return champion
          ? [{ key: entry.unit, name: champion.name, label: <ChampionLink champion={champion} />, line: entry }]
          : [];
      })}
    />
  );
}

/** Trait breakpoints that go with a page's entry, each linking to its trait's page. */
export function TraitTable({
  entries,
  ...baselines
}: { entries: (DeltaStat & { trait: string; minUnits: number })[] } & BaselineProps) {
  const { traitsByApi } = useGameData();
  return (
    <StatTable
      {...baselines}
      search="Search traits"
      rows={entries.flatMap((entry) => {
        const key = traitKey(entry.trait, entry.minUnits);
        const found = traitBreakpoint(key, traitsByApi);
        if (!found) return [];
        const { trait, breakpoint } = found;
        return [
          {
            key,
            name: trait.name,
            label: (
              <TraitLink
                trait={trait}
                style={traitStyle(breakpoint.style)}
                count={entry.minUnits}
                label={`${entry.minUnits} ${trait.name}`}
              />
            ),
            line: entry,
          },
        ];
      })}
    />
  );
}
