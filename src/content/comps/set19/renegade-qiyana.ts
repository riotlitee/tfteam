import type { Comp } from "../../types";

export default {
  slug: "set19-renegade-qiyana",
  name: "Renegade Qiyana",
  set: 19,
  tier: "S",
  playstyle: "Reroll",
  difficulty: "Medium",
  summary:
    "A 2-cost reroll comp built around three-star Qiyana. Qiyana (Hand Of Justice, Edge of Night and Deathblade) carries. The board runs 4 Renegade, 3 K/DA and 3 True Damage.",
  board: [
    {
      apiName: "DA_Qiyana19",
      hex: 0,
      star: 3,
      carry: true,
      items: ["TFT_Item_UnstableConcoction", "TFT_Item_GuardianAngel", "TFT_Item_Deathblade"],
    },
    {
      apiName: "DA_Gragas19",
      hex: 1,
      star: 3,
      items: ["TFT_Item_GargoyleStoneplate", "TFT_Item_Redemption", "TFT_Item_Crownguard"],
    },
    { apiName: "DA_Ekko19", hex: 6 },
    { apiName: "DA_Kennen19", hex: 13 },
    {
      apiName: "DA_Evelynn19",
      hex: 14,
      star: 3,
      items: ["TFT_Item_JeweledGauntlet", "TFT_Item_RabadonsDeathcap", "TFT_Item_UnstableConcoction"],
    },
    { apiName: "DA_Graves19", hex: 21, items: ["TFT_Item_ThiefsGloves"] },
    { apiName: "DA_Aurora19", hex: 22, items: ["TFT_Item_Morellonomicon"] },
    { apiName: "DA_Leona19", hex: 27 },
  ],
  early: [
    { apiName: "DA_Evelynn19", hex: 1 },
    { apiName: "DA_Qiyana19", hex: 2, carry: true, items: ["TFT_Item_UnstableConcoction", "TFT_Item_GuardianAngel"] },
    { apiName: "DA_Kennen19", hex: 3 },
    { apiName: "DA_Ekko19", hex: 4 },
  ],
  augments: [
    "DA_Renegade19_HighRolling",
    "DA_TradeSector",
    "DA_SoloPlate",
    "DA_19_RenegadeCirclet",
    "DA_19_RenegadeCrown",
    "DA_AllThatShimmers",
    "DA_RadiantRelic",
    "DA_HeroicGrabBag",
  ],
  tips: [
    "On carousels and early slams, look for Hand Of Justice, Sparring Gloves, B.F. Sword and Chain Vest.",
    "At level 9, add K'Sante, Akali (True Damage) and Pyke to the board.",
    "Qiyana can also hold Gold Collector, Silvermere Dawn and K/DA Emblem.",
    "Evelynn can also hold Dawncore, Manazane and Lich Bane.",
    "Favor item, economy and combat augments, in that order.",
  ],
  updatedAt: "2026-12-31",
  source: {
    name: "TFT Academy",
    url: "https://tftacademy.com/tierlist/comps/set-19-samira-qiyana",
  },
} satisfies Comp;
