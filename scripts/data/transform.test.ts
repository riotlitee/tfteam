import { describe, expect, it } from "vitest";
import { championSchema, type Champion, type Item, type Trait } from "../../src/lib/data/schema.ts";
import type { RawChampion, RawItem, RawSet, RawTrait } from "./cdragon.ts";
import {
  buildAugments,
  buildItems,
  buildSet,
  championRole,
  championTraitApiNames,
  gameAssetUrl,
  keepSharedIds,
  parseAugmentTier,
  pluginAssetUrl,
  binHash,
  unhashVariables,
  weightFormTraits,
} from "./transform.ts";

const rawItem = (overrides: Partial<RawItem> & Pick<RawItem, "apiName" | "name">): RawItem => ({
  desc: "",
  icon: "ASSETS/Maps/TFT/Icons/Items/Hexcore/item.tex",
  composition: [],
  effects: {},
  associatedTraits: [],
  unique: false,
  ...overrides,
});

describe("asset urls", () => {
  it("lowercases game paths and swaps the extension for png", () => {
    expect(gameAssetUrl("latest", "ASSETS/UX/TraitIcons/Trait_Icon_18_Elderwood.tex")).toBe(
      "https://raw.communitydragon.org/latest/game/assets/ux/traiticons/trait_icon_18_elderwood.png",
    );
  });

  it("returns an empty string for missing icons", () => {
    expect(gameAssetUrl("latest", "None")).toBe("");
    expect(gameAssetUrl("latest", null)).toBe("");
  });

  it("maps client plugin paths to the rcp-be-lol-game-data plugin", () => {
    expect(
      pluginAssetUrl("pbe", "/lol-game-data/assets/ASSETS/Characters/TFT18_Gromp/TFT18_Gromp_Square.TFT_Set18.jpg"),
    ).toBe(
      "https://raw.communitydragon.org/pbe/plugins/rcp-be-lol-game-data/global/default/assets/characters/tft18_gromp/tft18_gromp_square.tft_set18.png",
    );
  });
});

describe("parseAugmentTier", () => {
  it.each([
    ["assets/augments/hexcore/beltoverflow_iii.tex", 3],
    ["assets/augments/hexcore/golden-gifts-ii.tex", 2],
    ["assets/augments/hexcore/woodaxiom_i.tex", 1],
    ["assets/augments/hexcore/bandthieves3.tex", 3],
    ["assets/augments/hexcore/mystery.tex", null],
  ])("%s → %s", (icon, tier) => {
    expect(parseAugmentTier(icon)).toBe(tier);
  });
});

