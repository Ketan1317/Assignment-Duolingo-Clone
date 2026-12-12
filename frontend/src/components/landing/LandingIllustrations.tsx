import {
  ArrowUpRight,
  Award,
  BookOpenCheck,
  Check,
  CircleCheck,
  Flame,
  Gem,
  Heart,
  Star,
  Timer,
  Zap,
} from "lucide-react";

import { AvatarCharacter } from "@/components/avatar/AvatarCharacter";
import { DEFAULT_AVATAR_CONFIG } from "@/components/avatar/avatarOptions";

export function HeroIllustration() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-[350px] w-full max-w-[470px] sm:h-[430px]"
    >
      <div className="absolute left-[18%] top-[15%] size-[260px] rounded-full bg-[rgb(var(--color-iguana))] sm:left-[21%] sm:top-[17%] sm:size-[300px]" />
      <div className="landing-float absolute left-2 top-10 z-10 w-40 -rotate-6 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 shadow-lg sm:left-0 sm:top-14 sm:w-48">
        <div className="flex items-center justify-between text-xs font-black text-[rgb(var(--color-wolf))]">
          TODAY&apos;S GOAL
          <CircleCheck className="size-5 text-[rgb(var(--color-owl))]" />
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-[rgb(var(--color-swan))]">
          <div className="h-full w-4/5 rounded-full bg-[rgb(var(--color-owl))]" />
        </div>
        <p className="mt-2 text-xs font-extrabold text-[rgb(var(--color-black-text))]">
          Almost there!
        </p>
      </div>

      <div className="landing-float-delay absolute right-2 top-9 z-10 grid size-16 rotate-6 place-items-center rounded-2xl border-b-4 border-[rgb(var(--color-whale))] bg-[rgb(var(--color-macaw))] text-white shadow-md sm:right-0 sm:top-16">
        <Zap className="size-8 fill-current" />
      </div>

      <div className="absolute inset-x-10 bottom-1 top-20 flex items-end justify-center sm:inset-x-16 sm:top-16">
        <div className="absolute bottom-7 h-32 w-64 rounded-[50%] bg-[rgb(var(--color-mask-green))] sm:bottom-9 sm:h-40 sm:w-72" />
        <AvatarCharacter
          config={DEFAULT_AVATAR_CONFIG}
          transparentBg
          className="landing-float relative z-10 h-[280px] w-[280px] sm:h-[350px] sm:w-[350px]"
        />
      </div>

      <div className="landing-float-delay absolute bottom-8 left-2 z-20 grid size-12 -rotate-6 place-items-center rounded-2xl border-b-4 border-[rgb(var(--color-fire-ant))] bg-[rgb(var(--color-cardinal))] text-white shadow-md sm:bottom-12 sm:left-1">
        <Flame className="size-6 fill-current" />
      </div>
      <div className="landing-float absolute bottom-14 right-1 z-20 grid size-14 rotate-6 place-items-center rounded-2xl border-b-4 border-[rgb(var(--color-fox))] bg-[rgb(var(--color-bee))] text-white shadow-md sm:bottom-20 sm:right-1">
        <Star className="size-7 fill-current" />
      </div>
    </div>
  );
}

export function LessonIllustration() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-lg">
      <div className="absolute -left-3 top-8 size-16 rounded-full bg-[rgb(var(--color-sea-sponge))] sm:-left-5 sm:size-24" />
      <div className="absolute -right-2 bottom-3 size-20 rounded-full bg-[rgb(var(--color-iguana))] sm:-right-5 sm:size-28" />
      <div className="relative rounded-[28px] border-2 border-[rgb(var(--color-swan))] border-b-[6px] bg-[rgb(var(--color-snow))] p-5 sm:p-7">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-wolf))]">
            Quick practice
          </span>
          <span className="rounded-full bg-[rgb(var(--color-sea-sponge))] px-3 py-1 text-xs font-black text-[rgb(var(--color-tree-frog))]">
            1 of 5
          </span>
        </div>
        <div className="mt-6 rounded-2xl bg-[rgb(var(--color-polar))] p-5">
          <p className="text-xs font-extrabold text-[rgb(var(--color-wolf))]">
            Translate this phrase
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-[rgb(var(--color-black-text))]">
            Buenos días
          </p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="flex min-h-14 items-center justify-center rounded-xl border-2 border-[rgb(var(--color-swan))] px-3 text-sm font-extrabold">
            Good night
          </div>
          <div className="flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 border-[rgb(var(--color-owl))] bg-[rgb(var(--color-sea-sponge))] px-3 text-sm font-extrabold text-[rgb(var(--color-tree-frog))]">
            Good morning <Check className="size-4" />
          </div>
          <div className="flex min-h-14 items-center justify-center rounded-xl border-2 border-[rgb(var(--color-swan))] px-3 text-sm font-extrabold">
            See you later
          </div>
          <div className="flex min-h-14 items-center justify-center rounded-xl border-2 border-[rgb(var(--color-swan))] px-3 text-sm font-extrabold">
            Thank you
          </div>
        </div>
      </div>
    </div>
  );
}

