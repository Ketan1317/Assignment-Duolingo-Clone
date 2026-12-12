"use client";

import React from "react";

export function DuoMascot({
  mood = "happy",
  size = 96,
  className = "",
}: {
  mood?: "happy" | "thinking" | "sad" | "celebrate";
  size?: number;
  className?: string;
}) {
  const isSad = mood === "sad";
  const isCelebrate = mood === "celebrate";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Owl mascot"
    >
      <ellipse cx="60" cy="109" rx="34" ry="7" fill="rgba(0,0,0,0.14)" />
      <rect x="24" y="26" width="72" height="76" rx="36" fill={isSad ? "#6E9E2A" : "#58CC02"} />
      <path d="M26 42 L20 20 L42 30 Z" fill={isSad ? "#6E9E2A" : "#58CC02"} />
      <path d="M94 42 L100 20 L78 30 Z" fill={isSad ? "#6E9E2A" : "#58CC02"} />
      <ellipse cx="60" cy="79" rx="22" ry="17" fill="#89E219" />
      <rect
        x={isCelebrate ? "10" : "14"}
        y={isCelebrate ? "42" : "56"}
        width="16"
        height="30"
        rx="8"
        transform={isCelebrate ? "rotate(-28 18 57)" : undefined}
        fill="#46A302"
      />
      <rect
        x={isCelebrate ? "94" : "90"}
        y={isCelebrate ? "42" : "56"}
        width="16"
        height="30"
        rx="8"
        transform={isCelebrate ? "rotate(28 102 57)" : undefined}
        fill="#46A302"
      />
      <circle cx="44" cy="49" r="16" fill="#89E219" />
      <circle cx="76" cy="49" r="16" fill="#89E219" />
      <circle cx="44" cy="49" r="12" fill="#FFFFFF" />
      <circle cx="76" cy="49" r="12" fill="#FFFFFF" />
      <circle
        cx={mood === "thinking" ? "47" : "45"}
        cy={isSad ? "51" : "49"}
        r="6"
        fill="#3C3C3C"
      />
      <circle
        cx={mood === "thinking" ? "79" : "75"}
        cy={isSad ? "51" : "49"}
        r="6"
        fill="#3C3C3C"
      />
      <circle cx="47" cy="46" r="2.2" fill="#FFFFFF" />
      <circle cx="77" cy="46" r="2.2" fill="#FFFFFF" />
      {isCelebrate && (
        <>
          <circle cx="29" cy="60" r="3.5" fill="#FF8F8F" opacity="0.85" />
          <circle cx="91" cy="60" r="3.5" fill="#FF8F8F" opacity="0.85" />
        </>
      )}
      {isSad && (
        <>
          <path d="M32 39 L52 44" stroke="#46A302" strokeWidth="4" strokeLinecap="round" />
          <path d="M88 39 L68 44" stroke="#46A302" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      <path d="M52 57 Q60 53 68 57 L62 67 Q60 70 58 67 Z" fill="#FF9600" />
      {isCelebrate && (
        <path d="M54 62 Q60 67 66 62" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
      )}
      <rect x="40" y="99" width="14" height="8" rx="4" fill="#FF9600" />
      <rect x="66" y="99" width="14" height="8" rx="4" fill="#FF9600" />
    </svg>
  );
}

export function MascotWithConfetti({
  size = 112,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 144 136"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Celebrating owl mascot with confetti"
    >
      {/* Colorful Duolingo confetti bursts */}
      <rect
        x="14"
        y="24"
        width="11"
        height="5"
        rx="2.5"
        transform="rotate(-32 14 24)"
        fill="#FFC700"
      />
      <rect
        x="115"
        y="20"
        width="12"
        height="5"
        rx="2.5"
        transform="rotate(28 115 20)"
        fill="#1CB0F6"
      />
      <circle cx="28" cy="14" r="4" fill="#FF4B4B" />
      <circle cx="122" cy="52" r="4" fill="#CE82FF" />
      <circle cx="16" cy="64" r="3.5" fill="#1CB0F6" />
      <rect
        x="118"
        y="80"
        width="10"
        height="5"
        rx="2.5"
        transform="rotate(-24 118 80)"
        fill="#58CC02"
      />
      <path
        d="M98 11L100.5 16.5L106 17.3L102 21.2L103 26.8L98 24.1L93 26.8L94 21.2L90 17.3L95.5 16.5Z"
        fill="#FFC700"
      />
      <path
        d="M26 92L28 96L32 96.6L29 99.5L29.8 103.5L26 101.6L22.2 103.5L23 99.5L20 96.6L24 96Z"
        fill="#FF9600"
      />
      <path
        d="M126 35C130 33 134 36 132 40"
        stroke="#FF4B4B"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M12 42C16 40 20 43 18 47" stroke="#CE82FF" strokeWidth="3" strokeLinecap="round" />

      {/* Ground shadow */}
      <ellipse cx="72" cy="122" rx="34" ry="7" fill="rgba(0,0,0,0.13)" />

      {/* Raised cheering wings */}
      <rect
        x="20"
        y="54"
        width="17"
        height="32"
        rx="8.5"
        transform="rotate(-30 28 70)"
        fill="#46A302"
      />
      <rect
        x="107"
        y="54"
        width="17"
        height="32"
        rx="8.5"
        transform="rotate(30 115 70)"
        fill="#46A302"
      />

      {/* Owl body + tufts */}
      <rect x="34" y="34" width="76" height="80" rx="38" fill="#58CC02" />
      <path d="M36 52L29 28L53 38Z" fill="#58CC02" />
      <path d="M108 52L115 28L91 38Z" fill="#58CC02" />
      <ellipse cx="72" cy="89" rx="23" ry="18" fill="#89E219" />

      {/* Expressive eyes + rosy cheeks */}
      <circle cx="55" cy="59" r="16.5" fill="#89E219" />
      <circle cx="89" cy="59" r="16.5" fill="#89E219" />
      <circle cx="55" cy="59" r="12" fill="#FFFFFF" />
      <circle cx="89" cy="59" r="12" fill="#FFFFFF" />
      <circle cx="56" cy="59" r="6" fill="#2B2B2B" />
      <circle cx="88" cy="59" r="6" fill="#2B2B2B" />
      <circle cx="58" cy="56" r="2.3" fill="#FFFFFF" />
      <circle cx="90" cy="56" r="2.3" fill="#FFFFFF" />
      <circle cx="40" cy="70" r="3.6" fill="#FF8F8F" opacity="0.85" />
      <circle cx="104" cy="70" r="3.6" fill="#FF8F8F" opacity="0.85" />

      {/* Beak + joyful smile */}
      <path d="M64 67Q72 63 80 67L74 77Q72 80 70 77Z" fill="#FF9600" />
      <path d="M66 72Q72 77 78 72" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />

      {/* Feet */}
      <rect x="51" y="110" width="15" height="8.5" rx="4.25" fill="#FF9600" />
      <rect x="78" y="110" width="15" height="8.5" rx="4.25" fill="#FF9600" />
    </svg>
  );
}

export function DuolingoWordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center select-none text-[27px] min-[1280px]:text-[29px] leading-none font-bold tracking-[-0.03em] text-[#58CC02] ${className}`}
      style={{ fontFamily: "var(--font-display)" }}
    >
      duolingo
    </span>
  );
}