describe("buildItems", () => {
  const items = [
    rawItem({ apiName: "TFT_Item_BFSword", name: "B.F. Sword" }),
    rawItem({ apiName: "DA_Component_BFSword", name: "B.F. Sword" }),
    rawItem({ apiName: "DA_Component_Gloves", name: "Sparring Gloves" }),
    rawItem({ apiName: "DA_Component_Spatula", name: "Spatula" }),
    rawItem({
      apiName: "TFT_Item_InfinityEdge",
      name: "Infinity Edge",
      composition: ["TFT_Item_BFSword", "TFT_Item_BFSword"],
    }),
    rawItem({
      apiName: "DA_InfinityEdge",
      name: "Infinity Edge",
      composition: ["DA_Component_BFSword", "DA_Component_Gloves"],
    }),
    rawItem({
      apiName: "DA_EmblemFae",
      name: "Fae Emblem",
      composition: ["DA_Component_Spatula", "DA_Component_BFSword"],
    }),
    rawItem({ apiName: "DA_EmblemFaeAugment", name: "Fae Emblem" }),
    rawItem({ apiName: "DA_InfinityEdgeRadiant", name: "Radiant Infinity Edge" }),
    rawItem({ apiName: "DA_PotionRadiant", name: "Radiant Potion" }),
    rawItem({ apiName: "DA_Artifact_Anvil", name: "Artifact Anvil" }),
    rawItem({ apiName: "DA_Artifact_Fishbones", name: "Fishbones" }),
    rawItem({ apiName: "DA_Augment_Thing", name: "Some_Placeholder" }),
    rawItem({ apiName: "DA_BlastPotion18", name: "Blast Potion", icon: "ASSETS/Maps/TFT/Icons/TFT18/potion.tex" }),
    rawItem({
      apiName: "DA_Booster18",
      name: "Booster",
      icon: "ASSETS/Maps/TFT/Icons/TFT18/booster.tex",
      tags: ["Consumable"],
    }),
    rawItem({ apiName: "DA_Potion17", name: "Old Potion", icon: "ASSETS/Maps/TFT/Icons/TFT17/potion.tex" }),
  ];
  const set = { number: 18, items: items.map((item) => item.apiName) } as RawSet;
  const { items: result, aliases } = buildItems(set, new Map(items.map((item) => [item.apiName, item])), "latest");
  const byKind = (kind: string) => result.filter((item) => item.kind === kind).map((item) => item.apiName);

  it("prefers the set-specific completed item over the generic duplicate", () => {
    expect(byKind("completed")).toEqual(["DA_InfinityEdge"]);
  });

  it("prefers a described duplicate over an empty set-specific stub", () => {
    const stub = rawItem({ apiName: "DA_Deathblade", name: "Deathblade", composition: ["A", "A"], desc: null });
    const real = rawItem({
      apiName: "TFT_Item_Deathblade",
      name: "Deathblade",
      composition: ["B", "B"],
      desc: "Gain AD",
    });
    const pool = [stub, real];
    const { items: built } = buildItems(
      { items: pool.map((item) => item.apiName) } as RawSet,
      new Map(pool.map((item) => [item.apiName, item])),
      "latest",
    );
    expect(built.find((item) => item.kind === "completed")?.apiName).toBe("TFT_Item_Deathblade");
  });

  it("derives components from the chosen recipes only", () => {
    expect(byKind("component").sort()).toEqual(["DA_Component_BFSword", "DA_Component_Gloves", "DA_Component_Spatula"]);
  });

  it("maps discarded duplicates, including their components, to the kept apiName", () => {
    expect(aliases).toEqual({
      TFT_Item_InfinityEdge: "DA_InfinityEdge",
      TFT_Item_BFSword: "DA_Component_BFSword",
      DA_EmblemFaeAugment: "DA_EmblemFae",
    });
  });

  it("classifies emblems, radiants and artifacts and drops placeholders", () => {
    expect(byKind("emblem")).toEqual(["DA_EmblemFae"]);
    expect(byKind("radiant")).toEqual(["DA_InfinityEdgeRadiant"]);
    expect(byKind("artifact")).toEqual(["DA_Artifact_Fishbones"]);
    expect(result.some((item) => item.name.includes("_"))).toBe(false);
  });

  it("keeps the set's own items drawn in its icon folder, but not consumables or other sets' items", () => {
    expect(byKind("set")).toEqual(["DA_BlastPotion18"]);
  });
});

describe("buildAugments", () => {
  it("keeps the entry with effect values when an augment is listed twice", () => {
    const icon = "assets/augments/hexcore/bandthieves3.tex";
    const pool = [
      rawItem({ apiName: "DA_BandOfThievesII", name: "Band of Thieves II", icon }),
      rawItem({ apiName: "TFT_Augment_BandOfThieves2", name: "Band of Thieves II", icon, effects: { Gloves: 2 } }),
      rawItem({ apiName: "TFT_Augment_BeltOverflow", name: "Belt Overflow", icon: "belt_iii.tex" }),
    ];
    const set = { augments: pool.map((item) => item.apiName) } as RawSet;
    const result = buildAugments(set, new Map(pool.map((item) => [item.apiName, item])), "latest");
    expect(result.map((augment) => augment.apiName)).toEqual([
      "TFT_Augment_BandOfThieves2",
      "TFT_Augment_BeltOverflow",
    ]);
  });

  it('keeps an augment and its "+" version apart', () => {
    const icon = "assets/augments/hexcore/explosivegrowth_ii.tex";
    const pool = [
      rawItem({ apiName: "TFT_Augment_ExplosiveGrowth", name: "Explosive Growth", icon, effects: { HP: 1 } }),
      rawItem({ apiName: "DA_ExplosiveGrowthPlus", name: "Explosive Growth+", icon, effects: { HP: 1, Extra: 2 } }),
    ];
    const set = { augments: pool.map((item) => item.apiName) } as RawSet;
    const result = buildAugments(set, new Map(pool.map((item) => [item.apiName, item])), "latest");
    expect(result.map((augment) => augment.apiName)).toEqual(["TFT_Augment_ExplosiveGrowth", "DA_ExplosiveGrowthPlus"]);
  });
});