export function PathIllustration() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex min-h-[390px] w-full max-w-lg items-center justify-center"
    >
      <div className="absolute inset-x-4 inset-y-5 rotate-[-3deg] rounded-[36px] bg-[rgb(var(--color-sea-sponge))]" />
      <div className="relative w-full rounded-[28px] border-2 border-[rgb(var(--color-swan))] border-b-[6px] bg-[rgb(var(--color-snow))] p-5 sm:p-7">
        <div className="flex items-center justify-between border-b border-[rgb(var(--color-swan))] pb-4">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-wolf))]">
              Your learning path
            </p>
            <p className="mt-1 font-display text-xl font-bold">Every step counts</p>
          </div>
          <span className="grid size-11 place-items-center rounded-2xl bg-[rgb(var(--color-iguana))] text-[rgb(var(--color-macaw))]">
            <ArrowUpRight className="size-6" />
          </span>
        </div>
        <div className="relative mx-auto mt-5 flex max-w-[300px] flex-col items-center gap-3">
          <div className="absolute bottom-8 top-8 w-2 rounded-full bg-[rgb(var(--color-swan))]" />
          <PathNode
            label="Getting started"
            color="bg-[rgb(var(--color-owl))]"
            icon={<Check className="size-5" />}
          />
          <PathNode
            label="Useful phrases"
            color="bg-[rgb(var(--color-macaw))]"
            icon={<Zap className="size-5 fill-current" />}
          />
          <PathNode
            label="Your next lesson"
            color="bg-[rgb(var(--color-swan))]"
            icon={<Star className="size-5" />}
          />
        </div>
      </div>
    </div>
  );
}

function PathNode({ label, color, icon }: { label: string; color: string; icon: React.ReactNode }) {
  return (
    <div className="relative z-10 flex w-full items-center gap-3 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-2.5">
      <span className={`grid size-11 shrink-0 place-items-center rounded-full text-white ${color}`}>
        {icon}
      </span>
      <span className="text-sm font-black">{label}</span>
    </div>
  );
}

