"use client";

import React from "react";

import type { AvatarConfig } from "@/features/gamification/types";
import { shadeHex } from "./avatarOptions";

interface AvatarCharacterProps {
  config: AvatarConfig;
  variant?: "full" | "head" | "badge";
  transparentBg?: boolean;
  className?: string;
}

const BODY_SHAPES: Record<
  AvatarConfig["body"],
  {
    shirtPath: string;
    bibPath: string;
    armLeft: string;
    armRight: string;
    handLeft: string;
    handRight: string;
  }
> = {
  slim: {
    shirtPath: "M104 160C104 156 108 153 120 153C132 153 136 156 136 160L148 242H92L104 160Z",
    bibPath: "M102 208H138V242H102Z",
    armLeft: "M106 163L91 224L103 226L113 176Z",
    armRight: "M134 163L149 224L137 226L127 176Z",
    handLeft: "M90 223L102 226L99 242H85Z",
    handRight: "M138 226L150 223L155 242H141Z",
  },
  standard: {
    shirtPath: "M102 158C102 154 108 151 120 151C132 151 138 154 138 158L158 242H82L102 158Z",
    bibPath: "M97 206H143V242H97Z",
    armLeft: "M102 162L75 224L89 229L108 178Z",
    armRight: "M138 162L165 224L151 229L132 178Z",
    handLeft: "M75 223L89 229L85 242H68Z",
    handRight: "M151 229L165 223L172 242H155Z",
  },
  broad: {
    shirtPath: "M96 158C96 154 106 151 120 151C134 151 144 154 144 158L168 242H72L96 158Z",
    bibPath: "M90 208H150V242H90Z",
    armLeft: "M96 160L68 222L84 228L104 176Z",
    armRight: "M144 160L172 222L156 228L136 176Z",
    handLeft: "M68 222L84 228L80 242H62Z",
    handRight: "M156 228L172 222L178 242H160Z",
  },
  tapered: {
    shirtPath: "M92 161C92 155 104 152 120 152C136 152 148 155 148 161L155 242H85L92 161Z",
    bibPath: "M96 208H144V242H96Z",
    armLeft: "M94 164L74 225L88 228L103 177Z",
    armRight: "M146 164L166 225L152 228L137 177Z",
    handLeft: "M74 224L88 228L84 242H69Z",
    handRight: "M152 228L166 224L171 242H156Z",
  },
  relaxed: {
    shirtPath: "M82 178C82 160 100 152 120 152C140 152 158 160 158 178L166 242H74L82 178Z",
    bibPath: "M92 212H148V242H92Z",
    armLeft: "M84 178L66 228L80 232L95 190Z",
    armRight: "M156 178L174 228L160 232L145 190Z",
    handLeft: "M66 227L80 231L77 242H61Z",
    handRight: "M160 231L174 227L179 242H163Z",
  },
  round: {
    shirtPath: "M72 184C72 161 95 152 120 152C145 152 168 161 168 184L174 242H66L72 184Z",
    bibPath: "M88 214H152V242H88Z",
    armLeft: "M75 186L60 230L75 234L89 195Z",
    armRight: "M165 186L180 230L165 234L151 195Z",
    handLeft: "M60 229L75 233L72 242H55Z",
    handRight: "M165 233L180 229L185 242H168Z",
  },
};