describe("buildSet champions and traits", () => {
  const rawChampion = (apiName: string, name: string, traits: string[], cost = 5): RawChampion => ({
    apiName,
    name,
    cost,
    traits,
    squareIcon: null,
    tileIcon: `ASSETS/Characters/${apiName}.tex`,
    icon: null,
    role: null,
    ability: { name: "", desc: "", icon: null, variables: [] },
    stats: {},
  });
  const rawTrait = (apiName: string, name: string, minUnits: number | null): RawTrait => ({
    apiName,
    name,
    desc: "",
    icon: null,
    effects: [{ minUnits, maxUnits: null, style: 1, variables: {} }],
  });
  const set: RawSet = {
    number: 18,
    mutator: "TFTSet18",
    name: "Set18",
    champions: [
      rawChampion("Lux", "Lux", ["Avatar", "Mage"]),
      rawChampion("Lux_Coven", "Lux (Coven)", ["Avatar", "Coven"]),
      rawChampion("MF", "Miss Fortune", ["Gunner"]),
      rawChampion("MF_Clone", "Miss Fortune", ["Gunner", "Clone"]),
      rawChampion("Dummy", "Training Dummy", []),
    ],
    traits: [
      rawTrait("T_Avatar", "Avatar", 1),
      rawTrait("T_Mage", "Mage", 2),
      rawTrait("T_Coven", "Coven", 3),
      rawTrait("T_Gunner", "Gunner", 2),
      rawTrait("T_Clone", "Clone", 1),
      rawTrait("T_Eclipse", "Eclipse", null),
      rawTrait("T_MechanicMage", "Mage", 1),
    ],
    items: [],
    augments: [],
  };
  const planner = {
    TFTSet18: ["Lux", "MF"].map((id, i) => ({
      character_id: id,
      team_planner_code: i + 1,
      squareIconPath: "",
      squareSplashIconPath: "",
    })),
  };

  it("makes named forms champions of their own and maps unnamed clones to their base", () => {
    const data = buildSet(set, new Map(), planner, "latest");
    expect(data.champions.map((champion) => champion.apiName)).toEqual(["Lux", "Lux_Coven", "MF"]);
    const coven = data.champions.find((champion) => champion.apiName === "Lux_Coven")!;
    expect(coven).toMatchObject({ name: "Lux (Coven)", formOf: "Lux", traits: ["T_Avatar", "T_Coven"] });
    expect(coven.plannerCode).toBeUndefined();
    expect(data.championAliases).toEqual({ MF_Clone: "MF" });
  });

  it("puts a 7-cost in the 5-cost shop tier and keeps its listed cost", () => {
    const withSevenCost = { ...set, champions: [...set.champions, rawChampion("Smeech", "Smeech", ["Gunner"], 7)] };
    const plannerEntry = { character_id: "Smeech", team_planner_code: 3, squareIconPath: "", squareSplashIconPath: "" };
    const data = buildSet(withSevenCost, new Map(), { TFTSet18: [...planner.TFTSet18, plannerEntry] }, "latest");
    const smeech = data.champions.find((champion) => champion.apiName === "Smeech")!;
    expect(smeech).toMatchObject({ cost: 5, listedCost: 7 });
    expect(() => championSchema.parse(smeech)).not.toThrow();
    expect(data.champions.find((champion) => champion.apiName === "Lux")!.listedCost).toBeUndefined();
  });

  it("detects forms without team planner data too", () => {
    const data = buildSet(set, new Map(), {}, "latest");
    expect(data.champions.map((champion) => champion.apiName).sort()).toEqual(["Lux", "Lux_Coven", "MF", "MF_Clone"]);
    expect(data.championAliases).toEqual({});
  });

  it("keeps every trait, tags its source, and resolves champion traits by name safely", () => {
    const data = buildSet(set, new Map(), planner, "latest");
    const sources = Object.fromEntries(data.traits.map((trait) => [trait.apiName, trait.source]));
    expect(sources).toEqual({
      T_Avatar: "champion",
      T_Mage: "champion",
      T_Coven: "champion",
      T_Gunner: "champion",
      T_Clone: "champion",
      T_Eclipse: "other",
      T_MechanicMage: "other",
    });
    expect(data.champions.find((champion) => champion.apiName === "Lux")?.traits).toEqual(["T_Avatar", "T_Mage"]);
    expect(data.traits.find((trait) => trait.apiName === "T_Eclipse")?.breakpoints[0]).toMatchObject({ minUnits: 1 });
  });
});

