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
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="superBody"
          x1="20"
          y1="20"
          x2="100"
          y2="105"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#D946EF" />
        </linearGradient>
        <linearGradient
          id="superMask"
          x1="28"
          y1="35"
          x2="90"
          y2="68"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#58CC02" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      {/* Motion sparkles / trail */}
      <circle cx="96" cy="92" r="5" fill="#F43F5E" />
      <circle cx="106" cy="76" r="3.5" fill="#38BDF8" />
      <g transform="rotate(-12 60 60)">
        <rect x="28" y="28" width="64" height="68" rx="32" fill="url(#superBody)" />
        <path d="M30 42 L24 20 L45 31 Z" fill="#22D3EE" />
        <path d="M90 42 L96 20 L75 31 Z" fill="#818CF8" />
        <path d="M18 54 C14 42 26 36 32 48 L34 66 C26 68 20 62 18 54 Z" fill="#2DD4BF" />
        <path d="M102 54 C106 42 94 36 88 48 L86 66 C94 68 100 62 102 54 Z" fill="#A855F7" />
        <circle cx="46" cy="48" r="14" fill="url(#superMask)" />
        <circle cx="74" cy="48" r="14" fill="url(#superMask)" />
        <circle cx="46" cy="48" r="9.5" fill="#FFFFFF" />
        <circle cx="74" cy="48" r="9.5" fill="#FFFFFF" />
        <circle cx="44" cy="48" r="5" fill="#1E293B" />
        <circle cx="72" cy="48" r="5" fill="#1E293B" />
        <circle cx="46" cy="46" r="2" fill="#FFFFFF" />
        <circle cx="74" cy="46" r="2" fill="#FFFFFF" />
        <path d="M53 56 Q60 52 67 56 L61 65 Q60 67 59 65 Z" fill="#FF9600" />
        <rect x="44" y="92" width="11" height="7" rx="3.5" fill="#EC4899" />
        <rect x="65" y="92" width="11" height="7" rx="3.5" fill="#EC4899" />
      </g>
    </svg>
  );
}

export function CompanionCharacter({
  variant = "oscar",
  size = 88,
  className = "",
}: {
  variant?: "oscar" | "zari";
  size?: number;
  className?: string;
}) {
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
  color = "#94A3B8",
  accent = "#CBD5E1",
  locked = false,
  className = "w-10 h-10",
}: {
  color?: string;
  accent?: string;
  locked?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 36 40" className={className} fill="none" aria-hidden="true">
      <path
        d="M5 6H31V19C31 28.5 24.5 34.5 18 37.5C11.5 34.5 5 28.5 5 19V6Z"
        fill={locked ? "#E2E8F0" : color}
      />
      <path d="M18 6H31V19C31 28.5 24.5 34.5 18 37.5V6Z" fill={locked ? "#CBD5E1" : accent} />
      <circle cx="18" cy="18" r="5" fill={locked ? "#94A3B8" : "#FFFFFF"} opacity="0.9" />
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
      <svg viewBox="0 0 32 32" className={className} fill="none">
        <rect x="5" y="13" width="22" height="14" rx="3" fill="#1CB0F6" />
        <path d="M3 13L6 6H26L29 13H3Z" fill="#FF4B4B" />
        <rect x="10" y="6" width="4" height="7" fill="#FFFFFF" />
        <rect x="18" y="6" width="4" height="7" fill="#FFFFFF" />
        <rect x="12" y="17" width="8" height="10" rx="2" fill="#DDF4FF" />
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
