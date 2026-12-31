import type { Comp } from "../../types";

export default {
  slug: "set19-heartsteel-aphelios",
  name: "Heartsteel Aphelios",
  set: 19,
  tier: "B",
  playstyle: "Fast 8",
  difficulty: "Easy",
  summary:
    "A level 8 comp that rolls for Aphelios. Aphelios (Guinsoo's Rageblade, Infinity Edge and Striker's Flail) carries. The board runs 7 Heartsteel, 2 Bodyguard and 2 Manager.",
  board: [
    { apiName: "DA_Leona19", hex: 4, items: ["TFT_Item_Redemption", "TFT_Item_Crownguard", "TFT_Item_BrambleVest"] },
    {
      apiName: "DA_KSante19",
      hex: 5,
      items: ["TFT_Item_FrozenHeart", "TFT_Item_SpectralGauntlet", "TFT_Item_RedBuff"],
    },
    { apiName: "DA_Sett19", hex: 21 },
    { apiName: "DA_Ezreal19", hex: 22 },
    { apiName: "DA_Kayn19", hex: 23 },
    { apiName: "DA_Alune19", hex: 24 },
    { apiName: "DA_Yone19", hex: 26, items: ["TFT_Item_ThiefsGloves"] },
    {
      apiName: "DA_Aphelios19",
      hex: 27,
      carry: true,
      items: ["TFT_Item_GuinsoosRageblade", "TFT_Item_InfinityEdge", "TFT_Item_PowerGauntlet"],
    },
  ],
  early: [
    { apiName: "DA_Sett19", hex: 2 },
    { apiName: "DA_Elise19", hex: 3 },
    { apiName: "DA_Kayn19", hex: 4, items: ["TFT_Item_InfinityEdge", "TFT_Item_GuinsoosRageblade"] },
    { apiName: "DA_Ezreal19", hex: 24 },
  ],
  augments: [
    "DA_Augment19_Heartsteel_BigSolo",
    "DA_BodyguardTraining",
    "DA_TacticiansKitchen",
    "DA_Royalties",
    "DA_VerticalityII",
    "DA_Slammin",
    "DA_BeltOverflow",
    "DA_18_FOURcing",
  ],
  tips: [
    "On carousels and early slams, look for Guinsoo's Rageblade, Sparring Gloves, Giant's Belt and Chain Vest.",
    "At level 9, add Shyvana to the board.",
    "Leona can also hold Frontman Emblem.",
    "Aphelios can also hold Gold Collector and Slayer Emblem.",
    "Favor item and economy augments, in that order.",
  ],
  updatedAt: "2026-12-31",
  source: {
    name: "TFT Academy",
    url: "https://tftacademy.com/tierlist/comps/set-19-heartsteel",
  },
} satisfies Comp;