describe("championTraitApiNames", () => {
  it("picks the base trait when variants share its name (Set 17 Stargazer)", () => {
    const trait = (apiName: string): RawTrait => ({ apiName, name: "Stargazer", desc: "", icon: null, effects: [] });
    const traits = [trait("TFT17_Stargazer_Wolf"), trait("TFT17_Stargazer"), trait("TFT17_Stargazer_Serpent")];
    expect([...championTraitApiNames(traits, new Set(["Stargazer"]))]).toEqual(["TFT17_Stargazer"]);
  });
});

describe("championRole", () => {
  it("names roles the way the game does", () => {
    expect(championRole("APCaster")).toBe("Magic Caster");
    expect(championRole("ADCarryCrit")).toBe("Attack Marksman");
    expect(championRole("APCasterHighMana")).toBe("Magic Caster");
    expect(championRole("HFighter")).toBe("Hybrid Fighter");
    expect(championRole("ADReaper")).toBe("Attack Assassin");
    expect(championRole("TutorialADCarry")).toBeUndefined();
    expect(championRole(null)).toBeUndefined();
  });
});

describe("unhashVariables", () => {
  it("renames hashed keys whose names appear in the description", () => {
    const desc = "Gain @BrawlerTeamHealth@ Health and @Percent*100@% more. @Unused@";
    expect(binHash("BrawlerTeamHealth")).toBe("{da2472a7}");
    expect(
      unhashVariables({ "{da2472a7}": 100, [binHash("percent")]: 0.2, "{deadbeef}": 1, Named: 3, Empty: null }, desc),
    ).toEqual({
      BrawlerTeamHealth: 100,
      Percent: 0.2,
      "{deadbeef}": 1,
      Named: 3,
    });
  });
});

describe("weightFormTraits", () => {
  it("doubles a form's added trait when its base trait says so", () => {
    const champions = [
      { apiName: "Lux", traits: ["Avatar"] },
      { apiName: "Lux_Coven", formOf: "Lux", traits: ["Coven", "Avatar"] },
      { apiName: "Mage", traits: ["Coven"] },
    ] as Champion[];
    const traits = [
      { apiName: "Avatar", desc: "An Avatar's chosen Trait is counted twice for Trait bonuses." },
      { apiName: "Coven", desc: "Covens gain power." },
    ] as Trait[];
    const weighted = weightFormTraits(champions, traits);
    expect(weighted.map((champion) => champion.traitCounts)).toEqual([undefined, { Coven: 2 }, undefined]);
  });
});

