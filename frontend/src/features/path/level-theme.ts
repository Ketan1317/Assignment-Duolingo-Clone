const LEVEL_COLORS = ["green", "purple", "teal", "blue", "red"];

export function getLevelTheme(level: number) {
  const color = LEVEL_COLORS[level - 1] ?? LEVEL_COLORS[0];
  const themeColor = `rgb(var(--color-level-${color}))`;

  return {
    themeColor,
    shadowColor: `color-mix(in srgb, ${themeColor}, black 22%)`,
  };
}
