import type { ReactNode } from "react";

function Scene({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={wide ? "0 0 960 470" : "0 0 520 420"}
      className="mx-auto block w-full"
    >
      {children}
    </svg>
  );
}

function Learner({ outfit, skin, hair }: { outfit: string; skin: string; hair: string }) {
  return (
    <>
      <path
        d="M28 133L21 166M72 133l12 33"
        stroke="#23334e"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path d="M23 164H10m75 0h14" stroke="#1cb0f6" strokeWidth="12" strokeLinecap="round" />
      <path d="M28 91 4 116" stroke={skin} strokeWidth="13" strokeLinecap="round" />
      <path
        className="landing-wave"
        d="m71 91 27-23"
        stroke={skin}
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path d="M21 129v-24q0-27 29-27t29 27v26q-28 16-58-2" fill={outfit} />
      <rect x="17" y="15" width="66" height="72" rx="26" fill={skin} />
      <path d="M16 57Q3 9 47 8q41-5 41 33-21 10-40-12-9 21-32 28" fill={hair} />
      <ellipse cx="39" cy="53" rx="8" ry="10" fill="white" />
      <ellipse cx="62" cy="51" rx="8" ry="10" fill="white" />
      <circle cx="41" cy="54" r="4" fill="#28334b" />
      <circle cx="64" cy="53" r="4" fill="#28334b" />
      <path d="M42 67q12 13 24-2" fill="#8a3942" />
    </>
  );
}

function Mascot({
  x,
  y,
  size,
  pose = "hero",
}: {
  x: number;
  y: number;
  size: number;
  pose?: "hero" | "scarf" | "celebrate";
}) {
  return <image href={`/landing/duo-${pose}.webp`} x={x} y={y} width={size} height={size} />;
}