describe("the newer export format (Set 19 on)", () => {
  const trait = (apiName: string, minUnits: number[]): RawTrait => ({
    apiName,
    name: apiName,
    desc: "Intro<row>Placeholder so validation lets me chuck it in</row>",
    icon: null,
    effects: minUnits.map((count, index) => ({ minUnits: count, maxUnits: 25000, style: index + 1, variables: {} })),
  });
  const build = (number: number, overrides: Partial<RawSet>, items: RawItem[] = []) =>
    buildSet(
      { number, mutator: "", name: "", champions: [], traits: [], items: [], augments: [], ...overrides },
      new Map(items.map((item) => [item.apiName, item])),
      {},
      "latest",
    );
  const ranges = (number: number, ...traits: RawTrait[]) =>
    build(number, { traits }).traits.map(({ breakpoints }) => breakpoints.map((b) => [b.minUnits, b.maxUnits]));

  it("keeps one breakpoint per unit count, and leaves older sets' as they are", () => {
    const heartsteel = trait("DA_Heartsteel19", [5, 7, 7]);
    expect(ranges(19, heartsteel)).toEqual([[[5, 6], [7, 25000]]]); // prettier-ignore
    expect(ranges(18, heartsteel)[0]).toHaveLength(3);
  });

  it("fills in known breakpoints for a placeholder, and drops a trait with nothing else", () => {
    expect(ranges(19, trait("DA_OceanSong19", [0]))).toEqual([[[3, 4], [5, 6], [7, 25000]]]); // prettier-ignore
    expect(ranges(19, trait("DA_MysticInstrument19", [0]))).toEqual([]);
    expect(build(19, { traits: [trait("DA_OceanSong19", [0])] }).traits[0]!.desc).toBe("Intro");
  });

  it("reads augment tiers from their field, and skips what an augment becomes", () => {
    const augments = [
      rawItem({ apiName: "DA_19_PyramidScheme", name: "Pyramid Scheme", icon: "scheme.png", tier: "Prismatic" }),
      rawItem({
        apiName: "DA_19_PyramidScheme_Level2",
        name: "Pyramid Scheme, Level 2",
        icon: "a.png",
        tier: "Silver",
      }),
    ];
    const set = build(19, { augments: augments.map((augment) => augment.apiName) }, augments);
    expect(set.augments.map((augment) => [augment.apiName, augment.tier])).toEqual([["DA_19_PyramidScheme", 3]]);
  });

  it("starts an item's text with the stats it gives, unless the text already does", () => {
    const sword = rawItem({
      apiName: "DA_Component_BFSword",
      name: "B.F. Sword",
      desc: "%i:scaleAD% +10% Attack Damage",
      statLine: "%i:scaleAD%&nbsp;+10%",
    });
    const blade = rawItem({
      apiName: "DA_Deathblade",
      name: "Deathblade",
      composition: [sword.apiName, sword.apiName],
      desc: "Deal more damage.",
      statLine: "%i:scaleAD%&nbsp;+55% ",
    });
    const { items } = build(19, { items: [sword.apiName, blade.apiName] }, [sword, blade]);
    expect(items.map((item) => item.desc)).toEqual([
      "%i:scaleAD% +10% Attack Damage",
      "%i:scaleAD%&nbsp;+55%<br><br>Deal more damage.",
    ]);
  });

  it("tells shop champions with the same name apart by a trait", () => {
    const akali = (apiName: string, traits: string[]) =>
      ({ apiName, name: "Akali", cost: 4, traits, stats: {}, ability: { variables: [] } }) as unknown as RawChampion;
    const champions = [akali("DA_AkaliKDA19", ["K/DA"]), akali("DA_Akali_TrueDamage19", ["True Damage"])];
    expect(build(19, { champions }).champions.map((champion) => champion.name)).toEqual([
      "Akali (K/DA)",
      "Akali (True Damage)",
    ]);
  });
});

describe("keepSharedIds", () => {
  const item = (apiName: string, name: string, kind: Item["kind"]) => ({ apiName, name, kind, desc: apiName }) as Item;

  it("gives shared items the previous set's ids, whichever id match data uses", () => {
    const { items, aliases } = keepSharedIds(
      {
        items: [
          item("DA_BlueBuff", "Blue Buff", "completed"),
          item("DA_RanduinsOmen", "Randuin's Omen", "set"),
          item("DA_Mystic19_Emblem", "Mystic Emblem", "emblem"),
        ],
        aliases: { DA_BlueBuffCopy: "DA_BlueBuff" },
      },
      {
        items: [
          item("TFT_Item_BlueBuff", "Blue Buff", "completed"),
          item("TFT4_Item_OrnnRanduinsSanctum", "Randuin's Omen", "artifact"),
          item("DA_Mystic18_Emblem", "Mystic Emblem", "emblem"),
        ],
        itemAliases: { TFT_Item_SeraphsEmbrace: "TFT_Item_BlueBuff", DA_Gone: "TFT_Item_Gone" },
      },
    );
    expect(items.map(({ apiName, kind }) => [apiName, kind])).toEqual([
      ["TFT_Item_BlueBuff", "completed"],
      ["TFT4_Item_OrnnRanduinsSanctum", "artifact"],
      ["DA_Mystic19_Emblem", "emblem"],
    ]);
    // The new export's text, not the previous set's.
    expect(items[0]!.desc).toBe("DA_BlueBuff");
    expect(aliases).toEqual({
      TFT_Item_SeraphsEmbrace: "TFT_Item_BlueBuff",
      DA_BlueBuffCopy: "TFT_Item_BlueBuff",
      DA_BlueBuff: "TFT_Item_BlueBuff",
      DA_RanduinsOmen: "TFT4_Item_OrnnRanduinsSanctum",
    });
  });
});
