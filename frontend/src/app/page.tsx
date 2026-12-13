import { ArrowRight, Globe2 } from "lucide-react";
import Image from "next/image";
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

const FEATURES = [
  {
    title: "free. fun. effective.",
    description: (
      <>
        Learning with Duolingo is fun, and{" "}
        <a className={styles.researchLink} href="https://www.duolingo.com/efficacy">
          research shows that it works
        </a>
        ! With quick, bite-sized lessons, you’ll earn points and unlock new levels while gaining
        real-world communication skills.
      </>
    ),
    Illustration: LessonIllustration,
  },
  {
    title: "backed by science",
    description:
      "We use a combination of research-backed teaching methods and delightful content to create courses that effectively teach reading, writing, listening, and speaking skills!",
    Illustration: ScienceIllustration,
  },
  {
    title: "stay motivated",
    description:
      "We make it easy to form a habit of language learning with game-like features, fun challenges, and reminders from our friendly mascot, Duo the owl.",
    Illustration: MotivationIllustration,
  },
  {
    title: "personalized learning",
    description:
      "Combining the best of AI and language science, lessons are tailored to help you learn at just the right level and pace.",
    Illustration: PathIllustration,
  },
];

type FooterGroup = {
  title: string;
  items: Array<[label: string, href?: string]>;
};

const FOOTER_COLUMNS: FooterGroup[][] = [
  [
    {
      title: "About us",
      items: [
        ["Courses", "#landing-courses"],
        ["Mission"],
        ["Approach", "#our-approach"],
        ["Efficacy"],
        ["Duolingo Handbook"],
        ["Research"],
        ["Careers"],
        ["Store"],
        ["Press"],
        ["Investors"],
        ["Contact us"],
      ],
    },
  ],
  [
    {
      title: "Products",
      items: [
        ["Duolingo", "/welcome"],
        ["Duolingo for Schools"],
        ["Duolingo English Test", "#english-test"],
        ["Podcast"],
        ["Duolingo for Business"],
        ["Super Duolingo", "#super"],
        ["Gift Super Duolingo"],
        ["Duolingo Max"],
      ],
    },
  ],
  [
    {
      title: "Apps",
      items: [["Duolingo for Android"], ["Duolingo for iOS"]],
    },
  ],
  [
    {
      title: "Help and support",
      items: [
        ["Duolingo FAQs", "/help"],
        ["Schools FAQs"],
        ["Duolingo English Test FAQs"],
        ["Status"],
      ],
    },
  ],
  [
    {
      title: "Privacy and terms",
      items: [
        ["Community guidelines"],
        ["Terms"],
        ["Privacy"],
        ["Do Not Sell or Share My Personal Information"],
      ],
    },
    {
      title: "Social",
      items: [["Blog"], ["Instagram"], ["TikTok"], ["Twitter"], ["YouTube"], ["LinkedIn"]],
    },
  ],
];

function LandingFooter() {
  return (
    <footer className={styles.footer} id="about-demo">
      <div className={styles.footerGrid}>
        {FOOTER_COLUMNS.map((groups) => (
          <div key={groups[0].title} className={styles.footerColumn}>
            {groups.map(({ title, items }) => (
              <section key={title} aria-label={title}>
                <h2>{title}</h2>
                <ul>
                  {items.map(([label, href]) => (
                    <li key={label}>{href ? <Link href={href}>{label}</Link> : label}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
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
            <h1 id="hero-title">The most fun way to learn languages, chess, and more!</h1>
            <div id="landing-hero-actions" className={styles.actions}>
              <Link href="/welcome" className={styles.primary}>
                Get started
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
          <Image
            src="/landing/anywhere-collage.svg"
            alt=""
            fill
            sizes="100vw"
            className={styles.anywhereCollage}
          />
          <div className={styles.centered}>
            <h2 id="anywhere-title">
              learn anytime,
              <br />
              anywhere
            </h2>
            <Link href="/welcome" className={`${styles.secondary} ${styles.webButton}`}>
              <Globe2 aria-hidden="true" size={20} />
              <span>Learn on the web</span>
              <ArrowRight aria-hidden="true" size={17} />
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
              <h2 id="super-title">
                <Image
                  src="/landing/super-wordmark.svg"
                  alt="Power up with Super Duolingo"
                  width={606}
                  height={88}
                  className={styles.superWordmark}
                />
              </h2>
              <Link href="/shop" className={styles.secondary} aria-describedby="super-demo">
                Try 1 week free
              </Link>
              <p id="super-demo" className={styles.note}>
                Demo only · Free trials are unavailable.
              </p>
            </div>
          </div>
        </section>

        <section id="english-test" className={styles.feature} aria-labelledby="test-title">
          <div className={styles.featureCopy}>
            <h2 id="test-title">duolingo english test</h2>
            <p>
              Our convenient, fast, and affordable English test integrates the latest assessment
              science and AI — empowering anyone to accurately test their English where and when
              they’re at their best.
            </p>
            <a href="https://englishtest.duolingo.com/en" className={styles.secondary}>
              Certify your English
            </a>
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
          <Link href="/welcome" className={styles.primary}>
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
