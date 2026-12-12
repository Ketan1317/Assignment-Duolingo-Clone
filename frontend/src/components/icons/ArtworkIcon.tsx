import Image from "next/image";

const ARTWORK_SIZES = {
  "hearts-refill": [37, 36],
  "hearts-unlimited": [36, 36],
  "nav-leaderboard": [46, 46],
  "nav-learn": [32, 32],
  "nav-quests": [32, 32],
  "nav-shop": [46, 46],
  "nav-sounds": [41, 40],
  "profile-invite": [52, 52],
  "profile-search": [52, 52],
  "quest-banner": [172, 184],
  "quest-coming-soon": [64, 64],
  "quest-sidecard": [116, 138],
  "quest-xp": [56, 56],
  "super-mascot": [93, 117],
  "super-family": [960, 447],
  "path-listening": [36, 35],
  "path-star": [31, 29],
  "path-trophy": [42, 34],
  "path-chest": [80, 90],
  "path-character-1": [1080, 1080],
  "path-character-2": [1080, 1080],
  "path-character-3": [1080, 1080],
  "path-character-4": [1080, 1080],
  "path-character-5": [1080, 1080],
  "path-character-6": [1080, 1080],
} as const;

export function ArtworkIcon({
  name,
  className,
}: {
  name: keyof typeof ARTWORK_SIZES;
  className: string;
}) {
  const [width, height] = ARTWORK_SIZES[name];
  return (
    <Image
      src={`/icons/${name}.svg`}
      alt=""
      width={width}
      height={height}
      className={`object-contain ${className}`}
    />
  );
}
