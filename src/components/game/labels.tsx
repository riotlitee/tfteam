import type { ReactNode } from "react";
import type { Champion, Item, Trait } from "@/lib/data/schema";
import type { TraitStyle } from "@/lib/game/traits";
import { ChampionCard, ItemCard, TraitCard } from "./cards";
import { GameHoverCard } from "./game-hover-card";
import { ChampionIcon, ItemIcon, TraitIcon } from "./icons";

/**
 * An icon with its card on hover, then a name: like the links in `links.tsx`, for rows that are buttons themselves. The
 * icon isn't focusable, since the row is.
 */
function Label({ icon, card, name }: { icon: ReactNode; card: ReactNode; name: ReactNode }) {
  return (
    <>
      <GameHoverCard content={card}>
        <span className="flex shrink-0">{icon}</span>
      </GameHoverCard>
      <span className="truncate">{name}</span>
    </>
  );
}

export const ChampionLabel = ({ champion }: { champion: Champion }) => (
  <Label
    icon={<ChampionIcon champion={champion} className="size-7" decorative />}
    card={<ChampionCard champion={champion} />}
    name={champion.name}
  />
);

export const ItemLabel = ({ item }: { item: Item }) => (
  <Label
    icon={<ItemIcon item={item} className="size-7" decorative />}
    card={<ItemCard item={item} />}
    name={item.name}
  />
);

/** A trait at `count` units, e.g. "4 Bodyguard". */
export const TraitLabel = ({ trait, style, count }: { trait: Trait; style: TraitStyle; count: number }) => (
  <Label
    icon={<TraitIcon trait={trait} style={style} className="size-6" decorative />}
    card={<TraitCard trait={trait} count={count} />}
    name={`${count} ${trait.name}`}
  />
);
