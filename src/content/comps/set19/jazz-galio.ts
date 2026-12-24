import type { Comp } from "../../types";

export default {
  slug: "set19-jazz-galio",
  name: "Jazz Galio",
  set: 19,
  tier: "X",
  playstyle: "Reroll",
  difficulty: "Medium",
  summary:
    "A 3-cost reroll comp built around three-star Galio. Galio (Gargoyle Stoneplate, Spirit Visage and Warmog's Armor) carries alongside Lucian (Spear of Shojin, Last Whisper and Infinity Edge). The board runs 3 Jazz, 2 Arcanist and 2 Encore.",
  board: [
    {
      apiName: "DA_Galio19",
      hex: 3,
      star: 3,
      carry: true,
      items: ["TFT_Item_GargoyleStoneplate", "TFT_Item_Redemption", "TFT_Item_WarmogsArmor"],
    },
    { apiName: "DA_Swain19", hex: 9 },
    {
      apiName: "DA_Lucian19",
      hex: 21,
      star: 3,
      carry: true,
      items: ["TFT_Item_SpearOfShojin", "TFT_Item_LastWhisper", "TFT_Item_InfinityEdge"],
    },
    {
      apiName: "DA_Bard19",
      hex: 22,
      star: 3,
      carry: true,
      items: ["TFT_Item_JeweledGauntlet", "TFT_Item_SpearOfShojin", "TFT_Item_Morellonomicon"],
    },
    { apiName: "DA_Ezreal19", hex: 23 },
    { apiName: "DA_Tristana19", hex: 24 },
    { apiName: "DA_Ziggs19", hex: 25 },
  ],
  early: [
    { apiName: "DA_Galio19", hex: 22, carry: true },
    { apiName: "DA_Kobuko19", hex: 23, items: ["TFT_Item_GargoyleStoneplate"] },
    { apiName: "DA_Ziggs19", hex: 24 },
    { apiName: "DA_Lucian19", hex: 25, carry: true, items: ["TFT_Item_SpearOfShojin"] },
  ],
  augments: [
    "DA_Jazz19_DigOnThis",
    "DA_HeroicGrabBagPlusPlus",
    "DA_19_JazzCirclet",
    "DA_Swordsmith",
    "DA_Staffsmith",
    "DA_SmallGrabBag",
    "DA_RadiantRelic",
    "DA_CommerceCore",
  ],
  tips: [
    "On carousels and early slams, look for Spear of Shojin, Gargoyle Stoneplate, B.F. Sword and Needlessly Large Rod.",
    "At level 9, add Miss Fortune to the board.",
    "Lucian can also hold Gold Collector.",
    "Favor combat, economy and item augments, in that order.",
  ],
  updatedAt: "2026-12-23",
  source: {
    name: "TFT Academy",
    url: "https://tftacademy.com/tierlist/comps/set-19-dig-on-this-jazz",
  },
} satisfies Comp;