export function SuperDuoMascot({
  size = 82,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 124 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient
          id="superBirdBodyGrad"
          cx="32%"
          cy="28%"
          r="78%"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0%" stopColor="#26FF55" />
          <stop offset="48%" stopColor="#268AFF" />
          <stop offset="100%" stopColor="#FC55FF" />
        </radialGradient>
        <radialGradient
          id="superBirdWingLeft"
          cx="25%"
          cy="25%"
          r="85%"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0%" stopColor="#26FF55" />
          <stop offset="70%" stopColor="#268AFF" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </radialGradient>
        <radialGradient
          id="superBirdWingRight"
          cx="75%"
          cy="25%"
          r="85%"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0%" stopColor="#268AFF" />
          <stop offset="65%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#FC55FF" />
        </radialGradient>
      </defs>

      {/* Motion sparkles & trailing kick accents */}
      <circle cx="96" cy="96" r="5" fill="#E619DF" />
      <circle cx="109" cy="79" r="3.5" fill="#268AFF" />
      <circle cx="15" cy="84" r="3" fill="#26FF55" />

      <g transform="rotate(-11 62 60)">
        <path d="M44 92C42 98 44 104 49 104C54 104 56 98 54 92Z" fill="#E619DF" />
        <path d="M68 92C66 98 69 104 74 104C79 104 81 98 78 92Z" fill="#E619DF" />

        {/* Dynamic aerodynamic wings */}
        <path d="M28 52C12 40 6 52 10 66C14 78 26 80 34 70Z" fill="url(#superBirdWingLeft)" />
        <path d="M96 48C112 36 119 48 114 62C110 74 98 76 90 66Z" fill="url(#superBirdWingRight)" />

        {/* Rounded bird body + feather tufts */}
        <path
          d="M32 36L26 15L47 26C52 24 72 24 77 26L98 15L92 36C96 44 98 56 96 68C93 86 78 96 62 96C46 96 31 86 28 68C26 56 28 44 32 36Z"
          fill="url(#superBirdBodyGrad)"
        />

        {/* Iridescent cyan brow visor */}
        <path
          d="M34 45C34 37 42 33 51 35C56 36 60 39 62 42C64 39 68 36 73 35C82 33 90 37 90 45C90 54 82 59 73 59C67 59 64 56 62 54C60 56 57 59 51 59C42 59 34 54 34 45Z"
          fill="#C7FFFE"
          fillOpacity="0.92"
        />

        {/* Cobalt irises + glints */}
        <circle cx="48" cy="46" r="8.5" fill="#1F66FB" />
        <circle cx="76" cy="46" r="8.5" fill="#1F66FB" />
        <circle cx="48" cy="46" r="4.5" fill="#0F172A" />
        <circle cx="76" cy="46" r="4.5" fill="#0F172A" />
        <circle cx="50.5" cy="43.5" r="2.2" fill="#FFFFFF" />
        <circle cx="78.5" cy="43.5" r="2.2" fill="#FFFFFF" />

        {/* Gold-amber beak */}
        <path d="M55 56Q62 52 69 56L63.5 65.5Q62 68 60.5 65.5Z" fill="#FFC700" />
        <path d="M58 58Q62 60 66 58L62 65.5Z" fill="#FF9600" />
      </g>
    </svg>
  );
}

