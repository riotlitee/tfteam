import type { Comp } from "../../types";

export default {
  slug: "set19-bodyguard-jax",
  name: "Bodyguard Jax",
  set: 19,
  tier: "A",
  playstyle: "Reroll",
  difficulty: "Easy",
  summary:
    "A 2-cost reroll comp built around three-star Jax. Jax (Titan's Resolve, Bloodthirster and Spear of Shojin) carries. The board runs 6 Bodyguard, 2 EDM and 1 Heartsteel.",
  board: [
    {
      apiName: "DA_Nasus19",
      hex: 1,
      star: 3,
      items: ["TFT_Item_WarmogsArmor", "TFT_Item_Redemption", "TFT_Item_Crownguard"],
    },
    { apiName: "DA_KSante19", hex: 3 },
    { apiName: "DA_Vi19", hex: 4, items: ["TFT_Item_ThiefsGloves"] },
    { apiName: "DA_Lillia19", hex: 5, star: 3 },
    { apiName: "DA_Kennen19", hex: 6, star: 3 },
    {
      apiName: "DA_Jax19",
      hex: 7,
      star: 3,
      carry: true,
      items: ["TFT_Item_TitansResolve", "TFT_Item_Bloodthirster", "TFT_Item_SpearOfShojin"],
    },
    { apiName: "DA_Leona19", hex: 15 },
    {
      apiName: "DA_Seraphine19_Indie",
      hex: 21,
      star: 3,
      items: ["TFT_Item_Morellonomicon", "TFT_Item_StatikkShiv", "TFT_Item_SpearOfShojin"],
    },
  ],
  early: [
    { apiName: "DA_Annie19", hex: 2 },
    { apiName: "DA_Kennen19", hex: 3 },
    {
      apiName: "DA_Jax19",
      hex: 4,
      carry: true,
      items: ["TFT_Item_SpearOfShojin", "TFT_Item_TitansResolve", "TFT_Item_Bloodthirster"],
    },
    { apiName: "DA_Yunara19", hex: 24 },
  ],
  augments: [
    "DA_PortableForge",
    "DA_LivingForge",
    "DA_ForgedInStrength",
    "DA_HeroicGrabBag",
    "DA_SubmitToThePit",
    "DA_BoxingLessons",
    "DA_ThreeFourTime",
    "DA_CookingPot",
  ],
  tips: [
    "On carousels and early slams, look for Spear of Shojin, Titan's Resolve, Bloodthirster and Giant's Belt.",
    "At level 9, add Tibbers and Zeri to the board.",
    "Jax can also hold Dawncore and Lich Bane.",
    "Favor item, economy and combat augments, in that order.",
  ],
  updatedAt: "2026-12-31",
  source: {
    name: "TFT Academy",
    url: "https://tftacademy.com/tierlist/comps/set-19-jaxdd",
  },
} satisfies Comp;
