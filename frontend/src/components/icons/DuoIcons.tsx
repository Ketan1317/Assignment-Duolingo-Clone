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
      {/* Shadow */}
      <ellipse cx="60" cy="109" rx="34" ry="7" fill="rgba(0,0,0,0.14)" />
      {/* Body */}
      <rect x="24" y="26" width="72" height="76" rx="36" fill={isSad ? "#6E9E2A" : "#58CC02"} />
      {/* Ear tufts */}
      <path d="M26 42 L20 20 L42 30 Z" fill={isSad ? "#6E9E2A" : "#58CC02"} />
      <path d="M94 42 L100 20 L78 30 Z" fill={isSad ? "#6E9E2A" : "#58CC02"} />
      {/* Belly */}
      <ellipse cx="60" cy="79" rx="22" ry="17" fill="#89E219" />
      {/* Wings */}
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
      {/* Eye masks */}
      <circle cx="44" cy="49" r="16" fill="#89E219" />
      <circle cx="76" cy="49" r="16" fill="#89E219" />
      {/* Whites */}
      <circle cx="44" cy="49" r="12" fill="#FFFFFF" />
      <circle cx="76" cy="49" r="12" fill="#FFFFFF" />
      {/* Pupils */}
      <circle cx={mood === "thinking" ? "47" : "45"} cy={isSad ? "51" : "49"} r="6" fill="#3C3C3C" />
      <circle cx={mood === "thinking" ? "79" : "75"} cy={isSad ? "51" : "49"} r="6" fill="#3C3C3C" />
      <circle cx="47" cy="46" r="2.2" fill="#FFFFFF" />
      <circle cx="77" cy="46" r="2.2" fill="#FFFFFF" />
      {isSad && (
        <>
          <path d="M32 39 L52 44" stroke="#46A302" strokeWidth="4" strokeLinecap="round" />
          <path d="M88 39 L68 44" stroke="#46A302" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {/* Beak */}
      <path d="M52 57 Q60 53 68 57 L62 67 Q60 70 58 67 Z" fill="#FF9600" />
      {isCelebrate && <path d="M54 62 Q60 67 66 62" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />}
      {/* Feet */}
      <rect x="40" y="99" width="14" height="8" rx="4" fill="#FF9600" />
      <rect x="66" y="99" width="14" height="8" rx="4" fill="#FF9600" />
    </svg>
  );
}

export function SpanishFlagIcon({ className = "w-9 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 26" className={className} fill="none" aria-label="Spanish flag">
      <rect width="36" height="26" rx="5" fill="#AA151B" />
      <rect y="6.5" width="36" height="13" fill="#F1BF00" />
      <rect x="0.75" y="0.75" width="34.5" height="24.5" rx="4.25" stroke="rgba(0,0,0,0.12)" strokeWidth="1.5" />
    </svg>
  );
}

export function HeartIcon({ filled = true, className = "w-6 h-6" }: { filled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 28 26" className={className} fill="none" aria-hidden="true">
      <path
        d="M14 24.2C14 24.2 2.5 16.9 2.5 8.9C2.5 5 5.6 2 9.4 2C11.7 2 13.7 3.2 14 4.8C14.3 3.2 16.3 2 18.6 2C22.4 2 25.5 5 25.5 8.9C25.5 16.9 14 24.2 14 24.2Z"
        fill={filled ? "#FF4B4B" : "#E5E5E5"}
      />
      {filled && <ellipse cx="8.5" cy="7.5" rx="2.5" ry="1.4" transform="rotate(-25 8.5 7.5)" fill="#FF8F8F" />}
    </svg>
  );
}

export function StreakFlameIcon({ active = true, className = "w-6 h-6" }: { active?: boolean; className?: string }) {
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

export function CrownIcon({ active = true, className = "w-6 h-6" }: { active?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 28 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M3 19L1 6L8.5 11L14 3L19.5 11L27 6L25 19H3Z"
        fill={active ? "#FFC700" : "#E5E5E5"}
      />
      <rect x="3" y="20" width="22" height="3" rx="1.5" fill={active ? "#E59800" : "#AFAFAF"} />
    </svg>
  );
}

export function TreasureChestIcon({ unlocked = true, className = "w-9 h-9" }: { unlocked?: boolean; className?: string }) {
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
  name: "learn" | "practice" | "leaderboard" | "quests" | "shop" | "profile" | "settings";
  className?: string;
}) {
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
        <path d="M5 14L16 5L27 14V26C27 27.1 26.1 28 25 28H7C5.9 28 5 27.1 5 26V14Z" fill="#FF4B4B" />
        <path d="M3 15L16 4L29 15" stroke="#FFC700" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="12.5" y="17" width="7" height="11" rx="3.5" fill="#FFE08A" />
      </svg>
    );
  }
  if (name === "leaderboard") {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none">
        <path d="M6 6H26V15C26 21.5 21.5 26 16 28C10.5 26 6 21.5 6 15V6Z" fill="#FFC700" />
        <path d="M16 6H26V15C26 21.5 21.5 26 16 28V6Z" fill="#FFAA00" />
        <path d="M16 10L17.8 13.7L21.8 14.3L18.9 17.1L19.6 21.1L16 19.2L12.4 21.1L13.1 17.1L10.2 14.3L14.2 13.7L16 10Z" fill="#FFF7D6" />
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