export function AvatarCharacter({
  config,
  variant = "full",
  transparentBg = false,
  className = "w-full h-full",
}: AvatarCharacterProps) {
  const skinDark = shadeHex(config.skin_tone, -36);
  const shirtLight = shadeHex(config.clothing_color, 18);
  const overallsDark = shadeHex(config.clothing_color, -24);
  const overallsPocket = shadeHex(config.clothing_color, -46);
  const hairShade = shadeHex(config.hair_color, -18);
  const headwearShade = shadeHex(config.headwear_color, -26);
  const facialShade = shadeHex(config.facial_hair_color, -16);
  const glassesFill = config.glasses === "sunglasses" ? "#26282E" : "#FFFFFF";

  const body = BODY_SHAPES[config.body];
  const viewBox =
    variant === "head" ? "26 16 188 162" : variant === "badge" ? "34 20 172 172" : "0 0 240 240";

  return (
    <svg viewBox={viewBox} className={className} fill="none" aria-hidden="true">
      {!transparentBg && (
        <rect x="0" y="0" width="240" height="240" fill={config.background_color} />
      )}

      {/* Back Hair Layer */}
      {config.hairstyle === "bob" && (
        <path
          d="M58 64C58 42 82 32 120 32C158 32 182 42 182 64V136C182 146 172 152 162 152H78C68 152 58 146 58 136V64Z"
          fill={hairShade}
        />
      )}
      {config.hairstyle === "afro" && (
        <g fill={hairShade}>
          <circle cx="80" cy="64" r="30" />
          <circle cx="120" cy="52" r="34" />
          <circle cx="160" cy="64" r="30" />
          <circle cx="66" cy="96" r="24" />
          <circle cx="174" cy="96" r="24" />
        </g>
      )}

      {/* Body & Clothing */}
      {variant !== "head" && (
        <g>
          <path d={body.armLeft} fill={shirtLight} />
          <path d={body.armRight} fill={shirtLight} />
          <path d={body.handLeft} fill={config.skin_tone} />
          <path d={body.handRight} fill={config.skin_tone} />
          <path d={body.shirtPath} fill={shirtLight} />
          <path d={body.bibPath} fill={overallsDark} />
          <line
            x1="120"
            y1="224"
            x2="120"
            y2="242"
            stroke={overallsPocket}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <rect x="103" y="206" width="5" height="10" rx="2" fill={overallsPocket} />
          <rect x="132" y="206" width="5" height="10" rx="2" fill={overallsPocket} />
        </g>
      )}
      {variant === "head" && (
        <path
          d="M98 152C98 148 106 146 120 146C134 146 142 148 142 152L150 184H90L98 152Z"
          fill={shirtLight}
        />
      )}

      {/* Neck & Ears */}
      <rect x="106" y="138" width="28" height="22" rx="8" fill={config.skin_tone} />
      <circle cx="69" cy="100" r="10.5" fill={config.skin_tone} />
      <circle cx="171" cy="100" r="10.5" fill={config.skin_tone} />
      <circle cx="69" cy="100" r="5" fill={skinDark} fillOpacity="0.45" />
      <circle cx="171" cy="100" r="5" fill={skinDark} fillOpacity="0.45" />

      {/* Head */}
      <rect x="70" y="54" width="100" height="94" rx="26" fill={config.skin_tone} />

      {/* Stubble Facial Hair Base */}
      {config.facial_hair === "stubble" && (
        <path
          d="M72 118V124C72 138 83 148 96 148H144C157 148 168 138 168 124V118C156 125 138 128 120 128C102 128 84 125 72 118Z"
          fill={config.facial_hair_color}
          fillOpacity="0.45"
        />
      )}

      {/* Full Beard / Short Beard Behind Mouth */}
      {config.facial_hair === "full_beard" && (
        <path
          d="M70 110V128C70 144 84 156 102 156H138C156 156 170 144 170 128V110C160 116 144 120 120 120C96 120 80 116 70 110Z"
          fill={config.facial_hair_color}
        />
      )}
      {config.facial_hair === "short_beard" && (
        <path
          d="M73 122V128C73 141 84 150 98 150H142C156 150 167 141 167 128V122C155 128 139 131 120 131C101 131 85 128 73 122Z"
          fill={facialShade}
        />
      )}

      {/* Eyes */}
      {config.expression === "happy" ? (
        <g stroke="#222222" strokeWidth="4.5" strokeLinecap="round" fill="none">
          <path d="M93 96C95 88 107 88 109 96" />
          <path d="M131 96C133 88 145 88 147 96" />
        </g>
      ) : (
        <g>
          <rect x="90" y="79" width="21" height="28" rx="10.5" fill="#FFFFFF" />
          <rect x="128" y="79" width="21" height="28" rx="10.5" fill="#FFFFFF" />
          <circle
            cx={config.expression === "smirk" ? 103.5 : 102}
            cy={config.expression === "calm" ? 95 : 93}
            r="6.2"
            fill={config.eye_color}
          />
          <circle
            cx={config.expression === "smirk" ? 141.5 : 140}
            cy={config.expression === "calm" ? 95 : 93}
            r="6.2"
            fill={config.eye_color}
          />
          <circle cx={config.expression === "smirk" ? 104 : 102.5} cy="91" r="2.2" fill="#FFFFFF" />
          <circle cx={config.expression === "smirk" ? 142 : 140.5} cy="91" r="2.2" fill="#FFFFFF" />
        </g>
      )}

      {/* Nose */}
      <path
        d="M121 98C125 106 127 110 124 114C121 116 116 115 115 112C115 108 118 103 121 98Z"
        fill={skinDark}
      />

      {/* Mouth / Expression */}
      {config.expression === "smile" && (
        <path
          d="M107 122C112 128 122 129 127 124"
          stroke={skinDark}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      )}
      {config.expression === "grin" && (
        <path
          d="M105 120H135C134 130 128 134 120 134C112 134 106 130 105 120Z"
          fill="#FFFFFF"
          stroke={skinDark}
          strokeWidth="2.5"
        />
      )}
      {config.expression === "happy" && (
        <path d="M106 120C111 131 129 131 134 120Z" fill="#9E2A3B" />
      )}
      {config.expression === "smirk" && (
        <path
          d="M111 124C117 125 124 123 129 119"
          stroke={skinDark}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      )}
      {config.expression === "surprised" && (
        <ellipse cx="120" cy="126" rx="6" ry="7.5" fill="#7D2432" />
      )}
      {config.expression === "calm" && (
        <line
          x1="110"
          y1="125"
          x2="128"
          y2="125"
          stroke={skinDark}
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}

      {/* Goatee & Mustache Over Mouth Edge */}
      {config.facial_hair === "goatee" && (
        <path
          d="M111 136C111 132 129 132 129 136C129 144 125 149 120 149C115 149 111 144 111 136Z"
          fill={config.facial_hair_color}
        />
      )}
      {config.facial_hair === "mustache" && (
        <path
          d="M102 122C102 116 112 113 120 117C128 113 138 116 138 122C134 124 126 122 120 120C114 122 106 124 102 122Z"
          fill={config.facial_hair_color}
        />
      )}

      {/* Front Hair Layer */}
      {config.hairstyle === "buzz" && (
        <path
          d="M71 78C72 58 84 49 102 49H138C156 49 168 58 169 78C158 67 140 65 120 65C100 65 82 67 71 78Z"
          fill={config.hair_color}
        />
      )}
      {config.hairstyle === "curl" && (
        <path
          d="M116 55C114 43 126 36 132 43C136 48 128 53 123 50"
          stroke={config.hair_color}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
      )}
      {config.hairstyle === "tuft" && (
        <path
          d="M84 58C88 41 108 35 126 42C141 47 146 39 148 39C148 52 138 61 120 62C104 63 92 62 84 58Z"
          fill={config.hair_color}
        />
      )}
      {config.hairstyle === "fade" && (
        <path
          d="M70 80V66C70 50 84 42 104 42H136C156 42 170 50 170 66V80C165 65 148 61 120 61C92 61 75 65 70 80Z"
          fill={config.hair_color}
        />
      )}
      {config.hairstyle === "bob" && (
        <path
          d="M68 78C68 50 86 41 120 41C154 41 172 50 172 78C156 64 136 60 116 64C96 68 82 70 68 78Z"
          fill={config.hair_color}
        />
      )}
      {config.hairstyle === "afro" && (
        <path
          d="M70 72C76 54 96 46 120 46C144 46 164 54 170 72C155 62 138 60 120 60C102 60 85 62 70 72Z"
          fill={config.hair_color}
        />
      )}
      {config.hairstyle === "parted" && (
        <path
          d="M70 82C70 54 88 43 122 43C152 43 170 52 170 78C155 65 135 58 112 66C95 72 80 76 70 82Z"
          fill={config.hair_color}
        />
      )}

      {/* Glasses Layer */}
      {config.glasses === "thick_square" && (
        <g stroke={config.glasses_color} strokeWidth="5.5" fill="none">
          <rect x="82" y="75" width="33" height="28" rx="6" fill="#FFFFFF" fillOpacity="0.12" />
          <rect x="125" y="75" width="33" height="28" rx="6" fill="#FFFFFF" fillOpacity="0.12" />
          <line x1="115" y1="87" x2="125" y2="87" />
          <line x1="70" y1="86" x2="82" y2="86" />
          <line x1="158" y1="86" x2="170" y2="86" />
        </g>
      )}
      {config.glasses === "round_retro" && (
        <g stroke={config.glasses_color} strokeWidth="4.5" fill="none">
          <circle cx="99" cy="89" r="16" fill="#FFFFFF" fillOpacity="0.12" />
          <circle cx="141" cy="89" r="16" fill="#FFFFFF" fillOpacity="0.12" />
          <line x1="115" y1="88" x2="125" y2="88" />
          <line x1="70" y1="88" x2="83" y2="88" />
          <line x1="157" y1="88" x2="170" y2="88" />
        </g>
      )}
      {config.glasses === "half_rim" && (
        <g stroke={config.glasses_color} strokeWidth="4.5" fill="none">
          <path
            d="M83 80H114V96C114 101 110 104 105 104H92C87 104 83 101 83 96V80Z"
            strokeWidth="3"
          />
          <path
            d="M126 80H157V96C157 101 153 104 148 104H135C130 104 126 101 126 96V80Z"
            strokeWidth="3"
          />
          <line x1="82" y1="79" x2="115" y2="79" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="125" y1="79" x2="158" y2="79" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="115" y1="81" x2="125" y2="81" strokeWidth="4" />
        </g>
      )}
      {config.glasses === "sunglasses" && (
        <g>
          <rect
            x="81"
            y="75"
            width="35"
            height="28"
            rx="8"
            fill={glassesFill}
            stroke={config.glasses_color}
            strokeWidth="4.5"
          />
          <rect
            x="124"
            y="75"
            width="35"
            height="28"
            rx="8"
            fill={glassesFill}
            stroke={config.glasses_color}
            strokeWidth="4.5"
          />
          <line x1="116" y1="85" x2="124" y2="85" stroke={config.glasses_color} strokeWidth="5" />
          <line
            x1="88"
            y1="83"
            x2="96"
            y2="83"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="131"
            y1="83"
            x2="139"
            y2="83"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      )}
      {config.glasses === "rectangular" && (
        <g stroke={config.glasses_color} strokeWidth="4" fill="none">
          <rect x="83" y="80" width="32" height="21" rx="4" />
          <rect x="125" y="80" width="32" height="21" rx="4" />
          <line x1="115" y1="88" x2="125" y2="88" />
          <line x1="70" y1="88" x2="83" y2="88" />
          <line x1="157" y1="88" x2="170" y2="88" />
        </g>
      )}

      {/* Headwear Layer */}
      {(config.headwear === "cap" || config.headwear === "duo_cap") && (
        <g>
          <path
            d="M70 68C72 44 92 34 120 34C148 34 168 44 170 68H70Z"
            fill={config.headwear_color}
          />
          <path d="M68 64H180C180 71 170 73 120 73C78 73 68 71 68 64Z" fill={headwearShade} />
          {config.headwear === "duo_cap" && (
            <text
              x="120"
              y="56"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="16"
              fontWeight="900"
              fontFamily="system-ui, sans-serif"
            >
              d
            </text>
          )}
        </g>
      )}
      {config.headwear === "bandana" && (
        <g>
          <path
            d="M70 70C70 46 92 38 120 38C148 38 170 46 170 70H70Z"
            fill={config.headwear_color}
          />
          <rect x="68" y="61" width="104" height="12" rx="4" fill={headwearShade} />
          <path d="M168 68L182 98L168 106Z" fill={headwearShade} />
        </g>
      )}
      {config.headwear === "headband" && (
        <rect x="69" y="54" width="102" height="16" rx="5" fill={config.headwear_color} />
      )}
      {config.headwear === "beanie" && (
        <g>
          <path
            d="M70 68C70 41 90 30 120 30C150 30 170 41 170 68H70Z"
            fill={config.headwear_color}
          />
          <rect x="67" y="57" width="106" height="17" rx="8" fill={headwearShade} />
        </g>
      )}
      {config.headwear === "turban" && (
        <g>
          <path
            d="M68 74C65 45 92 31 120 31C148 31 175 45 172 74H68Z"
            fill={config.headwear_color}
          />
          <path
            d="M74 58C96 48 134 52 168 68"
            stroke={headwearShade}
            strokeWidth="6"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}
