export const defaultColors = {
  hair: "#865438",
  eyes: "#33956c",
  dress: "#258d88",
  accent: "#ef7662",
};
export type Colors = typeof defaultColors;
export const blueColors: Colors = {
  hair: "#3e5a9b",
  eyes: "#4997e1",
  dress: "#3e5a9b",
  accent: "#fffafa",
};
export type Body = "classic" | "petite";
export type Outfit = {
  id: string;
  name: string;
  style: "sailor" | "apron" | "knit";
  primary: string;
  secondary: string;
  pattern: "plain" | "wave" | "star" | "check";
  pixels?: string;
  builtin?: boolean;
};
export const maxOutfits = 24;
export const readyMade: Outfit[] = [
  {
    id: "tide",
    name: "潮声水手裙",
    style: "sailor",
    primary: "#345888",
    secondary: "#f9e9ce",
    pattern: "wave",
    builtin: true,
  },
  {
    id: "berry",
    name: "莓果围裙",
    style: "apron",
    primary: "#a65165",
    secondary: "#ffdcac",
    pattern: "check",
    builtin: true,
  },
  {
    id: "pine",
    name: "松林针织衫",
    style: "knit",
    primary: "#32716c",
    secondary: "#f8d381",
    pattern: "star",
    builtin: true,
  },
];
export type Skin = {
  model?: "blue";
  body?: Body;
  outfit?: Outfit;
  id: string;
  name: string;
  kind: "traveler" | "strawHat" | "pixels";
  colors?: Colors;
  rgba?: string;
  builtin?: boolean;
};
export const builtins: Skin[] = [
  {
    id: "traveler",
    name: "旅人 · 原版",
    kind: "traveler",
    colors: defaultColors,
    builtin: true,
  },
  {
    id: "blue",
    name: "经典蓝发",
    kind: "traveler",
    model: "blue",
    colors: blueColors,
    builtin: true,
  },
  {
    id: "lagoon",
    name: "浅湾薄荷",
    kind: "traveler",
    colors: {
      hair: "#357874",
      eyes: "#5fcaba",
      dress: "#37607e",
      accent: "#fff0c3",
    },
    builtin: true,
  },
  {
    id: "peach",
    name: "桃花汽水",
    kind: "traveler",
    colors: {
      hair: "#bc727f",
      eyes: "#ab5475",
      dress: "#815a82",
      accent: "#ffe3bb",
    },
    builtin: true,
  },
  {
    id: "moon",
    name: "月下紫藤",
    kind: "traveler",
    colors: {
      hair: "#7865a5",
      eyes: "#de985d",
      dress: "#444681",
      accent: "#d7edff",
    },
    builtin: true,
  },
  { id: "strawHat", name: "草帽旅人", kind: "strawHat", builtin: true },
];
export const maxCustom = 12;
