import type { Comp } from "../../types";

export default {
  slug: "set19-choreographer-lulu",
  name: "Choreographer Lulu",
  set: 19,
  tier: "B",
  playstyle: "Reroll",
  difficulty: "Medium",
  summary:
    "A 2-cost reroll comp built around three-star Lulu. Lulu (Spear of Shojin, Archangel's Staff and Blue Buff) carries. The board runs 3 Beach Pop, 2 Arcanist and 2 Choreographer.",
  board: [
    {
      apiName: "DA_Annie19",
      hex: 3,
      star: 3,
      items: ["TFT_Item_GargoyleStoneplate", "TFT_Item_Crownguard", "TFT_Item_TitansResolve"],
    },
    { apiName: "DA_Taric19", hex: 8 },
    { apiName: "DA_Syndra19", hex: 14 },
    {
      apiName: "DA_Ashe19",
      hex: 21,
      star: 3,
      items: ["TFT_Item_Deathblade", "TFT_Item_LastWhisper", "TFT_Item_InfinityEdge"],
    },
    {
      apiName: "DA_Lulu19",
      hex: 22,
      star: 3,
      carry: true,
      items: ["TFT_Item_SpearOfShojin", "TFT_Item_ArchangelsStaff", "TFT_Item_BlueBuff"],
    },
    { apiName: "DA_Ziggs19", hex: 27 },
  ],
  early: [
    { apiName: "DA_Annie19", hex: 3, items: ["TFT_Item_GargoyleStoneplate", "TFT_Item_Crownguard"] },
    { apiName: "DA_Ashe19", hex: 23 },
    { apiName: "DA_Ziggs19", hex: 24 },
    { apiName: "DA_Lulu19", hex: 25, carry: true, items: ["TFT_Item_SpearOfShojin"] },
  ],
  augments: [
    "DA_Swiftstriker19_DeathByAThousandCuts",
    "DA_TradeSector",
    "DA_CyberneticUplink_Gold",
    "DA_AllThatShimmers",
    "DA_PrismaticTicket",
    "DA_SoloPlate",
    "DA_CarveAPath",
    "DA_FlowingTears",
  ],
  tips: [
    "On carousels and early slams, look for Gargoyle Stoneplate, Spear of Shojin, Chain Vest and Tear of the Goddess.",
    "At level 9, add Braum to the board.",
    "Ashe can also hold Choreographer Emblem and Titanic Hydra.",
    "Lulu can also hold Dawncore and Eternal Pact.",
    "Favor item, economy and combat augments, in that order.",
  ],
  updatedAt: "2026-12-31",
  source: {
    name: "TFT Academy",
    url: "https://tftacademy.com/tierlist/comps/set-19-ashe-lulu",
  },
} satisfies Comp;
