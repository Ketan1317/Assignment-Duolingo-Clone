import type { AvatarConfig } from "@/features/gamification/types";

export const DEFAULT_AVATAR_CONFIG: AvatarConfig = {
  skin_tone: "#6D3B32",
  body: "standard",
  eye_color: "#4B4B4B",
  expression: "smile",
  hair_color: "#4B4B4B",
  hairstyle: "none",
  glasses_color: "#1859B8",
  glasses: "none",
  facial_hair_color: "#4B4B4B",
  facial_hair: "none",
  headwear_color: "#9069CD",
  headwear: "none",
  clothing_color: "#C78CE8",
  background_color: "#E5E5E5",
};

export const SKIN_TONES = [
  "#6D3B32",
  "#7D4838",
  "#87461C",
  "#96543E",
  "#8C5824",
  "#A66E4C",
  "#B6713E",
  "#C67A59",
  "#DE896C",
  "#E59F67",
  "#F4A88B",
  "#FFC3AC",
  "#FCD2CA",
  "#FFD3B0",
  "#FCE4D8",
] as const;

export const EYE_COLORS = [
  "#4B4B4B",
  "#8A3F0C",
  "#8B6B00",
  "#588100",
  "#0B8D8D",
  "#0085D6",
  "#7B8FA6",
  "#965EFF",
  "#C715D6",
  "#F43F98",
  "#ED3535",
  "#F37900",
  "#ECA400",
] as const;

export const HAIR_COLORS = [
  "#4B4B4B",
  "#5B392C",
  "#682C2C",
  "#7C3B1A",
  "#993D3D",
  "#8E706A",
  "#B96C19",
  "#CF5B3F",
  "#E8A64E",
  "#FFE0B8",
  "#DEDBD4",
  "#F2F2F2",
  "#F78DB7",
  "#9B63FF",
  "#387AE6",
  "#279B6F",
] as const;

export const GLASSES_COLORS = [
  "#8A68C8",
  "#104FA8",
  "#4E7F26",
  "#EA7A00",
  "#EE544D",
  "#F298BC",
  "#EBE0D4",
  "#4C4C4C",
] as const;

export const FACIAL_HAIR_COLORS = [
  "#4B4B4B",
  "#5B392C",
  "#682C2C",
  "#6B3333",
  "#8C726B",
  "#A95B19",
  "#E08E2C",
  "#FFD5A6",
  "#DEDBD4",
  "#F2F2F2",
  "#8F60FA",
  "#266EEB",
  "#21905A",
] as const;

export const HEADWEAR_COLORS = [
  "#8A62D0",
  "#0084BD",
  "#58A700",
  "#FFC200",
  "#F59200",
  "#B9123B",
  "#F7A3C0",
  "#EFEFEF",
  "#575757",
] as const;

export const CLOTHING_COLORS = [
  "#9D7AD4",
  "#459ACE",
  "#5D9E31",
  "#EEC03E",
  "#EB9028",
  "#B82E58",
  "#F7A7BF",
  "#F0F0F0",
  "#545454",
] as const;

export const BACKGROUND_COLORS = [
  "#E5E5E5",
  "#B3B3B3",
  "#575757",
  "#EFE1F7",
  "#D3A8F0",
  "#8B62D0",
  "#D2ECF7",
  "#78CAFA",
  "#28559C",
  "#C7EFE0",
  "#54D496",
  "#45986D",
  "#D7F5AF",
  "#A9E86F",
  "#6BB43C",
  "#FCE98B",
  "#FAD46B",
  "#DF9A4A",
  "#F8DFD8",
  "#F69D93",
  "#D65656",
  "#F4D0EB",
  "#ED88C5",
  "#D44D89",
] as const;

export const BODY_OPTIONS: Array<{ id: AvatarConfig["body"]; label: string }> = [
  { id: "slim", label: "Slim" },
  { id: "standard", label: "Classic" },
  { id: "broad", label: "Broad" },
  { id: "tapered", label: "Athletic" },
  { id: "relaxed", label: "Relaxed" },
  { id: "round", label: "Cozy" },
];

export const EXPRESSION_OPTIONS: Array<{ id: AvatarConfig["expression"]; label: string }> = [
  { id: "smile", label: "Smile" },
  { id: "grin", label: "Cheerful" },
  { id: "happy", label: "Beaming" },
  { id: "smirk", label: "Confident" },
  { id: "surprised", label: "Surprised" },
  { id: "calm", label: "Focused" },
];

export const HAIRSTYLE_OPTIONS: Array<{ id: AvatarConfig["hairstyle"]; label: string }> = [
  { id: "none", label: "None" },
  { id: "buzz", label: "Buzz" },
  { id: "curl", label: "Single Curl" },
  { id: "tuft", label: "Wave Tuft" },
  { id: "fade", label: "Short Fade" },
  { id: "bob", label: "Classic Bob" },
  { id: "afro", label: "Full Curly" },
  { id: "parted", label: "Side Part" },
];

export const GLASSES_OPTIONS: Array<{ id: AvatarConfig["glasses"]; label: string }> = [
  { id: "none", label: "None" },
  { id: "thick_square", label: "Thick Square" },
  { id: "round_retro", label: "Round" },
  { id: "half_rim", label: "Half Rim" },
  { id: "sunglasses", label: "Sunglasses" },
  { id: "rectangular", label: "Slim" },
];

export const FACIAL_HAIR_OPTIONS: Array<{ id: AvatarConfig["facial_hair"]; label: string }> = [
  { id: "none", label: "None" },
  { id: "mustache", label: "Mustache" },
  { id: "full_beard", label: "Full Beard" },
  { id: "goatee", label: "Goatee" },
  { id: "stubble", label: "Light Beard" },
  { id: "short_beard", label: "Trimmed Beard" },
];

export const HEADWEAR_OPTIONS: Array<{ id: AvatarConfig["headwear"]; label: string }> = [
  { id: "none", label: "None" },
  { id: "cap", label: "Cap" },
  { id: "duo_cap", label: "Duo Cap" },
  { id: "bandana", label: "Bandana" },
  { id: "headband", label: "Headband" },
  { id: "beanie", label: "Beanie" },
  { id: "turban", label: "Headwrap" },
];

/** Shift a hex color toward black (`amount < 0`) or white (`amount > 0`) for shading. */
export function shadeHex(hex: string, amount: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const num = Number.parseInt(clean, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((num >> 16) & 255) + amount);
  const g = clamp(((num >> 8) & 255) + amount);
  const b = clamp((num & 255) + amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function areAvatarsEqual(
  a: AvatarConfig | null | undefined,
  b: AvatarConfig | null | undefined,
): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return (
    a.skin_tone === b.skin_tone &&
    a.body === b.body &&
    a.eye_color === b.eye_color &&
    a.expression === b.expression &&
    a.hair_color === b.hair_color &&
    a.hairstyle === b.hairstyle &&
    a.glasses_color === b.glasses_color &&
    a.glasses === b.glasses &&
    a.facial_hair_color === b.facial_hair_color &&
    a.facial_hair === b.facial_hair &&
    a.headwear_color === b.headwear_color &&
    a.headwear === b.headwear &&
    a.clothing_color === b.clothing_color &&
    a.background_color === b.background_color
  );
}