export function CompanionCharacter({
  variant = "oscar",
  size = 88,
  className = "",
}: {
  variant?: "oscar" | "zari" | "lily";
  size?: number;
  className?: string;
}) {
  if (variant === "lily") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 128 124"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        {/* Confetti sparkles around Lily */}
        <circle cx="20" cy="30" r="3.2" fill="#CE82FF" />
        <rect
          x="102"
          y="24"
          width="9"
          height="4.5"
          rx="2.2"
          transform="rotate(25 102 24)"
          fill="#FFC700"
        />
        <circle cx="108" cy="58" r="3" fill="#1CB0F6" />

        <ellipse cx="64" cy="112" rx="28" ry="6" fill="rgba(0,0,0,0.13)" />
        {/* Lavender sweater & dark hoodie */}
        <rect x="38" y="64" width="52" height="42" rx="20" fill="#7E42B8" />
        <path d="M52 66L64 80L76 66" stroke="#A855F7" strokeWidth="4" strokeLinecap="round" />
        {/* Side hair */}
        <path d="M36 42C36 22 49 14 64 14C79 14 92 22 92 42V76H36V42Z" fill="#9333EA" />
        {/* Face */}
        <circle cx="64" cy="48" r="20" fill="#FCE7D6" />
        {/* Swooped purple fringe bangs */}
        <path d="M43 44C45 27 60 22 79 28C86 31 86 44 82 52C75 41 62 36 43 44Z" fill="#A855F7" />
        {/* Cool half-lidded eyes */}
        <circle cx="56" cy="48" r="3.4" fill="#2B2B2B" />
        <circle cx="72" cy="48" r="3.4" fill="#2B2B2B" />
        <path d="M51 44H61M67 44H77" stroke="#581C87" strokeWidth="2.6" strokeLinecap="round" />
        {/* Slight smirk */}
        <path d="M59 58Q65 59 69 56" stroke="#2B2B2B" strokeWidth="2.4" strokeLinecap="round" />
        {/* Dark boots */}
        <rect x="49" y="102" width="11" height="8" rx="4" fill="#27272A" />
        <rect x="68" y="102" width="11" height="8" rx="4" fill="#27272A" />
      </svg>
    );
  }
  if (variant === "zari") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <ellipse cx="60" cy="110" rx="30" ry="6" fill="rgba(0,0,0,0.12)" />
        <rect x="34" y="62" width="52" height="42" rx="22" fill="#FF6B9D" />
        <path d="M32 45 C32 25 46 16 60 16 C74 16 88 25 88 45 L88 68 L32 68 Z" fill="#CE82FF" />
        <circle cx="60" cy="46" r="20" fill="#FDBA74" />
        <circle cx="52" cy="44" r="3.5" fill="#3C3C3C" />
        <circle cx="68" cy="44" r="3.5" fill="#3C3C3C" />
        <path d="M53 54 Q60 60 67 54" stroke="#3C3C3C" strokeWidth="3" strokeLinecap="round" />
        <rect x="45" y="100" width="11" height="8" rx="4" fill="#1CB0F6" />
        <rect x="64" y="100" width="11" height="8" rx="4" fill="#1CB0F6" />
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="60" cy="110" rx="30" ry="6" fill="rgba(0,0,0,0.12)" />
      <rect x="32" y="64" width="56" height="34" rx="17" fill="#FF8FA3" />
      <rect x="38" y="84" width="44" height="18" rx="9" fill="#00CD9C" />
      <rect x="36" y="24" width="48" height="46" rx="24" fill="#E09F7D" />
      <path d="M36 42 C36 24 48 16 60 16 C72 16 84 24 84 42 Z" fill="#3C3C3C" />
      <circle cx="51" cy="44" r="3.5" fill="#2B2B2B" />
      <circle cx="69" cy="44" r="3.5" fill="#2B2B2B" />
      <path d="M46 53 C51 49 69 49 74 53 C71 58 49 58 46 53 Z" fill="#3C3C3C" />
      <rect x="44" y="99" width="12" height="9" rx="4" fill="#1CB0F6" />
      <rect x="64" y="99" width="12" height="9" rx="4" fill="#1CB0F6" />
    </svg>
  );
}

