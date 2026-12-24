import type { Comp } from "../../types";

export default {
  slug: "set19-arcanist-sona",
  name: "Arcanist Sona",
  set: 19,
  tier: "B",
  playstyle: "Fast 9",
  difficulty: "Hard",
  summary:
    "A level 9 comp that caps its board around Sona. Sona (Blue Buff, Adaptive Helm and Guinsoo's Rageblade) carries alongside Rakan (Morellonomicon, Void Staff and Protector's Vow). The board runs 2 Arcanist, 2 Bodyguard and 2 Choreographer.",
  board: [
    { apiName: "DA_KSante19", hex: 0 },
    { apiName: "DA_Garen19", hex: 1 },
    { apiName: "DA_Galio19", hex: 2 },
    { apiName: "DA_DrMundo19", hex: 3 },
    { apiName: "DA_Smeech19", hex: 4, items: ["TFT_Item_ThiefsGloves"] },
    { apiName: "DA_Swain19", hex: 5 },
    {
      apiName: "DA_Leona19",
      hex: 6,
      items: ["TFT_Item_WarmogsArmor", "TFT_Item_Crownguard", "TFT_Item_NightHarvester"],
    },
    {
      apiName: "DA_Rakan19",
      hex: 15,
      carry: true,
      items: ["TFT_Item_Morellonomicon", "TFT_Item_StatikkShiv", "TFT_Item_FrozenHeart"],
    },
    { apiName: "DA_Mel19", hex: 25 },
    {
      apiName: "DA_Sona19",
      hex: 27,
      carry: true,
      items: ["TFT_Item_BlueBuff", "TFT_Item_AdaptiveHelm", "TFT_Item_GuinsoosRageblade"],
    },
  ],
  early: [
    { apiName: "DA_Renekton19", hex: 22 },
    { apiName: "DA_Zoe19", hex: 23 },
    { apiName: "DA_Kobuko19", hex: 24 },
    { apiName: "DA_Ziggs19", hex: 25, items: ["TFT_Item_GuinsoosRageblade", "TFT_Item_StatikkShiv"] },
  ],
  augments: [
    "DA_MaxBuild",
    "DA_OneBuffTwoBuff",
    "DA_LevelUp",
    "DA_LateGameSpecialist",
    "DA_UpwardMobility",
    "DA_LateGameScaling",
    "DA_19_PyramidScheme",
  ],
  tips: [
    "On carousels and early slams, look for Tear of the Goddess, Needlessly Large Rod, Negatron Cloak and Giant's Belt.",
    "At level 9, add Ahri and Nidalee to the board.",
    "Favor economy, item and combat augments, in that order.",
  ],
  updatedAt: "2026-12-23",
  source: {
    name: "TFT Academy",
    url: "https://tftacademy.com/tierlist/comps/set-19-sona-max-cap",
  },
} satisfies Comp;
