import { ArrowRight, BadgeCheck, Globe2, Sparkles, Zap } from "lucide-react";
import Link from "next/link";

import { ArtworkIcon } from "@/components/icons/ArtworkIcon";
import { CourseCarousel, LandingHeader } from "@/components/landing/LandingChrome";
import {
  HeroIllustration,
  LearnerProgressIllustration,
  LearningRewardsIllustration,
  LessonIllustration,
  PathIllustration,
  ProgressIllustration,
  ResponsiveLearningIllustration,
} from "@/components/landing/LandingIllustrations";

import styles from "./landing.module.css";

export const metadata = { title: "Duolingo — Unofficial learning demo" };

const FOOTER_ICONS = {
  "/learn": "nav-learn",
  "/sounds": "nav-sounds",
  "/leaderboard": "nav-leaderboard",
  "/quests": "nav-quests",
  "#super": "nav-shop",
} as const;

const FEATURES = [
  {
    title: "A little practice goes a long way",
    description:
      "Build a phrase, match words, or type a translation. Short, varied Spanish lessons give you feedback as you go.",
    Illustration: LessonIllustration,
  },
  {
    title: "Learn by doing",
    description:
      "Recognize a word in one exercise, then recall it in the next. Switch between reading, listening, and writing to practice Spanish in different ways.",
    Illustration: PathIllustration,
  },
  {
    title: "Make it a daily habit",
    description:
      "Set an XP goal and build a streak one completed lesson at a time. Daily quests give you something new to work toward.",
    Illustration: ProgressIllustration,
  },
  {
    title: "See how far you’ve come",
    description:
      "Follow a guided path that unlocks as you learn. Your profile keeps track of completed lessons, XP, and earned badges.",
    Illustration: LearnerProgressIllustration,
  },
];

const FOOTER_GROUPS = [
  {
    title: "Start learning",
    links: [
      ["Spanish course", "/learn"],
      ["Pronunciation", "/sounds"],
      ["Practice", "/practice"],
    ],
  },
  {
    title: "Your progress",
    links: [
      ["Profile", "/profile"],
      ["Leaderboard", "/leaderboard"],
      ["Daily quests", "/quests"],
    ],
  },
  {
    title: "Product previews",
    links: [
      ["Mobile apps", "#anywhere"],
      ["Super", "#super"],
      ["English Test", "#english-test"],
    ],
  },
  {
    title: "Project help",
    links: [
      ["About the demo", "#about-demo"],
      ["Help", "/help"],
      ["Settings", "/settings"],
    ],
  },
];

export default function HomePage() {
  return (
    <div className={styles.landing}>
      <LandingHeader primaryButtonClass={styles.primary} />

      <main>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroArt}>
            <HeroIllustration />
          </div>
          <div className={styles.heroCopy}>
            <h1 id="hero-title">A brighter way to learn Spanish</h1>
            <p>Build real phrases with playful, bite-sized lessons.</p>
            <div id="landing-hero-actions" className={styles.actions}>
              <Link href="/learn" className={styles.primary}>
                Get started <ArrowRight aria-hidden="true" size={18} />
              </Link>
              <Link href="/learn" className={styles.secondary}>
                Continue learning
              </Link>
            </div>
          </div>
        </section>

        <CourseCarousel />

        <div className={styles.features}>
          {FEATURES.map(({ title, description, Illustration }, index) => (
            <section key={title} className={styles.feature} data-reverse={index % 2 === 1}>
              <div className={styles.featureCopy}>
                <h2>{title}</h2>
                <p>{description}</p>
              </div>
              <div className={styles.featureArt}>
                <Illustration />
              </div>
            </section>
          ))}
        </div>

        <section id="anywhere" className={styles.anywhere} aria-labelledby="anywhere-title">
          <div className={styles.centered}>
            <h2 id="anywhere-title">Learn anywhere, anytime</h2>
            <p>Pick up your next lesson on a phone, tablet, or desktop.</p>
            <Link href="/learn" className={styles.secondary}>
              <Globe2 aria-hidden="true" size={18} /> Open the web app
            </Link>
            <p className={styles.note}>iOS and Android apps are demo placeholders.</p>
          </div>
          <ResponsiveLearningIllustration />
        </section>

        <section id="super" className={styles.super} aria-labelledby="super-title">
          <div className={styles.feature}>
            <div className={styles.superArt} aria-hidden="true">
              <Zap strokeWidth={1.5} />
            </div>
            <div className={styles.featureCopy}>
              <span className={styles.label}>Demo preview</span>
              <h2 id="super-title">Super</h2>
              <p>
                Imagine more room to practice with unlimited hearts. Super is a product preview for
                this assignment.
              </p>
              <Link href="/practice" className={styles.secondary}>
                Explore practice
              </Link>
            </div>
          </div>
        </section>

        <section id="english-test" className={styles.feature} aria-labelledby="test-title">
          <div className={styles.featureCopy}>
            <span className={styles.label}>Demo preview</span>
            <h2 id="test-title">English proficiency test</h2>
            <p>
              An online assessment can help learners show what they know. Test registration and
              certification are unavailable in this demo.
            </p>
          </div>
          <div className={styles.testArt} aria-hidden="true">
            <Sparkles className={styles.testSparkle} />
            <div className={styles.certificate}>
              <BadgeCheck strokeWidth={1.5} />
              <span />
              <span />
            </div>
          </div>
        </section>

        <section className={styles.final} aria-labelledby="final-title">
          <h2 id="final-title">Your first Spanish lesson is waiting</h2>
          <Link href="/learn" className={styles.primary}>
            Start learning <ArrowRight aria-hidden="true" size={18} />
          </Link>
          <LearningRewardsIllustration />
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerGrid}>
          {FOOTER_GROUPS.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2>{title}</h2>
              <ul>
                {links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href}>
                      {Object.hasOwn(FOOTER_ICONS, href) && (
                        <ArtworkIcon
                          name={FOOTER_ICONS[href as keyof typeof FOOTER_ICONS]}
                          className="size-6 shrink-0"
                        />
                      )}
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className={styles.footerEnd} id="about-demo">
          <p>Unofficial Duolingo demo built for an educational assignment.</p>
          <p>Site language · English</p>
        </div>
      </footer>
    </div>
  );
}
