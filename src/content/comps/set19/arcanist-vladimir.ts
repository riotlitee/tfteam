import type { Comp } from "../../types";

export default {
  slug: "set19-arcanist-vladimir",
  name: "Arcanist Vladimir",
  set: 19,
  tier: "B",
  playstyle: "Fast 9",
  difficulty: "Hard",
  summary:
    "A level 9 comp that caps its board around Vladimir. Vladimir (Jeweled Gauntlet and 2× Spear of Shojin) carries. The board runs 2 EDM, 2 Arcanist and 2 Bodyguard.",
  board: [
    {
      apiName: "DA_Thresh19",
      hex: 4,
      items: ["TFT_Item_GargoyleStoneplate", "TFT_Item_Redemption", "TFT_Item_Crownguard"],
    },
    { apiName: "DA_Nunu19", hex: 17 },
    { apiName: "DA_Vi19", hex: 19, items: ["TFT_Item_ThiefsGloves"] },
    { apiName: "DA_Smeech19", hex: 20 },
    { apiName: "DA_Mel19", hex: 21 },
    { apiName: "DA_Jax19", hex: 22 },
    { apiName: "DA_KSante19", hex: 23 },
    {
      apiName: "DA_Vladimir19",
      hex: 26,
      carry: true,
      items: ["TFT_Item_JeweledGauntlet", "TFT_Item_SpearOfShojin", "TFT_Item_SpearOfShojin"],
    },
    { apiName: "DA_Bard19", hex: 27, items: ["TFT_Item_Morellonomicon", "TFT_Item_StatikkShiv"] },
  ],
  early: [
    { apiName: "DA_Nasus19", hex: 2 },
    { apiName: "DA_Kobuko19", hex: 3 },
    { apiName: "DA_Jax19", hex: 4, items: ["TFT_Item_SpearOfShojin", "TFT_Item_JeweledGauntlet"] },
    { apiName: "DA_Ziggs19", hex: 24 },
  ],
  augments: [
    "DA_LateGameScaling",
    "DA_DuoQueue",
    "DA_LevelUp",
    "DA_BuriedTreasuresIII",
    "DA_LateGameSpecialist",
    "DA_InvestedPlusPlus",
    "DA_UpwardMobility",
    "DA_Staffsmith",
  ],
  tips: [
    "On carousels and early slams, look for Jeweled Gauntlet, Spear of Shojin, Tear of the Goddess and Giant's Belt.",
    "At level 9, add Galio and Swain to the board.",
    "Vladimir can also hold Dawncore and Eternal Pact.",
    "Favor economy, item and combat augments, in that order.",
  ],
  updatedAt: "2026-12-31",
  source: {
    name: "TFT Academy",
    url: "https://tftacademy.com/tierlist/comps/set-19-vlad-romance",
  },
} satisfies Comp;
