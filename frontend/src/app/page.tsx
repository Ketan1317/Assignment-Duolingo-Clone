import Link from "next/link";

import { CourseCarousel, LandingHeader } from "@/components/landing/LandingChrome";
import {
  AnywhereIllustration,
  HeroIllustration,
  LessonIllustration,
  MotivationIllustration,
  PathIllustration,
  RewardsIllustration,
  ScienceIllustration,
  SuperIllustration,
  TestIllustration,
} from "@/components/landing/LandingIllustrations";

import styles from "./landing.module.css";

export const metadata = { title: "Duolingo — Unofficial learning demo" };

const FEATURES = [
  {
    title: "free. fun. effective.",
    description:
      "Build real language skills with quick, bite-sized lessons. Earn points, unlock new levels, and make learning a fun part of your everyday routine.",
    Illustration: LessonIllustration,
  },
  {
    title: "backed by smart learning",
    description:
      "Practice reading, writing, listening, and speaking through interactive exercises designed to help you build practical language skills, one lesson at a time.",
    Illustration: ScienceIllustration,
  },
  {
    title: "stay motivated",
    description:
      "Build a daily learning habit with streaks, rewards, exciting challenges, and friendly reminders that keep you coming back.",
    Illustration: MotivationIllustration,
  },
  {
    title: "personalized learning",
    description:
      "Follow your learning path, practice challenging topics, and progress at a pace that works for you.",
    Illustration: PathIllustration,
  },
];

const FOOTER_GROUPS = [
  {
    title: "About us",
    links: [
      ["About the platform", "#about-demo"],
      ["Our approach", "#our-approach"],
      ["Learning experience", "#anywhere"],
    ],
  },
  {
    title: "Learn",
    links: [
      ["Spanish", "/learn"],
      ["Language courses", "#landing-courses"],
      ["Practice", "/practice"],
      ["Learning path", "/learn"],
    ],
  },
  {
    title: "Features",
    links: [
      ["Leaderboards", "/leaderboard"],
      ["Achievements", "/profile"],
      ["Daily quests", "/quests"],
      ["Legendary challenges", "/learn"],
      ["Super", "#super"],
    ],
  },
  {
    title: "Help and support",
    links: [
      ["Help center", "/help"],
      ["FAQs", "/help"],
    ],
  },
  {
    title: "Privacy and terms",
    links: [],
    unavailable: ["Privacy policy", "Terms of use", "Community guidelines"],
  },
  {
    title: "Project",
    links: [["GitHub", "https://github.com/Ketan1317/Assignment-Duolingo-Clone"]],
  },
];

function LandingFooter() {
  return (
    <footer className={styles.footer} id="about-demo">
      <div className={styles.footerGrid}>
        {FOOTER_GROUPS.map(({ title, links, unavailable }) => (
          <nav key={title} aria-label={title}>
            <h2>{title}</h2>
            <ul>
              {links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
              {unavailable?.map((label) => (
                <li key={label}>
                  {label} <small>Demo only</small>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className={styles.footerEnd}>
        <p>Site language · English</p>
        <p>© Duolingo Clone · Unofficial educational demo</p>
      </div>
    </footer>
  );
}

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
            <h1 id="hero-title">The most fun way to learn Spanish!</h1>
            <div id="landing-hero-actions" className={styles.actions}>
              <Link href="/learn" className={styles.primary}>
                Get started
              </Link>
              <Link href="/learn" className={styles.secondary}>
                I already have an account
              </Link>
            </div>
          </div>
        </section>
        <CourseCarousel />

        <div id="our-approach" className={styles.features}>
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
            <h2 id="anywhere-title">
              learn anytime,
              <br />
              anywhere
            </h2>
            <Link href="/learn" className={styles.secondary}>
              Learn on the web
            </Link>
          </div>
          <div className={styles.anywhereArt}>
            <AnywhereIllustration />
          </div>
        </section>

        <section id="super" className={styles.super} aria-labelledby="super-title">
          <div className={styles.feature}>
            <SuperIllustration />
            <div className={styles.featureCopy}>
              <p className={styles.superEyebrow}>Power up with</p>
              <h2 id="super-title">Super</h2>
              <Link href="/shop" className={styles.secondary}>
                Explore Super
              </Link>
              <p className={styles.note}>Demo only · Subscriptions are unavailable.</p>
            </div>
          </div>
        </section>

        <section id="english-test" className={styles.feature} aria-labelledby="test-title">
          <div className={styles.featureCopy}>
            <h2 id="test-title">english proficiency test</h2>
            <p>
              Explore your English language skills through a convenient assessment experience
              designed around reading, listening, and comprehension.
            </p>
            <details className={styles.testDetails}>
              <summary className={styles.secondary}>Explore the test</summary>
              <p>This is a demo preview. Test registration and certification are unavailable.</p>
            </details>
          </div>
          <div className={styles.featureArt}>
            <TestIllustration />
          </div>
        </section>

        <section className={styles.final} aria-labelledby="final-title">
          <h2 id="final-title">
            your next language
            <br /> starts here
          </h2>
          <Link href="/learn" className={styles.primary}>
            Get started
          </Link>
          <svg
            className={styles.landscape}
            aria-hidden="true"
            viewBox="0 0 1400 300"
            preserveAspectRatio="none"
          >
            <path
              d="M0 65C270 28 280 225 492 247c194 20 223 48 418-2C1110 194 1148 19 1400 54v246H0Z"
              fill="currentColor"
            />
          </svg>
          <div className={styles.rewardsArt}>
            <RewardsIllustration />
          </div>
        </section>
      </main>
      <LandingFooter />
    </div>
  );
}
