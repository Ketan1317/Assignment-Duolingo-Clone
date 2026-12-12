import {
  Award,
  ArrowRight,
  Clock3,
  Flame,
  Languages,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { CourseCarousel, LandingHeader } from "@/components/landing/LandingChrome";
import {
  HeroIllustration,
  LearnerProgressIllustration,
  LessonIllustration,
  PathIllustration,
  ProgressIllustration,
  ResponsiveLearningIllustration,
  LearningRewardsIllustration,
  TimedPracticeIllustration,
} from "@/components/landing/LandingIllustrations";

const START_LINK_CLASS =
  "inline-flex h-13 items-center justify-center gap-2 rounded-2xl border-b-4 border-[rgb(var(--color-tree-frog))] bg-[rgb(var(--color-owl))] px-7 text-sm font-black uppercase tracking-wide text-white transition hover:brightness-105 active:translate-y-1";

const LANDING_THEME = {
  colorScheme: "light",
  "--color-snow": "255, 255, 255",
  "--color-polar": "247, 247, 247",
  "--color-swan": "229, 229, 229",
  "--color-wolf": "119, 119, 119",
  "--color-eel": "75, 75, 75",
  "--color-black-text": "60, 60, 60",
  "--color-owl": "88, 204, 2",
  "--color-tree-frog": "88, 167, 0",
  "--color-mask-green": "137, 226, 25",
  "--color-sea-sponge": "215, 255, 184",
  "--color-macaw": "28, 176, 246",
  "--color-whale": "24, 153, 214",
  "--color-iguana": "221, 244, 255",
  "--color-cardinal": "255, 75, 75",
  "--color-fire-ant": "234, 43, 43",
  "--color-walking-fish": "255, 223, 224",
  "--color-bee": "255, 199, 0",
  "--color-fox": "255, 150, 0",
} as CSSProperties;

const FEATURES = [
  {
    icon: Clock3,
    title: "Skill progress",
    description: "See lessons completed and skills that are ready to unlock.",
  },
  {
    icon: Target,
    title: "XP and daily goals",
    description: "Track lesson XP against your daily learning goal.",
  },
  {
    icon: Trophy,
    title: "Streaks and hearts",
    description: "Keep a streak by completing lessons and regain hearts over time.",
  },
];

export default function HomePage() {
  return (
    <main style={LANDING_THEME} className="overflow-x-clip bg-[rgb(var(--color-snow))]">
      <LandingHeader primaryButtonClass={START_LINK_CLASS} />

      <section
        aria-labelledby="hero-title"
        className="mx-auto grid min-h-[620px] max-w-6xl items-center gap-5 px-5 py-12 sm:px-8 md:grid-cols-2 md:gap-10 md:py-16"
      >
        <div className="order-1 mx-auto max-w-lg text-center md:order-2">
          <h1
            id="hero-title"
            className="font-display text-4xl leading-[1.12] font-bold tracking-tight text-[rgb(var(--color-black-text))] sm:text-5xl"
          >
            Learn Spanish through short, focused lessons.
          </h1>
          <p className="mx-auto mt-5 max-w-md text-base leading-7 font-semibold text-[rgb(var(--color-wolf))] sm:text-lg">
            Complete varied exercises, get answer feedback, and move through units and skills.
            Lessons track your hearts, XP, streak, and progress as you learn.
          </p>
          <div id="landing-hero-actions" className="mt-8 flex flex-col items-center gap-3">
            <Link href="/learn" className={`${START_LINK_CLASS} w-full max-w-[300px]`}>
              Start learning
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="/learn"
              className="inline-flex h-13 w-full max-w-[300px] items-center justify-center rounded-2xl border-2 border-b-4 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] px-6 text-sm font-black text-[rgb(var(--color-macaw))] transition hover:bg-[rgb(var(--color-polar))] active:translate-y-1"
            >
              Continue learning
            </Link>
          </div>
        </div>

        <div className="order-2 md:order-1">
          <HeroIllustration />
        </div>
      </section>

      <CourseCarousel />

      <section id="how-it-works" className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="order-2 max-w-lg md:order-1">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[rgb(var(--color-tree-frog))]">
              The lesson loop
            </p>
            <h2 className="mt-3 font-display text-4xl leading-tight font-bold text-[rgb(var(--color-black-text))] sm:text-5xl">
              Five ways to practice. One lesson at a time.
            </h2>
            <p className="mt-5 text-base leading-7 font-semibold text-[rgb(var(--color-wolf))]">
              Choose answers, build translations, match pairs, fill in blanks, or type the answer.
              Get immediate feedback, track lesson progress, and manage your hearts as you go.
            </p>
            <Link
              href="/learn"
              className="mt-6 inline-flex items-center gap-2 text-sm font-black text-[rgb(var(--color-macaw))] hover:underline"
            >
              Explore the lessons <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <div className="order-1 md:order-2">
            <LessonIllustration />
          </div>
        </div>
      </section>

      <section
        id="why-learning-path"
        className="scroll-mt-24 bg-[rgb(var(--color-polar))] px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="order-2 max-w-lg md:order-2">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[rgb(var(--color-tree-frog))]">
              Find your rhythm
            </p>
            <h2 className="mt-3 font-display text-4xl leading-tight font-bold text-[rgb(var(--color-black-text))] sm:text-5xl">
              A learning path that shows your progress.
            </h2>
            <p className="mt-5 text-base leading-7 font-semibold text-[rgb(var(--color-wolf))]">
              Follow units and skills through locked, available, and completed states. Progress
              rings and crowns show how much of each skill you have finished.
            </p>
            <ul className="mt-6 space-y-3">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-[rgb(var(--color-snow))] text-[rgb(var(--color-tree-frog))]">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-black">{title}</span>
                    <span className="mt-0.5 block text-sm leading-6 font-semibold text-[rgb(var(--color-wolf))]">
                      {description}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="order-1 md:order-1">
            <PathIllustration />
          </div>
        </div>
      </section>

      <section className="bg-[rgb(var(--color-polar))] px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="order-1 max-w-lg">
            <span className="grid size-12 place-items-center rounded-2xl bg-[rgb(var(--color-walking-fish))] text-[rgb(var(--color-cardinal))]">
              <Flame aria-hidden="true" className="size-6" />
            </span>
            <h2 className="mt-5 font-display text-4xl leading-tight font-bold text-[rgb(var(--color-black-text))] sm:text-5xl">
              Track XP, streaks, and hearts.
            </h2>
            <p className="mt-4 text-base leading-7 font-semibold text-[rgb(var(--color-wolf))]">
              Completing a lesson awards XP and updates your streak. Hearts are part of the lesson
              loop, with regeneration and refill managed by the app.
            </p>
            <Link href="/learn" className={`${START_LINK_CLASS} mt-7`}>
              Build your streak <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <div className="order-2">
            <ProgressIllustration />
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="order-2 max-w-lg md:order-2">
            <span className="grid size-12 place-items-center rounded-2xl bg-[rgb(var(--color-sea-sponge))] text-[rgb(var(--color-tree-frog))]">
              <Award aria-hidden="true" className="size-6" />
            </span>
            <h2 className="mt-5 font-display text-4xl leading-tight font-bold text-[rgb(var(--color-black-text))] sm:text-5xl">
              See all your learning progress in one place.
            </h2>
            <p className="mt-4 text-base leading-7 font-semibold text-[rgb(var(--color-wolf))]">
              Review your streak, total XP, lessons completed, and achievements from your learner
              profile. Your progress is saved for the default learner.
            </p>
            <Link
              href="/profile"
              className="mt-6 inline-flex items-center gap-2 text-sm font-black text-[rgb(var(--color-macaw))] hover:underline"
            >
              View your profile <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <div className="order-1 md:order-1">
            <LearnerProgressIllustration />
          </div>
        </div>
      </section>

      <section className="bg-[rgb(var(--color-iguana))] px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="order-2 max-w-lg md:order-1">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[rgb(var(--color-whale))]">
              Responsive learning path
            </p>
            <h2 className="mt-3 font-display text-4xl leading-tight font-bold text-[rgb(var(--color-black-text))] sm:text-5xl">
              Keep learning on the screen that suits you.
            </h2>
            <p className="mt-5 text-base leading-7 font-semibold text-[rgb(var(--color-eel))]">
              Open the same learning path on desktop, tablet, or mobile. Continue lessons and keep
              your progress in view.
            </p>
            <Link
              href="/learn"
              className="mt-6 inline-flex items-center gap-2 text-sm font-black text-[rgb(var(--color-whale))] hover:underline"
            >
              Continue to the path <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <div className="order-1 md:order-2">
            <ResponsiveLearningIllustration />
          </div>
        </div>
      </section>

      <section className="bg-[rgb(var(--color-black-text))] px-5 py-20 text-white sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="max-w-lg">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[rgb(var(--color-bee))]">
              Timed practice
            </p>
            <h2 className="mt-3 font-display text-4xl leading-tight font-bold sm:text-5xl">
              Ready for a 60-second XP Blitz?
            </h2>
            <p className="mt-5 text-base leading-7 font-semibold text-white/75">
              Try a timed challenge with mixed exercises and earn bonus XP when you finish before
              the clock runs out.
            </p>
            <Link
              href="/lesson/practice?mode=timed"
              className="mt-7 inline-flex h-13 items-center justify-center gap-2 rounded-2xl border-b-4 border-[rgb(var(--color-fox))] bg-[rgb(var(--color-bee))] px-7 text-sm font-black uppercase tracking-wide text-[rgb(var(--color-black-text))] transition hover:brightness-105 active:translate-y-1"
            >
              Try XP Blitz <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <TimedPracticeIllustration />
        </div>
      </section>

      <section className="px-5 pt-20 text-center sm:px-8 sm:pt-28">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-8">
          <span className="grid size-14 place-items-center rounded-2xl bg-[rgb(var(--color-snow))] text-[rgb(var(--color-tree-frog))]">
            <Sparkles aria-hidden="true" className="size-7" />
          </span>
          <div className="max-w-2xl">
            <h2 className="font-display text-4xl leading-tight font-bold text-[rgb(var(--color-black-text))] sm:text-5xl">
              Start with the learning path.
            </h2>
            <p className="mt-4 text-base leading-7 font-semibold text-[rgb(var(--color-eel))]">
              Complete a lesson to earn XP, update your streak, and progress through the skills.
            </p>
          </div>
          <Link href="/learn" className={START_LINK_CLASS}>
            Open the learning path <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <LearningRewardsIllustration />
        </div>
      </section>

      <footer className="bg-[rgb(var(--color-owl))] px-5 py-12 text-white sm:px-8 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5"
              aria-label="Learn Spanish home"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-[rgb(var(--color-owl))]">
                <Languages aria-hidden="true" className="size-5" />
              </span>
              <span className="font-display text-2xl font-bold">Learn Spanish</span>
            </Link>
            <p className="mt-3 text-sm leading-6 font-semibold text-white/90">
              Spanish lessons, a guided learning path, and progress that persists for the default
              learner.
            </p>
          </div>
          <nav
            aria-label="Learn"
            className="flex flex-col items-start gap-3 text-sm font-extrabold"
          >
            <span className="mb-1 text-base font-black">Learn</span>
            <Link href="/learn" className="text-white/90 hover:text-white">
              Learning path
            </Link>
            <Link href="/sounds" className="text-white/90 hover:text-white">
              Sounds
            </Link>
            <Link href="/practice" className="text-white/90 hover:text-white">
              Practice
            </Link>
          </nav>
          <nav
            aria-label="Your progress"
            className="flex flex-col items-start gap-3 text-sm font-extrabold"
          >
            <span className="mb-1 text-base font-black">Your progress</span>
            <Link href="/profile" className="text-white/90 hover:text-white">
              Profile
            </Link>
            <Link href="/leaderboard" className="text-white/90 hover:text-white">
              Leaderboard
            </Link>
            <Link href="/quests" className="text-white/90 hover:text-white">
              Quests
            </Link>
          </nav>
          <nav
            aria-label="Help and settings"
            className="flex flex-col items-start gap-3 text-sm font-extrabold"
          >
            <span className="mb-1 text-base font-black">Help and settings</span>
            <Link href="/help" className="text-white/90 hover:text-white">
              Help
            </Link>
            <Link href="/settings" className="text-white/90 hover:text-white">
              Settings
            </Link>
          </nav>
        </div>
        <div className="mx-auto mt-10 max-w-6xl border-t border-white/30 pt-5 text-xs font-bold text-white/90">
          Independent educational assignment · Not affiliated with Duolingo · Spanish is available;
          other courses are coming soon.
        </div>
      </footer>
    </main>
  );
}