export function SpanishFlagIcon({ className = "w-9 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 26" className={className} fill="none" aria-label="Spanish flag">
      <rect width="36" height="26" rx="5" fill="#AA151B" />
      <rect y="6.5" width="36" height="13" fill="#F1BF00" />
      <rect
        x="0.75"
        y="0.75"
        width="34.5"
        height="24.5"
        rx="4.25"
        stroke="rgba(0,0,0,0.14)"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function HeartIcon({
  filled = true,
  className = "w-6 h-6",
}: {
  filled?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 28 26" className={className} fill="none" aria-hidden="true">
      <path
        d="M14 24.2C14 24.2 2.5 16.9 2.5 8.9C2.5 5 5.6 2 9.4 2C11.7 2 13.7 3.2 14 4.8C14.3 3.2 16.3 2 18.6 2C22.4 2 25.5 5 25.5 8.9C25.5 16.9 14 24.2 14 24.2Z"
        fill={filled ? "#FF4B4B" : "#E5E5E5"}
      />
      {filled && (
        <ellipse
          cx="8.5"
          cy="7.5"
          rx="2.5"
          ry="1.4"
          transform="rotate(-25 8.5 7.5)"
          fill="#FF8F8F"
        />
      )}
    </svg>
  );
}

export function StreakFlameIcon({
  active = true,
  className = "w-6 h-6",
}: {
  active?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 28" className={className} fill="none" aria-hidden="true">
      <path
        d="M13.5 1.8C13.5 1.8 19.8 7.6 19.8 14.9C19.8 20.6 16.3 25 11.9 25C7.3 25 4.2 21.1 4.2 16.1C4.2 12.1 6.7 8.4 8.9 6.5C8.9 9.5 10.6 10.6 10.6 10.6C10.6 10.6 10.3 6.2 13.5 1.8Z"
        fill={active ? "#FF9600" : "#E5E5E5"}
      />
      <path
        d="M12.2 13.4C12.2 13.4 15.6 16.2 15.6 19.4C15.6 21.8 14 23.6 11.9 23.6C9.8 23.6 8.3 21.9 8.3 19.5C8.3 17.4 10.1 15.2 12.2 13.4Z"
        fill={active ? "#FFC700" : "#AFAFAF"}
      />
    </svg>
  );
}

export function GemIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 26" className={className} fill="none" aria-hidden="true">
      <path d="M12 2L21 8.5V17.5L12 24L3 17.5V8.5L12 2Z" fill="#1CB0F6" />
      <path d="M12 2L21 8.5L12 12.5L3 8.5L12 2Z" fill="#78D4FF" />
      <path d="M12 12.5V24L21 17.5V8.5L12 12.5Z" fill="#1899D6" />
    </svg>
  );
}

export function GemChestIcon({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 68" className={className} fill="none" aria-hidden="true">
      <rect x="8" y="14" width="56" height="14" rx="5" fill="#92400E" />
      <rect x="14" y="10" width="44" height="8" rx="4" fill="#B45309" />
      <polygon points="22,26 30,15 38,26" fill="#38BDF8" />
      <polygon points="32,26 42,13 52,26" fill="#0EA5E9" />
      <polygon points="44,26 52,17 58,26" fill="#7DD3FC" />
      <polygon points="15,26 23,18 31,26" fill="#7DD3FC" />
      <rect x="8" y="25" width="56" height="34" rx="6" fill="#B45309" />
      <rect x="8" y="25" width="11" height="34" rx="3" fill="#FFC700" />
      <rect x="53" y="25" width="11" height="34" rx="3" fill="#FFC700" />
      <rect x="8" y="25" width="56" height="6" fill="#F59E0B" />
      <rect x="29" y="29" width="14" height="17" rx="4" fill="#FDE047" />
      <circle cx="36" cy="36" r="3" fill="#92400E" />
      <rect x="34.5" y="37" width="3" height="5" rx="1" fill="#92400E" />
    </svg>
  );
}

