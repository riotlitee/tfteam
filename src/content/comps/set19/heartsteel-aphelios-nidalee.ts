import type { Comp } from "../../types";

export default {
  slug: "set19-heartsteel-aphelios-nidalee",
  name: "Heartsteel Aphelios & Nidalee",
  set: 19,
  tier: "B",
  playstyle: "Fast 9",
  difficulty: "Hard",
  summary:
    "A level 9 comp that caps its board around Aphelios. Aphelios (Guinsoo's Rageblade, Infinity Edge and Striker's Flail) carries alongside Nidalee (Jeweled Gauntlet, Hand Of Justice and Nashor's Tooth). The board runs 3 Heartsteel, 3 Manager and 2 Bodyguard.",
  board: [
    { apiName: "DA_Leona19", hex: 1 },
    { apiName: "DA_Rell19", hex: 2 },
    { apiName: "DA_DrMundo19", hex: 3, items: ["TFT_Item_ThiefsGloves"] },
    { apiName: "DA_KSante19", hex: 4 },
    { apiName: "DA_Garen19", hex: 5, items: ["TFT_Item_FrozenHeart", "TFT_Item_Crownguard", "TFT_Item_Redemption"] },
    { apiName: "DA_Alune19", hex: 21 },
    {
      apiName: "DA_Nidalee19",
      hex: 25,
      carry: true,
      items: ["TFT_Item_JeweledGauntlet", "TFT_Item_UnstableConcoction", "TFT_Item_Leviathan"],
    },
    { apiName: "DA_TwistedFate19", hex: 26, items: ["TFT_Item_LastWhisper"] },
    {
      apiName: "DA_Aphelios19",
      hex: 27,
      carry: true,
      items: ["TFT_Item_GuinsoosRageblade", "TFT_Item_InfinityEdge", "TFT_Item_PowerGauntlet"],
    },
  ],
  early: [
    { apiName: "DA_Ezreal19", hex: 22 },
    { apiName: "DA_Sett19", hex: 23 },
    { apiName: "DA_Elise19", hex: 24 },
    { apiName: "DA_Kayn19", hex: 25, items: ["TFT_Item_InfinityEdge", "TFT_Item_GuinsoosRageblade"] },
  ],
  augments: [
    "DA_AdvancedLoanPlus",
    "DA_AdvancedLoan",
    "DA_Slammin",
    "DA_CheatCodeGold",
    "DA_CheatCodePrismatic",
    "DA_CheatCode",
    "DA_LevelUp",
    "DA_19_PyramidScheme",
  ],
  tips: [
    "On carousels and early slams, look for Guinsoo's Rageblade, B.F. Sword, Sparring Gloves and Chain Vest.",
    "At level 9, add Rakan to the board.",
    "Leona can also hold Frontman Emblem.",
    "Aphelios can also hold Gold Collector.",
    "Favor item and economy augments, in that order.",
  ],
  updatedAt: "2026-12-23",
  source: {
    name: "TFT Academy",
    url: "https://tftacademy.com/tierlist/comps/set-19-max-cap-aphelios",
  },
} satisfies Comp;
