import type { Comp } from "../../types";

export default {
  slug: "set19-slayer-yasuo",
  name: "Slayer Yasuo",
  set: 19,
  tier: "C",
  playstyle: "Fast 8",
  difficulty: "Hard",
  summary:
    "A level 8 comp that rolls for Yasuo. Yasuo (Infinity Edge, Hand Of Justice and Sterak's Gage) carries. The board runs 4 Slayer, 3 Heartsteel and 2 Bodyguard.",
  board: [
    {
      apiName: "DA_Garen19",
      hex: 4,
      items: ["TFT_Item_SteraksGage", "TFT_Item_Crownguard", "TFT_Item_GargoyleStoneplate"],
    },
    { apiName: "DA_KSante19", hex: 10 },
    { apiName: "DA_Leona19", hex: 21 },
    { apiName: "DA_Kayn19", hex: 22 },
    { apiName: "DA_Viego19", hex: 24 },
    {
      apiName: "DA_Yone19",
      hex: 26,
      items: ["TFT_Item_Bloodthirster", "TFT_Item_TitansResolve", "TFT_Item_LastWhisper"],
    },
    {
      apiName: "DA_Yasuo19",
      hex: 27,
      carry: true,
      items: ["TFT_Item_InfinityEdge", "TFT_Item_UnstableConcoction", "TFT_Item_SteraksGage"],
    },
  ],
  early: [
    { apiName: "DA_Kayn19", hex: 1, items: ["TFT_Item_SteraksGage", "TFT_Item_InfinityEdge"] },
    { apiName: "DA_Katarina19", hex: 2 },
    { apiName: "DA_Elise19", hex: 3 },
    { apiName: "DA_Sett19", hex: 4 },
  ],
  augments: [
    "DA_Swordsmith",
    "DA_SwordOverflow",
    "DA_CyberneticImplants_Gold",
    "DA_CelestialBlessingII",
    "DA_CelestialBlessingI",
    "DA_SubmitToThePit",
    "DA_JeweledLotus_I",
    "DA_Ascension",
  ],
  tips: [
    "On carousels and early slams, look for Infinity Edge, Sterak's Gage, B.F. Sword and Sparring Gloves.",
    "At level 9, add Ahri and Nidalee to the board.",
    "Yasuo can also hold Mittens and Gold Collector.",
    "Yone can also hold Rapid Firecannon and Fishbones.",
    "Favor item, combat and economy augments, in that order.",
  ],
  updatedAt: "2026-12-31",
  source: {
    name: "TFT Academy",
    url: "https://tftacademy.com/tierlist/comps/set-19-slash-bros",
  },
} satisfies Comp;