export function RainbowHeartIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 26" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient
          id="rainbowHeart"
          x1="2"
          y1="2"
          x2="26"
          y2="24"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#58CC02" />
          <stop offset="50%" stopColor="#1CB0F6" />
          <stop offset="100%" stopColor="#CE82FF" />
        </linearGradient>
      </defs>
      <path
        d="M14 24.2C14 24.2 2.5 16.9 2.5 8.9C2.5 5 5.6 2 9.4 2C11.7 2 13.7 3.2 14 4.8C14.3 3.2 16.3 2 18.6 2C22.4 2 25.5 5 25.5 8.9C25.5 16.9 14 24.2 14 24.2Z"
        fill="url(#rainbowHeart)"
      />
      <path
        d="M10.5 13C9.2 13 8.2 12 8.2 10.8C8.2 9.6 9.2 8.6 10.5 8.6C12 8.6 13.3 10.8 14 10.8C14.7 10.8 16 8.6 17.5 8.6C18.8 8.6 19.8 9.6 19.8 10.8C19.8 12 18.8 13 17.5 13C16 13 14.7 10.8 14 10.8C13.3 10.8 12 13 10.5 13Z"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LightningBoltIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} fill="none" aria-hidden="true">
      <path
        d="M16.2 2.5L5.5 15.6H13.5L11.8 25.5L22.5 12.4H14.5L16.2 2.5Z"
        fill="#FFC700"
        stroke="#FF9600"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TargetBullseyeIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} fill="none" aria-hidden="true">
      <circle cx="14" cy="14" r="11" fill="#58CC02" />
      <circle cx="14" cy="14" r="7" fill="#FFFFFF" />
      <circle cx="14" cy="14" r="3.5" fill="#58CC02" />
      <path d="M21 7L14.5 13.5" stroke="#1899D6" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M22 4L19 7H22V10L25 7L22 4Z" fill="#1CB0F6" />
    </svg>
  );
}

export function LeagueShieldIcon({
  color = "#C2D1DD",
  accent = "#E0EAF3",
  locked = false,
  className = "w-10 h-10",
}: {
  color?: string;
  accent?: string;
  locked?: boolean;
  className?: string;
}) {
  const rim = locked ? "#CBD5E1" : accent;
  const bodyLeft = locked ? "#E2E8F0" : color;
  const bodyRight = locked ? "#D5DEE8" : accent;
  const innerRim = locked ? "#94A3B8" : "#FFFFFF";

  return (
    <svg viewBox="0 0 64 74" className={className} fill="none" aria-hidden="true">
      {/* Outer beveled shield silhouette */}
      <path
        d="M11 8C11 5.8 12.8 4 15 4H49C51.2 4 53 5.8 53 8V33C53 50 42.5 62.5 32 69C21.5 62.5 11 50 11 33V8Z"
        fill={rim}
      />
      {/* Left half facet */}
      <path d="M14 9H32V64.5C23.5 58.6 14 47.4 14 33V9Z" fill={bodyLeft} />
      {/* Right lighter facet */}
      <path d="M32 9H50V33C50 47.4 40.5 58.6 32 64.5V9Z" fill={bodyRight} />
      {/* Inner beveled crest frame */}
      <path
        d="M19.5 14.5H44.5V32C44.5 42.5 38 51.2 32 55.6C26 51.2 19.5 42.5 19.5 32V14.5Z"
        stroke={innerRim}
        strokeOpacity="0.55"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Center emblem */}
      <path
        d="M32 23L35.2 29.4L42.2 30.4L37.1 35.3L38.3 42.2L32 39L25.7 42.2L26.9 35.3L21.8 30.4L28.8 29.4Z"
        fill={innerRim}
        fillOpacity={locked ? 0.6 : 0.92}
      />
    </svg>
  );
}