function Coin({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-18)`}>
      <ellipse cy="5" rx="24" ry="13" fill="#e59a00" />
      <ellipse rx="24" ry="13" fill="#ffc800" />
      <path d="M-11 4 5-6" stroke="#ffec83" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

function Gem({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="m0-21 21 13v19L0 24-21 11V-8Z" fill="#1cb0f6" />
      <path d="M0-21 21-8 0 4-21-8Z" fill="#8ae8ff" />
      <path d="M0 4 21-8v19L0 24Z" fill="#087cbf" />
    </g>
  );
}

function Flame({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M0-32c5 17 21 17 21 33a21 21 0 0 1-42 0c0-9 5-16 9-20 1 8 5 11 5 11s7-13 7-24"
        fill="#ff8d00"
      />
      <path d="M1-8q19 13 7 24-11 7-17-4Q-12 5 1-8" fill="#ffd142" />
    </g>
  );
}

function Platform({ color, accent }: { color: string; accent: string }) {
  return (
    <>
      <path d="m0 42 135-40 115 45v24l-135 45L0 68Z" fill={accent} />
      <path d="m0 42 135-40 115 45-135 45Z" fill={color} />
      <ellipse cx="76" cy="39" rx="24" ry="9" fill="#ffc800" />
      <ellipse cx="127" cy="53" rx="24" ry="9" fill="#ffc800" />
      <ellipse cx="178" cy="63" rx="24" ry="9" fill="#d9e0e8" />
    </>
  );
}

function Phone({ frame = "#233659", children }: { frame?: string; children: ReactNode }) {
  return (
    <>
      <rect width="168" height="284" rx="27" fill={frame} />
      <rect x="10" y="10" width="148" height="260" rx="19" fill="#f8fdff" />
      <rect x="58" y="17" width="51" height="7" rx="3.5" fill={frame} />
      {children}
    </>
  );
}

function ExerciseTiles() {
  return (
    <>
      <rect x="28" y="46" width="111" height="9" rx="4.5" fill="#e4ebef" />
      <rect x="28" y="46" width="65" height="9" rx="4.5" fill="#58cc02" />
      {["#beeaff", "#ffd2ed", "#ffeb9c", "#d5f6b5"].map((color, i) => (
        <rect
          key={color}
          x={27 + (i % 2) * 60}
          y={75 + Math.floor(i / 2) * 66}
          width="54"
          height="56"
          rx="12"
          fill={color}
        />
      ))}
      <path
        d="m43 104 10 9 13-19m36 10 10 9 13-19"
        fill="none"
        stroke="#17597e"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="54" cy="168" r="12" fill="#ff9600" />
      <path d="m113 152 15 29h-30Z" fill="#58cc02" />
      <rect x="28" y="220" width="112" height="23" rx="9" fill="#58cc02" />
    </>
  );
}

export function HeroIllustration() {
  return (
    <Scene>
      <ellipse cx="258" cy="348" rx="185" ry="32" fill="#ebf8dd" />
      <g transform="translate(98 242) rotate(-4) scale(1.28)">
        <Platform color="#dfffab" accent="#79bf23" />
      </g>
      <g transform="translate(52 117) rotate(-15) scale(.89)">
        <Learner outfit="#ce82ff" skin="#aa6044" hair="#452743" />
      </g>
      <g transform="translate(370 116) rotate(10) scale(.92)">
        <Learner outfit="#ff4b4b" skin="#efac81" hair="#70401f" />
      </g>
      <g className="landing-float">
        <Mascot x={139} y={76} size={222} />
      </g>
      <g className="landing-float-delay">
        <Coin x={184} y={75} />
        <Coin x={464} y={282} />
        <Gem x={474} y={115} />
      </g>
      <Flame x={78} y={287} />
      <Gem x={266} y={346} />
      <path
        d="M125 65v20m-10-10h20m300-28v24m-12-12h24"
        stroke="#ce82ff"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </Scene>
  );
}

export function LessonIllustration() {
  return (
    <Scene>
      <ellipse cx="274" cy="360" rx="162" ry="27" fill="#fff3cc" />
      <path d="M106 326h309v47H106z" fill="#ffb628" />
      <rect x="106" y="315" width="309" height="35" rx="13" fill="#ffda64" />
      <g transform="translate(218 37) rotate(8)">
        <Phone frame="#eead24">
          <ExerciseTiles />
        </Phone>
      </g>
      <g transform="translate(99 164) rotate(-8)">
        <Learner outfit="#1cb0f6" skin="#dc9164" hair="#482e55" />
      </g>
      <g className="landing-float">
        <Coin x={154} y={107} />
        <Gem x={431} y={202} />
      </g>
      <Coin x={417} y={291} />
    </Scene>
  );
}

export function ScienceIllustration() {
  return (
    <Scene>
      <g transform="translate(63 265) scale(1.55 1.12)">
        <Platform color="#ffc8ec" accent="#de76bb" />
      </g>
      <path d="M312 97q112 30 73 144-22 48-85 47" fill="none" stroke="#158ac5" strokeWidth="33" />
      <path d="M225 291h177" stroke="#1a669f" strokeWidth="25" strokeLinecap="round" />
      <g transform="translate(300 51) rotate(30)">
        <rect width="72" height="133" rx="15" fill="#45b7f2" />
        <rect x="11" y="-13" width="50" height="28" rx="8" fill="#255594" />
        <rect x="20" y="123" width="32" height="25" rx="6" fill="#255594" />
      </g>
      <g transform="translate(103 121) scale(.92)">
        <Learner outfit="#a462f2" skin="#ffd1a3" hair="#63458c" />
      </g>
      <g transform="translate(386 142) scale(.74)">
        <Learner outfit="#2bc98d" skin="#a95e43" hair="#263856" />
      </g>
      <g className="landing-float">
        <path
          d="M214 173h22m-17 0v21l-16 27q-6 14 9 14h27q16 0 9-14l-16-27v-21"
          fill="#c6f0ff"
          stroke="#1cb0f6"
          strokeWidth="4"
        />
        <path d="M210 215h31l7 12q2 5-7 5h-28q-8 0-6-5Z" fill="#58cc02" />
      </g>
    </Scene>
  );
}

export function MotivationIllustration() {
  return (
    <Scene>
      <g transform="translate(140 225) scale(1.24)">
        <Platform color="#c9f88b" accent="#69bb24" />
      </g>
      <g transform="translate(178 102) rotate(-12) scale(1.17)">
        <Learner outfit="#ff4b4b" skin="#ffc795" hair="#a95628" />
      </g>
      <g className="landing-float">
        <Mascot x={306} y={65} size={148} pose="celebrate" />
      </g>
      <g className="landing-float-delay">
        <Flame x={120} y={166} />
        <Coin x={377} y={282} />
      </g>
      <circle cx="107" cy="288" r="31" fill="#26c0a6" />
      <path
        d="m92 286 10 10 20-22"
        stroke="white"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Scene>
  );
}

export function PathIllustration() {
  return (
    <Scene>
      <g transform="translate(36 219) rotate(-8)">
        <Platform color="#ffedac" accent="#f8a533" />
      </g>
      <g transform="translate(244 248) rotate(6)">
        <Platform color="#bbeaff" accent="#389fe3" />
      </g>
      <g transform="translate(107 110) rotate(-9) scale(.88)">
        <Learner outfit="#ff9500" skin="#ae6349" hair="#282946" />
      </g>
      <g transform="translate(319 168) rotate(9) scale(.81)">
        <Learner outfit="#ce82ff" skin="#f7b381" hair="#244060" />
      </g>
      <g className="landing-float">
        <Mascot x={196} y={61} size={130} pose="scarf" />
        <Gem x={416} y={127} />
      </g>
      <Coin x={108} y={323} />
    </Scene>
  );
}

export function AnywhereIllustration() {
  return (
    <Scene wide>
      <g transform="translate(94 83) rotate(-24)">
        <g className="landing-float">
          <Phone>
            <ExerciseTiles />
          </Phone>
        </g>
      </g>
      <g transform="translate(383 145) rotate(12)">
        <g className="landing-float-delay">
          <Phone frame="#685aca">
            <ExerciseTiles />
          </Phone>
        </g>
      </g>
      <g transform="translate(714 111) rotate(-16)">
        <g className="landing-float">
          <Phone>
            <ExerciseTiles />
          </Phone>
        </g>
      </g>
      <g transform="translate(-76 180) rotate(-27) scale(.72)" className="max-lg:hidden">
        <g className="landing-float-delay">
          <Phone>
            <ExerciseTiles />
          </Phone>
        </g>
      </g>
      <g transform="translate(895 230) rotate(29) scale(.76)" className="max-lg:hidden">
        <g className="landing-float-delay">
          <Phone frame="#235c9a">
            <ExerciseTiles />
          </Phone>
        </g>
      </g>
    </Scene>
  );
}

export function SuperIllustration() {
  return (
    <Scene>
      <ellipse cx="260" cy="347" rx="156" ry="31" fill="#26256e" />
      <path
        d="M83 237q104-192 324-102M112 289q158 69 339-55"
        fill="none"
        stroke="#403fa1"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <g transform="translate(322 65) rotate(9) scale(.88)">
        <g className="landing-float">
          <rect x="-7" y="-4" width="186" height="297" rx="35" fill="#7a65ed" />
          <rect width="168" height="284" rx="29" fill="#362675" />
          <rect x="13" y="18" width="142" height="247" rx="22" fill="#1d1a51" />
          <path
            d="M83 144c-21-37-57-39-57-10s36 29 57-8 58-42 58-11-37 31-58-8"
            transform="translate(0 11)"
            fill="none"
            stroke="#7365fd"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d="M83 144c-21-37-57-39-57-10s36 29 57-8 58-42 58-11-37 31-58-8"
            transform="translate(0 11)"
            fill="none"
            stroke="#85ffda"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>
      </g>
      <g className="landing-float-delay">
        <image href="/landing/duo-super.webp" x="28" y="91" width="242" height="242" />
        <Gem x={475} y={41} />
      </g>
      <path
        d="M106 56v25m-12-12h25m355 245v26m-13-13h26"
        stroke="#cf8fff"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </Scene>
  );
}

export function TestIllustration() {
  return (
    <Scene>
      <g transform="translate(97 247) scale(1.27)">
        <Platform color="#ffe9a0" accent="#f2a32c" />
      </g>
      <g transform="translate(133 113) rotate(-8) scale(1.23)">
        <Learner outfit="#1cb0f6" skin="#aa6044" hair="#3a2c48" />
      </g>
      <g transform="translate(340 142)">
        <path
          d="M0-81 21-67 46-70 58-48 81-35 75-8 83 15 63 34 56 60 30 63 10 82-14 72-39 78-54 56-79 47-76 21-89 0-74-21-73-48-47-56-34-78-11-72Z"
          fill="#3fac00"
        />
        <circle r="61" fill="#71df12" />
        <path
          d="m-30 1 19 20 39-43"
          stroke="white"
          strokeWidth="13"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g className="landing-float">
        <Coin x={395} y={277} />
        <Gem x={88} y={109} />
      </g>
    </Scene>
  );
}

export function RewardsIllustration() {
  return (
    <Scene wide>
      <g transform="translate(394 75)">
        <Phone frame="#51b911">
          <rect x="24" y="49" width="119" height="193" rx="16" fill="#defbb5" />
          <g className="landing-float">
            <Mascot x={13} y={82} size={142} pose="celebrate" />
          </g>
        </Phone>
      </g>
      <g transform="translate(178 182) rotate(-12)">
        <rect width="104" height="68" rx="10" fill="#c77a07" />
        <path d="M0 21q0-33 26-33h52q26 0 26 33Z" fill="#ffc800" />
        <path d="M0 28h104M23-9v73m59-73v73" stroke="#f7a900" strokeWidth="8" />
        <rect x="42" y="20" width="20" height="20" rx="5" fill="#ffdc58" />
      </g>
      <g className="landing-float-delay">
        <Coin x={322} y={157} />
        <Coin x={616} y={209} />
        <Coin x={699} y={140} />
        <Gem x={265} y={290} />
        <Flame x={745} y={252} />
      </g>
      <g transform="translate(327 269) rotate(-18)">
        <path d="M0 24-24 2C-47-20-12-37 0-18 13-37 47-20 24 2Z" fill="#ff4b4b" />
      </g>
      <g transform="translate(660 309) rotate(16)">
        <rect x="-34" y="-5" width="68" height="10" rx="5" fill="#1cb0f6" />
        <rect x="-37" y="-19" width="16" height="38" rx="7" fill="#168dce" />
        <rect x="21" y="-19" width="16" height="38" rx="7" fill="#168dce" />
      </g>
      <ellipse cx="777" cy="333" rx="41" ry="17" fill="#13bb94" />
      <path
        d="m758 330 13 9 24-16"
        fill="none"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </Scene>
  );
}
