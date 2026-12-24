import type { Comp } from "../../types";

export default {
  slug: "set19-encore-yuumi",
  name: "Encore Yuumi",
  set: 19,
  tier: "C",
  playstyle: "Fast 8",
  difficulty: "Medium",
  summary:
    "A level 8 comp that rolls for Yuumi. Yuumi (Archangel's Staff, Blue Buff and Hextech Gunblade) carries alongside Taliyah (Spear of Shojin, Jeweled Gauntlet and Striker's Flail). The board runs 6 Juggernaut, 3 Beach Pop and 2 Encore.",
  board: [
    { apiName: "DA_Yorick19", hex: 3 },
    {
      apiName: "DA_Zac19",
      hex: 4,
      items: ["TFT_Item_GargoyleStoneplate", "TFT_Item_IonicSpark", "TFT_Item_Redemption"],
    },
    { apiName: "DA_Braum19", hex: 9 },
    { apiName: "DA_Annie19", hex: 11 },
    { apiName: "DA_Taric19", hex: 17 },
    {
      apiName: "DA_Taliyah19",
      hex: 18,
      carry: true,
      items: ["TFT_Item_SpearOfShojin", "TFT_Item_JeweledGauntlet", "TFT_Item_PowerGauntlet"],
    },
    { apiName: "DA_Ekko19", hex: 21 },
    {
      apiName: "DA_Yuumi19",
      hex: 27,
      carry: true,
      items: ["TFT_Item_ArchangelsStaff", "TFT_Item_BlueBuff", "TFT_Item_HextechGunblade"],
    },
  ],
  early: [
    { apiName: "DA_Renekton19", hex: 22 },
    { apiName: "DA_Zoe19", hex: 23, items: ["TFT_Item_BlueBuff", "TFT_Item_ArchangelsStaff"] },
    { apiName: "DA_Taric19", hex: 24 },
    { apiName: "DA_Annie19", hex: 25 },
  ],
  augments: [
    "DA_BoxingLessons",
    "DA_GildedSteel",
    "DA_BodyguardTraining",
    "DA_SeraphimsStaff",
    "DA_Staffsmith",
    "DA_Ascension",
    "DA_HoldTheLine",
    "DA_CyberneticUplink_Gold",
  ],
  tips: [
    "On carousels and early slams, look for Blue Buff, Needlessly Large Rod, Tear of the Goddess and Recurve Bow.",
    "At level 9, add Mel and Vi to the board.",
    "Yuumi can also hold Blighting Jewel and Lich Bane.",
    "Favor economy, item and combat augments, in that order.",
  ],
  updatedAt: "2026-12-23",
  source: {
    name: "TFT Academy",
    url: "https://tftacademy.com/tierlist/comps/set-19-ap-juggs-yuumi",
  },
} satisfies Comp;