export function LeaderboardShieldsTrio({ className = "w-56 h-32" }: { className?: string }) {
  return (
    <svg viewBox="0 0 264 158" className={className} fill="none" aria-hidden="true">
      {/* Left tilted Bronze shield */}
      <g transform="translate(18, 22) rotate(-18 42 54)">
        <rect x="10" y="6" width="64" height="82" rx="22" fill="#C88E57" />
        <path
          d="M12 18C12 10.8 17.8 5 25 5H59C66.2 5 72 10.8 72 18V54C72 72 56 85 42 91C28 85 12 72 12 54V18Z"
          fill="#D3A67B"
        />
        <path d="M42 5H59C66.2 5 72 10.8 72 18V54C72 72 56 85 42 91V5Z" fill="#E5AE7C" />
        <path
          d="M22 20H62V52C62 65 51.5 74.5 42 79C32.5 74.5 22 65 22 52V20Z"
          stroke="#CF9C6D"
          strokeWidth="3.5"
        />
      </g>

      {/* Right tilted Gold shield */}
      <g transform="translate(162, 22) rotate(18 42 54)">
        <path
          d="M12 18C12 10.8 17.8 5 25 5H59C66.2 5 72 10.8 72 18V54C72 72 56 85 42 91C28 85 12 72 12 54V18Z"
          fill="#F89701"
        />
        <path
          d="M16 19C16 13.5 20.5 9 26 9H58C63.5 9 68 13.5 68 19V52C68 68 54 80 42 85.5C30 80 16 68 16 52V19Z"
          fill="#FEC701"
        />
        <path d="M42 9H58C63.5 9 68 13.5 68 19V52C68 68 54 80 42 85.5V9Z" fill="#FFD040" />
        <path
          d="M42 25L45.8 32.8L54.4 34L48.2 40L49.7 48.5L42 44.5L34.3 48.5L35.8 40L29.6 34L38.2 32.8Z"
          fill="#FFF1BF"
        />
      </g>

      {/* Center elevated Silver League Hero shield */}
      <g transform="translate(84, 12)">
        <path
          d="M10 18C10 9.2 17.2 2 26 2H70C78.8 2 86 9.2 86 18V66C86 90 66.5 107.5 48 116C29.5 107.5 10 90 10 66V18Z"
          fill="#AAC1D4"
        />
        <path
          d="M15 20C15 13.4 20.4 8 27 8H69C75.6 8 81 13.4 81 20V64C81 85 63.5 100.5 48 108C32.5 100.5 15 85 15 64V20Z"
          fill="#C2D1DD"
        />
        <path d="M48 8H69C75.6 8 81 13.4 81 20V64C81 85 63.5 100.5 48 108V8Z" fill="#E0EAF3" />
        <path
          d="M25 22H71V61C71 76.5 58.5 88.5 48 94.5C37.5 88.5 25 76.5 25 61V22Z"
          stroke="#FFFFFF"
          strokeOpacity="0.7"
          strokeWidth="3.5"
        />
        <path
          d="M48 34L52.8 43.8L63.5 45.4L55.8 53L57.6 63.6L48 58.6L38.4 63.6L40.2 53L32.5 45.4L43.2 43.8Z"
          fill="#FFFFFF"
        />
      </g>
    </svg>
  );
}

export function CrownIcon({
  active = true,
  className = "w-6 h-6",
}: {
  active?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 28 24" className={className} fill="none" aria-hidden="true">
      <path d="M3 19L1 6L8.5 11L14 3L19.5 11L27 6L25 19H3Z" fill={active ? "#FFC700" : "#E5E5E5"} />
      <rect x="3" y="20" width="22" height="3" rx="1.5" fill={active ? "#E59800" : "#AFAFAF"} />
    </svg>
  );
}

export function TreasureChestIcon({
  unlocked = true,
  className = "w-9 h-9",
}: {
  unlocked?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 36 32" className={className} fill="none" aria-hidden="true">
      <rect x="4" y="12" width="28" height="16" rx="4" fill={unlocked ? "#D9822B" : "#94A3B8"} />
      <rect x="4" y="7" width="28" height="9" rx="4" fill={unlocked ? "#FF9600" : "#CBD5E1"} />
      <rect x="4" y="14" width="28" height="3.5" fill={unlocked ? "#FFC700" : "#E2E8F0"} />
      <rect x="14.5" y="12.5" width="7" height="8" rx="2" fill={unlocked ? "#FFF1B8" : "#F1F5F9"} />
    </svg>
  );
}

