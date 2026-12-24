import type { Comp } from "../../types";

export default {
  slug: "set19-trickshot-kai-sa",
  name: "Trickshot Kai'Sa",
  set: 19,
  tier: "X",
  playstyle: "Reroll",
  difficulty: "Easy",
  summary:
    "A 3-cost reroll comp built around three-star Kai'Sa. Kai'Sa (Guinsoo's Rageblade, Infinity Edge and Last Whisper) carries alongside Evelynn (Hand Of Justice, Jeweled Gauntlet and Nashor's Tooth). The board runs 2 Bodyguard, 2 Juggernaut and 2 Prodigy.",
  board: [
    {
      apiName: "DA_Evelynn19",
      hex: 0,
      star: 3,
      carry: true,
      items: ["TFT_Item_UnstableConcoction", "TFT_Item_JeweledGauntlet", "TFT_Item_Leviathan"],
    },
    {
      apiName: "DA_Gragas19",
      hex: 2,
      star: 3,
      items: ["TFT_Item_FrozenHeart", "TFT_Item_WarmogsArmor", "TFT_Item_GargoyleStoneplate"],
    },
    { apiName: "DA_Ekko19", hex: 3 },
    { apiName: "DA_Lillia19", hex: 4 },
    { apiName: "DA_Leona19", hex: 5 },
    { apiName: "DA_AkaliKDA19", hex: 14, items: ["TFT_Item_GuardianAngel", "TFT_Item_RapidFireCannon"] },
    {
      apiName: "DA_Kaisa19",
      hex: 21,
      star: 3,
      carry: true,
      items: ["TFT_Item_GuinsoosRageblade", "TFT_Item_InfinityEdge", "TFT_Item_LastWhisper"],
    },
    { apiName: "DA_Samira19", hex: 22 },
    { apiName: "DA_Neeko19", hex: 27 },
  ],
  early: [
    { apiName: "DA_Kaisa19", hex: 22, carry: true, items: ["TFT_Item_GuinsoosRageblade", "TFT_Item_LastWhisper"] },
    { apiName: "DA_Nasus19", hex: 23 },
    { apiName: "DA_Lillia19", hex: 24, items: ["TFT_Item_GargoyleStoneplate"] },
    { apiName: "DA_Samira19", hex: 25 },
  ],
  augments: [
    "DA_SpeedyDoubleKill",
    "DA_BuriedTreasuresIII",
    "DA_WandOverflow",
    "DA_AllThatShimmers",
    "DA_HeroicGrabBagPlusPlus",
    "DA_ChampDeliveryPlusPlus",
    "DA_Staffsmith",
    "DA_PortableForge",
  ],
  tips: [
    "On carousels and early slams, look for Guinsoo's Rageblade, Gargoyle Stoneplate, B.F. Sword and Recurve Bow.",
    "At level 9, add Twisted Fate to the board.",
    "Kai'Sa can also hold Gambler's Blade and Titanic Hydra.",
    "Favor item, economy and combat augments, in that order.",
  ],
  updatedAt: "2026-12-24",
  source: {
    name: "TFT Academy",
    url: "https://tftacademy.com/tierlist/comps/set-19-kda-eve-kaisa",
  },
} satisfies Comp;
