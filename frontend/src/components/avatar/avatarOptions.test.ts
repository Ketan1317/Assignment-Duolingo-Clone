import { describe, expect, it } from "vitest";

import { AvatarConfigSchema } from "@/features/gamification/schemas";
import { areAvatarsEqual, DEFAULT_AVATAR_CONFIG, shadeHex } from "./avatarOptions";

describe("avatarOptions and schema", () => {
  it("validates default and customized avatar configs with Zod", () => {
    const parsed = AvatarConfigSchema.safeParse(DEFAULT_AVATAR_CONFIG);
    expect(parsed.success).toBe(true);

    const invalidColor = AvatarConfigSchema.safeParse({
      ...DEFAULT_AVATAR_CONFIG,
      background_color: "magenta",
    });
    expect(invalidColor.success).toBe(false);
  });

  it("detects avatar equality and shades hex colors within valid bounds", () => {
    expect(areAvatarsEqual(DEFAULT_AVATAR_CONFIG, { ...DEFAULT_AVATAR_CONFIG })).toBe(true);
    expect(
      areAvatarsEqual(DEFAULT_AVATAR_CONFIG, { ...DEFAULT_AVATAR_CONFIG, headwear: "duo_cap" }),
    ).toBe(false);
    expect(shadeHex("#6D3B32", -300)).toBe("#000000");
    expect(shadeHex("#6D3B32", 300)).toBe("#ffffff");
  });
});