export function NavIcon({
  name,
  className = "w-8 h-8",
}: {
  name:
    "learn" | "sounds" | "practice" | "leaderboard" | "quests" | "shop" | "profile" | "settings";
  className?: string;
}) {
  if (name === "sounds") {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none">
        {/* Outer lips */}
        <path
          d="M4 16C4 10.5 9.2 7 16 7C22.8 7 28 10.5 28 16C28 21.5 22.8 25 16 25C9.2 25 4 21.5 4 16Z"
          fill="#FF4B4B"
        />
        {/* Lip highlight shadow */}
        <path
          d="M5.5 16C5.5 11.4 10 8.5 16 8.5C22 8.5 26.5 11.4 26.5 16C26.5 20.6 22 23.5 16 23.5C10 23.5 5.5 20.6 5.5 16Z"
          fill="#7A1822"
        />
        {/* Upper teeth row */}
        <path
          d="M8.5 12.2C10.5 10.7 13.1 10 16 10C18.9 10 21.5 10.7 23.5 12.2V13.4C23.5 14 23 14.4 22.4 14.4H9.6C9 14.4 8.5 14 8.5 13.4V12.2Z"
          fill="#FFFFFF"
        />
        {/* Tongue */}
        <path
          d="M10.2 21C11.3 18.7 13.5 17.5 16 17.5C18.5 17.5 20.7 18.7 21.8 21C20.2 22.1 18.2 22.8 16 22.8C13.8 22.8 11.8 22.1 10.2 21Z"
          fill="#FF869E"
        />
        {/* Sound wave accent */}
        <path
          d="M27.2 12.5C28.1 13.5 28.6 14.7 28.6 16C28.6 17.3 28.1 18.5 27.2 19.5"
          stroke="#FF869E"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (name === "practice") {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none">
        <rect x="5" y="10" width="4.5" height="12" rx="2" fill="#1CB0F6" />
        <rect x="22.5" y="10" width="4.5" height="12" rx="2" fill="#1CB0F6" />
        <rect x="2.5" y="12.5" width="3" height="7" rx="1.5" fill="#1899D6" />
        <rect x="26.5" y="12.5" width="3" height="7" rx="1.5" fill="#1899D6" />
        <rect x="9.5" y="14" width="13" height="4" rx="2" fill="#84D8FF" />
      </svg>
    );
  }
  if (name === "learn") {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none">
        <path
          d="M5 14L16 5L27 14V26C27 27.1 26.1 28 25 28H7C5.9 28 5 27.1 5 26V14Z"
          fill="#FF4B4B"
        />
        <path
          d="M3 15L16 4L29 15"
          stroke="#FFC700"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="12.5" y="17" width="7" height="11" rx="3.5" fill="#FFE08A" />
      </svg>
    );
  }
  if (name === "leaderboard") {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none">
        <path d="M6 6H26V15C26 21.5 21.5 26 16 28C10.5 26 6 21.5 6 15V6Z" fill="#FFC700" />
        <path d="M16 6H26V15C26 21.5 21.5 26 16 28V6Z" fill="#FFAA00" />
        <path
          d="M16 10L17.8 13.7L21.8 14.3L18.9 17.1L19.6 21.1L16 19.2L12.4 21.1L13.1 17.1L10.2 14.3L14.2 13.7L16 10Z"
          fill="#FFF7D6"
        />
      </svg>
    );
  }
  if (name === "quests") {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none">
        <rect x="4" y="11" width="24" height="16" rx="4" fill="#D9822B" />
        <rect x="4" y="8" width="24" height="8" rx="4" fill="#FF9600" />
        <rect x="4" y="14" width="24" height="3" fill="#FFC700" />
        <rect x="13" y="13" width="6" height="7" rx="2" fill="#FFF1B8" />
      </svg>
    );
  }
  if (name === "shop") {
    return (
      <svg viewBox="0 0 36 36" className={className} fill="none">
        {/* Warm shop body matching storefront proportions */}
        <rect x="5" y="13" width="26" height="17" rx="3.5" fill="#A56644" />
        {/* Top 3-stripe awning */}
        <path d="M3.5 8.5C3.5 6.8 4.8 5.5 6.5 5.5H13.5V13.5H3.5V8.5Z" fill="#EA2B2B" />
        <rect x="13.5" y="5.5" width="9" height="8" fill="#D0D0D0" />
        <path d="M22.5 5.5H29.5C31.2 5.5 32.5 6.8 32.5 8.5V13.5H22.5V5.5Z" fill="#EA2B2B" />
        {/* Scalloped awning overhang */}
        <path
          d="M3.5 13.5H13.5V14.5C13.5 17 11.3 19 8.5 19C5.7 19 3.5 17 3.5 14.5V13.5Z"
          fill="#FF4945"
        />
        <path
          d="M13.5 13.5H22.5V14.5C22.5 17 20.5 19 18 19C15.5 19 13.5 17 13.5 14.5V13.5Z"
          fill="#FFFFFF"
        />
        <path
          d="M22.5 13.5H32.5V14.5C32.5 17 30.3 19 27.5 19C24.7 19 22.5 17 22.5 14.5V13.5Z"
          fill="#FF4945"
        />
        {/* Icy-blue doorway & shop window */}
        <rect x="9" y="21.5" width="7" height="8.5" rx="2" fill="#B9E8FF" />
        <rect x="19" y="21.5" width="8.5" height="5" rx="1.8" fill="#B9E8FF" />
      </svg>
    );
  }
  if (name === "profile") {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none">
        <circle cx="16" cy="16" r="12" fill="#CE82FF" />
        <circle cx="16" cy="13" r="4.5" fill="#FFFFFF" />
        <path d="M8.5 24.5C9.8 20.8 12.6 19 16 19C19.4 19 22.2 20.8 23.5 24.5" fill="#FFFFFF" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none">
      <circle cx="16" cy="16" r="12" fill="#CE82FF" />
      <circle cx="10.5" cy="16" r="2" fill="#FFFFFF" />
      <circle cx="16" cy="16" r="2" fill="#FFFFFF" />
      <circle cx="21.5" cy="16" r="2" fill="#FFFFFF" />
    </svg>
  );
}