export function ProgressIllustration() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-lg">
      <div className="absolute -left-3 bottom-5 size-20 rounded-full bg-[rgb(var(--color-walking-fish))] sm:-left-5 sm:size-28" />
      <div className="absolute -right-2 top-3 size-16 rounded-full bg-[rgb(var(--color-sea-sponge))] sm:-right-5 sm:size-24" />
      <div className="relative rounded-[28px] border-2 border-[rgb(var(--color-swan))] border-b-[6px] bg-[rgb(var(--color-snow))] p-5 sm:p-7">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-wolf))]">
              Your week
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold">Keep it going</h3>
          </div>
          <span className="grid size-12 place-items-center rounded-2xl bg-[rgb(var(--color-walking-fish))] text-[rgb(var(--color-cardinal))]">
            <Flame className="size-6 fill-current" />
          </span>
        </div>
        <div className="mt-6 flex h-36 items-end justify-between gap-3 rounded-2xl bg-[rgb(var(--color-polar))] px-5 pb-4 pt-5">
          {[48, 70, 58, 88, 63, 100, 74].map((height, index) => (
            <div key={index} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <span
                className={`w-full rounded-t-lg ${
                  index === 5 ? "bg-[rgb(var(--color-owl))]" : "bg-[rgb(var(--color-macaw))]"
                }`}
                style={{ height: `${height}%` }}
              />
              <span className="text-[10px] font-black text-[rgb(var(--color-wolf))]">
                {["M", "T", "W", "T", "F", "S", "S"][index]}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between rounded-2xl border-2 border-[rgb(var(--color-swan))] p-4">
          <span className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-[rgb(var(--color-sea-sponge))] text-[rgb(var(--color-tree-frog))]">
              <CircleCheck className="size-5" />
            </span>
            <span>
              <span className="block text-sm font-black">Daily goal</span>
              <span className="block text-xs font-bold text-[rgb(var(--color-wolf))]">
                You&apos;re building a habit
              </span>
            </span>
          </span>
          <span className="text-sm font-black text-[rgb(var(--color-tree-frog))]">On track</span>
        </div>
      </div>
    </div>
  );
}

export function LearnerProgressIllustration() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-lg">
      <div className="absolute -left-3 top-6 size-20 rounded-full bg-[rgb(var(--color-iguana))] sm:-left-5 sm:size-28" />
      <div className="absolute -right-2 bottom-5 size-16 rounded-full bg-[rgb(var(--color-sea-sponge))] sm:-right-5 sm:size-24" />
      <div className="relative rounded-[28px] border-2 border-[rgb(var(--color-swan))] border-b-[6px] bg-[rgb(var(--color-snow))] p-5 sm:p-7">
        <div className="flex items-center justify-between border-b border-[rgb(var(--color-swan))] pb-4">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-wolf))]">
              Learner profile
            </p>
            <p className="mt-1 font-display text-xl font-bold">Your progress</p>
          </div>
          <span className="grid size-11 place-items-center rounded-2xl bg-[rgb(var(--color-sea-sponge))] text-[rgb(var(--color-tree-frog))]">
            <Award className="size-6" />
          </span>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3">
          <ProgressTile
            icon={<Flame className="size-5" />}
            label="Streak"
            color="text-[rgb(var(--color-cardinal))]"
          />
          <ProgressTile
            icon={<Zap className="size-5" />}
            label="Total XP"
            color="text-[rgb(var(--color-fox))]"
          />
          <ProgressTile
            icon={<BookOpenCheck className="size-5" />}
            label="Skills"
            color="text-[rgb(var(--color-macaw))]"
          />
        </div>
        <div className="mt-4 rounded-2xl bg-[rgb(var(--color-polar))] p-4">
          <p className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-wolf))]">
            Achievements
          </p>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-[rgb(var(--color-snow))] p-3">
            <span className="grid size-10 place-items-center rounded-xl bg-[rgb(var(--color-bee))] text-white">
              <Star className="size-5 fill-current" />
            </span>
            <span className="text-sm font-black">Lesson progress saved</span>
            <Check className="ml-auto size-5 text-[rgb(var(--color-owl))]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ProgressTile({
  icon,
  label,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  color: string;
}) {
  return (
    <div className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-[rgb(var(--color-swan))] p-2 text-center">
      <span className={color}>{icon}</span>
      <span className="text-xs font-black">{label}</span>
    </div>
  );
}