export function TimedBlitzBadgeIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="15" fill="#58CC02" />
      <circle cx="18" cy="18" r="11" fill="#89E219" />
      <path d="M19.5 8L11.5 19H17.5L16 28L24.5 17H18.5L19.5 8Z" fill="#FFFFFF" />
    </svg>
  );
}

export function StreakFreezeIcon({ className = "w-14 h-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
      <path d="M28 6L46 20L40 48H16L10 20L28 6Z" fill="#38BDF8" />
      <path d="M28 6L46 20L28 28L10 20L28 6Z" fill="#BAE6FD" />
      <path d="M28 28V48H40L46 20L28 28Z" fill="#0284C7" />
      <circle cx="28" cy="28" r="4" fill="#FFFFFF" />
    </svg>
  );
}

export function ChallengeCoinIcon({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <circle cx="40" cy="24" r="15" fill="#58CC02" />
      <circle cx="30" cy="34" r="22" fill="#FFAA00" />
      <circle cx="30" cy="34" r="18" fill="#FFC700" />
      <path d="M32 21L21 35H29L27 47L39 32H31L32 21Z" fill="#FFE885" />
    </svg>
  );
}

export function ProfileAvatarSilhouette({ className = "w-32 h-32" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
      <circle
        cx="60"
        cy="40"
        r="20"
        fill="#1CB0F6"
        fillOpacity="0.24"
        stroke="#49C0F8"
        strokeWidth="3"
        strokeDasharray="7 5"
      />
      <path
        d="M28 106C28 84 42 70 60 70C78 70 92 84 92 106"
        fill="#1CB0F6"
        fillOpacity="0.24"
        stroke="#49C0F8"
        strokeWidth="3"
        strokeDasharray="7 5"
      />
      <path d="M60 33V47M53 40H67" stroke="#49C0F8" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function ShopPowerUpTimerIcon({ className = "w-14 h-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 88 104" className={className} fill="none" aria-hidden="true">
      {/* Golden radiant crest behind stopwatch */}
      <path d="M44 10L68 24L74 52L44 74L14 52L20 24L44 10Z" fill="#FFC200" />
      <path d="M44 14L63 26L68 50L44 68L20 50L25 26L44 14Z" fill="#FFEB16" />
      {/* Stopwatch metallic side trigger */}
      <g transform="rotate(-26 26 28)">
        <rect x="20" y="18" width="14" height="10" rx="3" fill="#676767" />
        <rect x="22" y="20" width="10" height="6" rx="2" fill="#7B7B7B" />
      </g>
      {/* Emerald boost stopwatch body */}
      <circle cx="44" cy="58" r="28" fill="#3EB200" />
      <circle cx="44" cy="54" r="28" fill="#58CC02" />
      <path d="M22 44C26 32 37 26 50 28C39 30 30 36 25 46Z" fill="#89E219" />
      {/* Clock dial + red timed boost sweep */}
      <circle cx="44" cy="54" r="18" fill="#FFFFFF" stroke="#4B4B4B" strokeWidth="3" />
      <path d="M44 54V38A16 16 0 0 1 58 46Z" fill="#FF4B4B" />
      <line
        x1="44"
        y1="54"
        x2="44"
        y2="41"
        stroke="#4B4B4B"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="44" cy="54" r="3" fill="#4B4B4B" />
      {/* Golden base wing ribbon */}
      <path d="M20 76L34 86H54L68 76L62 92H26L20 76Z" fill="#F49000" />
      <path d="M24 75L36 83H52L64 75L58 88H30L24 75Z" fill="#FFDE00" />
    </svg>
  );
}