export function ResponsiveLearningIllustration() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex min-h-[360px] w-full max-w-lg items-center justify-center"
    >
      <div className="absolute left-5 top-6 size-16 rounded-full bg-[rgb(var(--color-bee))] sm:left-10 sm:size-20" />
      <div className="absolute bottom-5 right-4 size-24 rounded-full bg-[rgb(var(--color-macaw))] opacity-20 sm:right-8" />
      <div className="relative grid w-full grid-cols-[1fr_1.2fr] items-center gap-3 sm:gap-5">
        <div className="relative mx-auto h-[290px] w-[158px] rounded-[30px] border-[7px] border-[rgb(var(--color-black-text))] bg-[rgb(var(--color-snow))] p-3 shadow-xl sm:h-[320px] sm:w-[176px]">
          <div className="mx-auto mb-4 h-2 w-14 rounded-full bg-[rgb(var(--color-swan))]" />
          <p className="text-[10px] font-black uppercase tracking-wide text-[rgb(var(--color-wolf))]">
            Unit 1
          </p>
          <p className="mt-1 text-sm font-black">Your path</p>
          <div className="relative mt-4 flex flex-col items-center gap-3">
            <div className="absolute bottom-5 top-5 w-1.5 rounded-full bg-[rgb(var(--color-swan))]" />
            <span className="relative z-10 grid size-11 place-items-center rounded-full bg-[rgb(var(--color-owl))] text-white">
              <Check className="size-5" />
            </span>
            <span className="relative z-10 grid size-11 place-items-center rounded-full bg-[rgb(var(--color-macaw))] text-white">
              <BookOpenCheck className="size-5" />
            </span>
            <span className="relative z-10 grid size-11 place-items-center rounded-full bg-[rgb(var(--color-swan))] text-white">
              <Star className="size-5" />
            </span>
          </div>
        </div>
        <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] border-b-4 bg-[rgb(var(--color-snow))] p-3 shadow-lg sm:rounded-3xl sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-black sm:text-sm">Daily goal</p>
            <Flame className="size-5 text-[rgb(var(--color-cardinal))]" />
          </div>
          <div className="mt-3 h-2.5 rounded-full bg-[rgb(var(--color-swan))]">
            <div className="h-full w-3/4 rounded-full bg-[rgb(var(--color-owl))]" />
          </div>
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 rounded-xl bg-[rgb(var(--color-polar))] p-2.5">
              <CircleCheck className="size-4 shrink-0 text-[rgb(var(--color-owl))]" />
              <span className="text-[10px] font-extrabold sm:text-xs">Practice Spanish</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-[rgb(var(--color-polar))] p-2.5">
              <Zap className="size-4 shrink-0 text-[rgb(var(--color-fox))]" />
              <span className="text-[10px] font-extrabold sm:text-xs">Earn lesson XP</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TimedPracticeIllustration() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-md">
      <div className="absolute -right-4 -top-5 grid size-16 rotate-12 place-items-center rounded-2xl bg-[rgb(var(--color-beetle))] text-white">
        <Zap className="size-8 fill-current" />
      </div>
      <div className="relative rounded-[28px] border-2 border-white/15 bg-white p-6 text-[rgb(var(--color-black-text))] shadow-2xl sm:p-8">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-wolf))]">
            Timed XP Blitz
          </span>
          <Timer className="size-6 text-[rgb(var(--color-cardinal))]" />
        </div>
        <div className="mt-5 flex items-center gap-4">
          <span className="font-display text-6xl font-bold leading-none">60</span>
          <span className="text-sm font-black uppercase text-[rgb(var(--color-wolf))]">
            seconds
            <br />
            on the clock
          </span>
        </div>
        <div className="mt-6 h-3 overflow-hidden rounded-full bg-[rgb(var(--color-swan))]">
          <div className="h-full w-2/3 rounded-full bg-[rgb(var(--color-owl))]" />
        </div>
        <div className="mt-5 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-[rgb(var(--color-sea-sponge))] text-[rgb(var(--color-tree-frog))]">
            <Check className="size-5" />
          </span>
          <span className="text-sm font-extrabold">Answer. Keep moving. Earn XP.</span>
        </div>
      </div>
    </div>
  );
}

export function LearningRewardsIllustration() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-[310px] w-full max-w-[620px]">
      <svg
        viewBox="0 0 620 140"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-[140px] w-full"
      >
        <path
          d="M0 74C90 32 173 45 259 72C355 102 444 42 620 54V140H0V74Z"
          fill="rgb(var(--color-owl))"
        />
      </svg>

      <div className="absolute bottom-7 left-1/2 z-10 h-[250px] w-[250px] -translate-x-1/2">
        <AvatarCharacter
          config={DEFAULT_AVATAR_CONFIG}
          transparentBg
          className="landing-float h-full w-full"
        />
      </div>

      <span className="landing-float absolute bottom-[102px] left-[14%] z-20 grid size-14 place-items-center rounded-2xl border-b-4 border-[rgb(var(--color-whale))] bg-[rgb(var(--color-macaw))] text-white shadow-md sm:left-[21%]">
        <Gem className="size-7" />
      </span>
      <span className="landing-float-delay absolute right-[13%] top-8 z-20 grid size-14 place-items-center rounded-2xl border-b-4 border-[rgb(var(--color-fire-ant))] bg-[rgb(var(--color-cardinal))] text-white shadow-md sm:right-[22%]">
        <Heart className="size-7 fill-current" />
      </span>
      <span className="absolute bottom-[106px] right-[22%] z-20 rounded-xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] px-3 py-2 text-sm font-black text-[rgb(var(--color-tree-frog))] shadow-sm sm:right-[30%]">
        + XP
      </span>
    </div>
  );
}
