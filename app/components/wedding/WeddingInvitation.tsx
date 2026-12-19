"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  WEDDING_COPY_EN,
  WEDDING_COPY_HI,
  getEventsForAudience,
  type WeddingAudience,
  type WeddingCopy,
  type WeddingLocale,
} from "@/lib/wedding-config";
import {
  DiyaRow,
  EventIcon,
  LotusCorner,
  MorpankhDivider,
} from "./PichwaiMotifs";
import WeddingPreloader from "./WeddingPreloader";
import SacredMandalaCanvas from "./SacredMandalaCanvas";
import SacredMandalaShowcase from "./SacredMandalaShowcase";
import ReceptionFireworksCanvas, {
  type FireworksHandle,
} from "./ReceptionFireworksCanvas";
import {
  FractalCornerVine,
  FractalRibbonDivider,
  FractalSideFrieze,
} from "./FractalDecor";
import WeddingMusicPlayer, {
  playTempleChime,
  type WeddingMusicHandle,
} from "./WeddingMusicPlayer";
import "./wedding.css";

const PETALS = [
  { left: "5%", size: 18, c1: "#C93B55", c2: "#8E162B", dur: "14s", delay: "0s", drift: "30px" },
  { left: "14%", size: 15, c1: "#E47A8F", c2: "#B33951", dur: "16.5s", delay: "2.4s", drift: "-24px" },
  { left: "26%", size: 20, c1: "#B82942", c2: "#730F21", dur: "13.5s", delay: "5.1s", drift: "26px" },
  { left: "39%", size: 16, c1: "#EC9AA9", c2: "#C44D66", dur: "15.8s", delay: "1.2s", drift: "-28px" },
  { left: "53%", size: 19, c1: "#C93B55", c2: "#8E162B", dur: "14.2s", delay: "3.7s", drift: "22px" },
  { left: "66%", size: 14, c1: "#E47A8F", c2: "#AD2E47", dur: "17s", delay: "6.0s", drift: "-22px" },
  { left: "78%", size: 21, c1: "#B82942", c2: "#730F21", dur: "13.8s", delay: "2.9s", drift: "-30px" },
  { left: "89%", size: 16, c1: "#EC9AA9", c2: "#C44D66", dur: "15.2s", delay: "0.8s", drift: "-20px" },
  { left: "95%", size: 17, c1: "#C93B55", c2: "#8E162B", dur: "14.8s", delay: "4.4s", drift: "-26px" },
];

const REVEAL = {
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.16 },
  transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1] as const },
};

interface LitDiya {
  id: number;
  left: number;
  drift: string;
  toast: string;
}

const BLESSINGS_EN = [
  "Shubh Ashirwad ✦",
  "Sada Khush Raho ✦",
  "Eternal Togetherness ✦",
  "Akhand Saubhagya ✦",
  "Blessings & Joy ✦",
];
const BLESSINGS_HI = [
  "शुभ आशीर्वाद ✦",
  "सदा खुश रहो ✦",
  "अखण्ड सौभाग्य ✦",
  "मंगल कामनाएँ ✦",
  "चिरंजीवी भव ✦",
];

function useCountdown(targetISO: string) {
  const targetMs = useMemo(() => new Date(targetISO).getTime(), [targetISO]);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (now === null) {
    return { days: "--", hours: "--", mins: "--", secs: "--" };
  }

  const diff = Math.max(0, targetMs - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    days: String(days),
    hours: pad(hours),
    mins: pad(mins),
    secs: pad(secs),
  };
}

export default function WeddingInvitation({
  audience,
  initialCopy,
}: {
  audience: WeddingAudience;
  initialCopy?: WeddingCopy;
}) {
  const [locale, setLocale] = useState<WeddingLocale>("en");
  const [showPreloader, setShowPreloader] = useState(true);
  const [doorsOpening, setDoorsOpening] = useState(false);
  const [activeNav, setActiveNav] = useState<string>("story");
  const [copied, setCopied] = useState(false);
  const [litDiyas, setLitDiyas] = useState<LitDiya[]>([]);
  const [diyaTotal, setDiyaTotal] = useState(11);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [pageUrl, setPageUrl] = useState("");
  const musicRef = useRef<WeddingMusicHandle>(null);
  const fireworksRef = useRef<FireworksHandle>(null);

  useEffect(() => {
    setPageUrl(window.location.href);
  }, []);

  const copy: WeddingCopy =
    locale === "hi" ? WEDDING_COPY_HI : initialCopy || WEDDING_COPY_EN;

  const events = useMemo(
    () => getEventsForAudience(audience, copy.events),
    [audience, copy.events],
  );
  const daysWithEvents = useMemo(
    () =>
      copy.days
        .map((day) => ({
          day,
          items: events.filter((e) => e.dayId === day.id),
        }))
        .filter((g) => g.items.length > 0),
    [copy.days, events],
  );

  const countdown = useCountdown(copy.countdownTargetISO);

  const { scrollYProgress: pageProgress } = useScroll();

  // Scroll progress value for celestial mandala chakra behind Itinerary
  const [chakraProgress, setChakraProgress] = useState(0);
  useEffect(() => {
    return pageProgress.on("change", (v) => setChakraProgress(v));
  }, [pageProgress]);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroBgY = useTransform(heroScroll, [0, 1], ["0%", "18%"]);
  const heroBgScale = useTransform(heroScroll, [0, 1], [1.02, 1.12]);
  const heroTextY = useTransform(heroScroll, [0, 1], [0, -56]);
  const heroOpacity = useTransform(heroScroll, [0, 0.85], [1, 0]);

  const blessingRef = useRef<HTMLElement>(null);
  const { scrollYProgress: blessingScroll } = useScroll({
    target: blessingRef,
    offset: ["start end", "end start"],
  });
  const portraitY = useTransform(blessingScroll, [0, 1], [34, -34]);

  const storyRef = useRef<HTMLElement>(null);
  const { scrollYProgress: storyScroll } = useScroll({
    target: storyRef,
    offset: ["start 80%", "end 30%"],
  });
  const roadPathLength = useTransform(storyScroll, [0, 1], [0, 1]);
  const valleyY = useTransform(storyScroll, [0, 1], ["-6%", "6%"]);

  const nightRef = useRef<HTMLElement>(null);
  const { scrollYProgress: nightScroll } = useScroll({
    target: nightRef,
    offset: ["start end", "end start"],
  });
  const nightBgY = useTransform(nightScroll, [0, 1], ["-8%", "8%"]);

  useEffect(() => {
    document.body.style.overflow = showPreloader ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [showPreloader]);

  useEffect(() => {
    const ids = ["story", "prog", "venue", "travel", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveNav(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] },
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [showPreloader]);

  const handleLightDiya = () => {
    if (sfxEnabled) playTempleChime(783.99);
    const id = Date.now() + Math.random();
    const left = 18 + Math.random() * 64;
    const drift = `${Math.round((Math.random() - 0.5) * 60)}px`;
    const list = locale === "hi" ? BLESSINGS_HI : BLESSINGS_EN;
    const toast = list[Math.floor(Math.random() * list.length)];
    setLitDiyas((prev) => [...prev.slice(-10), { id, left, drift, toast }]);
    setDiyaTotal((n) => n + 1);
    // Grand infinite-budget celebration: 2 rockets + twin anar sparkler fountains!
    fireworksRef.current?.launchSalvo(2, true);
    window.setTimeout(() => {
      setLitDiyas((prev) => prev.filter((d) => d.id !== id));
    }, 6000);
  };

  const handleGrandFireworks = () => {
    fireworksRef.current?.launchSalvo(5, true);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // noop
    }
  };

  const shareUrl = pageUrl
    ? `https://wa.me/?text=${encodeURIComponent(
        `${copy.couple.groomFirst} & ${copy.couple.brideFirst} — ${copy.dateRange}\n${pageUrl}`,
      )}`
    : "https://wa.me/";

  const c = copy.couple;

  return (
    <div className="wedding-root" data-locale={locale}>
      {/* Act 0 + 1: Bhagwa Preloader & 3D Carved Hindu Temple Doors */}
      {showPreloader && (
        <WeddingPreloader
          audience={audience}
          copy={copy}
          onOpen={() => {
            setDoorsOpening(true);
            musicRef.current?.start();
          }}
          onComplete={() => setShowPreloader(false)}
        />
      )}

      {/* Top molten bhagwa-gold scroll progress thread */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: pageProgress, transformOrigin: "0% 50%" }}
        className="fixed top-0 inset-x-0 z-50 h-[2.5px] bg-gradient-to-r from-[#c2490a] via-[#f2d27a] to-[#5c0914]"
      />

      {/* Top-Left Bilingual Toggle (EN | हिं) */}
      <div
        role="group"
        aria-label="Language switch"
        className="fixed top-4 left-4 z-50 inline-flex items-center rounded-full border border-[#c4922a]/60 bg-[#fffcf7]/92 p-1 shadow-lg backdrop-blur-md"
      >
        {(["en", "hi"] as const).map((code) => {
          const active = locale === code;
          return (
            <button
              key={code}
              type="button"
              onClick={() => setLocale(code)}
              aria-pressed={active}
              className={`rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                active
                  ? "bg-[#c2490a] text-[#fdf6ec]"
                  : "text-[#5c0914] hover:bg-[#c2490a]/12"
              }`}
            >
              {code === "en" ? "EN" : "हिं"}
            </button>
          );
        })}
      </div>

      {/* Top-Right Single-Song Rotating Lotus Disc */}
      <WeddingMusicPlayer ref={musicRef} musicUrl={copy.musicUrl} />

      {/* Realistic drifting crimson & blush rose petals */}
      {!showPreloader && (
        <div className="w-petals" aria-hidden="true">
          {PETALS.map((p, idx) => (
            <svg
              key={idx}
              className="w-petal"
              width={p.size}
              height={Math.round(p.size * 1.15)}
              viewBox="0 0 24 28"
              fill="none"
              style={
                {
                  left: p.left,
                  "--fall-dur": p.dur,
                  "--fall-delay": p.delay,
                  "--drift": p.drift,
                } as React.CSSProperties
              }
            >
              <defs>
                <radialGradient id={`rp-${idx}`} cx="40%" cy="32%" r="72%">
                  <stop offset="0%" stopColor={p.c1} />
                  <stop offset="100%" stopColor={p.c2} />
                </radialGradient>
              </defs>
              <path
                d="M12 2 C18 2, 23 8, 22 15 C21 21, 16 26, 12 27 C8 26, 3 21, 2 15 C1 8, 6 2, 12 2 Z"
                fill={`url(#rp-${idx})`}
              />
              <path
                d="M12 4 C14.5 9, 14 16, 12 24"
                stroke="#fff"
                strokeOpacity="0.18"
                strokeWidth="0.9"
                strokeLinecap="round"
              />
            </svg>
          ))}
        </div>
      )}

      {/* ============================================================
          ACT 2 — BHAGWA SUNRISE PANORAMA HERO
          ============================================================ */}
      <header
        id="top"
        ref={heroRef}
        className="relative min-h-[100svh] w-full overflow-hidden flex flex-col justify-between bg-[#fdf6ec]"
      >
        <motion.div
          style={{ y: heroBgY, scale: heroBgScale }}
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          <img
            src="/wedding/hero-bhagwa.jpg"
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#fdf6ec]/60 via-transparent to-[#fdf6ec]" />
          <div className="w-lake-shimmer absolute inset-x-0 bottom-[14%] h-[22%] opacity-60 mix-blend-screen" />
        </motion.div>

        <motion.div
          style={{ y: heroTextY, opacity: heroOpacity }}
          className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pt-24 pb-12 text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={doorsOpening || !showPreloader ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.0, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            {copy.topInvocations && copy.topInvocations.length > 0 && (
              <p className="w-deva text-xs sm:text-sm font-medium text-[#9e3604] mb-2 tracking-wide">
                {copy.topInvocations.slice(0, 2).join("  ·  ")}
              </p>
            )}
            <p className="w-deva text-base sm:text-lg font-medium text-[#5c0914] mb-5 tracking-wide">
              {copy.ganeshInvocation}
            </p>

            {audience === "internal" && (
              <span className="w-sc mb-5 rounded-full border border-[#c2490a]/65 bg-[#fffcf7]/92 px-4 py-1 text-[11px] font-medium text-[#9e3604] backdrop-blur-sm">
                {copy.padharoSubtitle}
              </span>
            )}

            <h2 className="w-editorial text-7xl sm:text-8xl md:text-[7.5rem] leading-[0.88] text-[#5c0914] drop-shadow-[0_1px_0_rgba(255,255,255,0.75)]">
              {c.groomFirst}
            </h2>

            <div className="my-3 flex items-center gap-5 w-48 sm:w-64">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#c2490a] to-[#c4922a]" />
              <span className="w-editorial text-2xl sm:text-3xl text-[#c2490a]">
                {copy.wedsLabel}
              </span>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#c2490a] to-[#c4922a]" />
            </div>

            <h2 className="w-editorial text-7xl sm:text-8xl md:text-[7.5rem] leading-[0.88] text-[#5c0914] drop-shadow-[0_1px_0_rgba(255,255,255,0.75)]">
              {c.brideFirst}
            </h2>

            <p className="w-sc mt-7 text-xs sm:text-sm font-semibold text-[#340b08]">
              {copy.weddingDateDisplay}
            </p>
            <p className="mt-1.5 text-lg sm:text-xl font-medium italic text-[#5c0914]/90 px-2">
              {copy.locationShort}
            </p>
          </motion.div>
        </motion.div>

        <motion.div
          style={{ opacity: heroOpacity }}
          className="relative z-10 px-4 pb-24 sm:pb-28 text-center"
        >
          <div className="mx-auto max-w-md rounded-full border border-[#c4922a]/65 bg-[#fffcf7]/94 px-5 py-3.5 shadow-lg backdrop-blur-md">
            <div className="grid grid-cols-4 gap-2 divide-x divide-[#c2490a]/25">
              {[
                { label: locale === "hi" ? "दिन" : "Days", val: countdown.days },
                { label: locale === "hi" ? "घंटे" : "Hrs", val: countdown.hours },
                { label: locale === "hi" ? "मिनट" : "Min", val: countdown.mins },
                { label: locale === "hi" ? "सेकंड" : "Sec", val: countdown.secs },
              ].map((cell) => (
                <div key={cell.label} className="leading-none">
                  <div className="text-2xl sm:text-3xl font-semibold tabular-nums text-[#a83804]">
                    {cell.val}
                  </div>
                  <div className="mt-1.5 text-[11px] font-medium tracking-wide text-[#5c0914]">
                    {cell.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-4 text-base font-medium italic text-[#5c0914]/85">{copy.scrollCue}</p>
          <div className="mt-1 flex justify-center text-[#c2490a]" aria-hidden="true">
            <span className="animate-bounce text-base">↓</span>
          </div>
        </motion.div>
      </header>

      {/* Flowing non-circular L-system fractal divider */}
      <FractalRibbonDivider className="bg-[#fdf6ec]" />

      {/* ============================================================
          ACT 3 — EDITORIAL BLESSING SPREAD (Real Card Families)
          ============================================================ */}
      <section ref={blessingRef} className="relative px-5 py-20 sm:py-28">
        <div className="mx-auto max-w-5xl">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              {...REVEAL}
              className="lg:col-span-7 text-center lg:text-left"
            >
              <p className="w-sc text-[11px] sm:text-xs text-[#c2490a] font-medium mb-3">
                {copy.blessing.eyebrow}
              </p>

              <p className="w-deva whitespace-pre-line text-sm sm:text-base leading-relaxed text-[#5c0914] mb-6">
                {copy.shloka}
              </p>

              <p className="text-lg italic text-[#764438]">
                {copy.blessing.intro}
              </p>
              <h2 className="w-editorial mt-2 text-3xl sm:text-4xl text-[#5c0914] leading-tight">
                {copy.blessing.hostsHeading}
              </h2>
              <p className="mt-3 text-lg sm:text-xl text-[#340b08] leading-relaxed max-w-xl mx-auto lg:mx-0">
                {copy.blessing.body}
              </p>

              {audience === "internal" && (
                <p className="mt-4 inline-block rounded-full border border-[#c2490a]/35 bg-[#c2490a]/10 px-4 py-1 text-sm italic text-[#c2490a]">
                  {copy.blessing.familyEditionNote}
                </p>
              )}

              <div className="mt-10 grid gap-8 sm:grid-cols-2 border-t border-[#c4922a]/40 pt-8">
                <div>
                  <p className="w-editorial text-4xl sm:text-5xl text-[#5c0914]">
                    {c.groomFirst}
                  </p>
                  <p className="w-sc text-[11px] text-[#c2490a] mt-1.5">
                    {c.groomCity}
                  </p>
                  <p className="mt-2 text-base text-[#340b08]">
                    {c.groomRelation}
                  </p>
                  <p className="text-sm italic text-[#764438]">{c.groomNote}</p>
                </div>

                <div>
                  <p className="w-editorial text-4xl sm:text-5xl text-[#5c0914]">
                    {c.brideFirst}
                  </p>
                  <p className="w-sc text-[11px] text-[#c2490a] mt-1.5">
                    {c.brideCity}
                  </p>
                  <p className="mt-2 text-base text-[#340b08]">
                    {c.brideRelation}
                  </p>
                  <p className="text-sm italic text-[#764438]">{c.brideNote}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              style={{ y: portraitY }}
              className="lg:col-span-5 flex flex-col items-center"
            >
              <div className="relative w-full max-w-[330px] sm:max-w-[370px] flex flex-col items-center">
                <div className="relative w-full flex justify-center">
                  <FractalCornerVine position="tl" className="opacity-45" />
                  <FractalCornerVine position="tr" className="opacity-45" />
                  <img
                    src="/wedding/couple-standing.webp"
                    alt="Aditya and Pragati"
                    className="relative z-10 w-full h-auto object-contain drop-shadow-[0_18px_36px_rgba(92,9,20,0.22)]"
                  />
                </div>
                <div className="mt-3 rounded-full border border-[#c4922a]/45 bg-[#fffcf7]/92 px-5 py-1.5 shadow-sm">
                  <p className="w-sc text-[11px] font-medium text-[#c2490a]">
                    {copy.blessing.datePrefix} {copy.weddingDateDisplay}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============================================================
          INTERACTIVE SACRED GEOMETRY — ETERNAL MANDALA
          ============================================================ */}
      <SacredMandalaShowcase locale={locale} />

      {/* ============================================================
          ACT 4 — THE 48 KM SAFFRON ROAD (Nathdwara ↔ Udaipur)
          ============================================================ */}
      <section
        id="story"
        ref={storyRef}
        className="relative overflow-hidden py-24 sm:py-32 scroll-mt-10 bg-[#faf0e0]"
      >
        <motion.div
          style={{ y: valleyY }}
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          <img
            src="/wedding/story-bhagwa.jpg"
            alt=""
            className="h-[115%] w-full object-cover opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#fdf6ec] via-transparent to-[#fdf6ec]" />
        </motion.div>

        <div className="relative z-10 mx-auto max-w-4xl px-5">
          <motion.div {...REVEAL} className="text-center mb-16">
            <p className="w-sc text-[11px] sm:text-xs text-[#c2490a] font-medium mb-2">
              {copy.story.eyebrow}
            </p>
            <h2 className="w-editorial text-5xl sm:text-6xl md:text-7xl text-[#5c0914] leading-tight">
              {copy.story.heading}
            </h2>
            <p className="mt-3 mx-auto max-w-xl text-lg italic text-[#764438]">
              {copy.story.subtitle}
            </p>
          </motion.div>

          <div className="relative">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-4 md:left-1/2 top-0 bottom-0 -translate-x-1/2 h-full w-6"
              viewBox="0 0 24 600"
              preserveAspectRatio="none"
            >
              <line
                x1="12"
                y1="0"
                x2="12"
                y2="600"
                stroke="rgba(194,73,10,0.22)"
                strokeWidth="1.5"
              />
              <motion.line
                x1="12"
                y1="0"
                x2="12"
                y2="600"
                stroke="#c2490a"
                strokeWidth="2.4"
                style={{ pathLength: roadPathLength }}
              />
            </svg>

            <div className="space-y-12 md:space-y-16">
              {copy.story.stops.map((stop, idx) => {
                const isRight = idx % 2 === 1;
                return (
                  <motion.div
                    key={stop.km}
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{
                      duration: 0.68,
                      delay: 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="relative pl-12 md:pl-0 md:grid md:grid-cols-2 md:gap-12 items-center"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute left-4 md:left-1/2 top-6 -translate-x-1/2 h-3.5 w-3.5 rotate-45 border border-[#f2d27a] bg-[#c2490a] shadow-md"
                    />

                    <div
                      className={`w-heirloom-card rounded-sm p-6 sm:p-7 ${
                        isRight ? "md:col-start-2" : "md:col-start-1 md:text-right"
                      }`}
                    >
                      <p className="w-sc text-[11px] text-[#c2490a] font-medium mb-1">
                        {stop.km} · {stop.place}
                      </p>
                      <h3 className="w-editorial text-3xl sm:text-4xl text-[#5c0914] mb-2">
                        {stop.title}
                      </h3>
                      <p className="text-base sm:text-lg text-[#340b08]/90 leading-relaxed">
                        {stop.text}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Flowing non-circular golden fractal transition */}
      <FractalRibbonDivider className="bg-[#fdf6ec]" />

      {/* ============================================================
          ACT 5 — MONUMENTAL EDITORIAL ITINERARY (Pinned Numerals)
          ============================================================ */}
      <section id="prog" className="relative overflow-x-clip px-5 py-20 sm:py-28 scroll-mt-10">
        {/* Non-circular vertical fractal margin friezes (wide screens) */}
        <FractalSideFrieze side="left" />
        <FractalSideFrieze side="right" />
        {/* Giant faint scroll-linked celestial temple chakra watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none sticky top-[12vh] -mb-[76vmin] mx-auto h-[76vmin] w-[76vmin] z-0 opacity-90"
        >
          <SacredMandalaCanvas mode="scroll" progress={chakraProgress} />
        </div>
        <div className="relative z-10 mx-auto max-w-5xl">
          <motion.div {...REVEAL} className="text-center mb-16 sm:mb-20">
            <p className="w-sc text-[11px] sm:text-xs text-[#c2490a] font-medium mb-2">
              {audience === "internal"
                ? copy.programme.eyebrowInternal
                : copy.programme.eyebrowAll}
            </p>
            <h2 className="w-editorial text-5xl sm:text-6xl md:text-7xl text-[#5c0914] leading-tight">
              {copy.programme.heading}
            </h2>
            <MorpankhDivider className="mt-5" />
          </motion.div>

          <div className="space-y-20 sm:space-y-24">
            {daysWithEvents.map(({ day, items }) => (
              <div
                key={day.id}
                className="grid gap-8 md:grid-cols-12 items-start"
              >
                <div className="md:col-span-4 md:sticky md:top-28 border-t md:border-t-0 md:border-r border-[#c4922a]/40 pt-6 md:pt-0 md:pr-8">
                  <div className="flex items-baseline gap-3 md:flex-col md:gap-0">
                    <span className="w-editorial text-7xl sm:text-8xl leading-none text-[#c2490a]">
                      {day.numeral}
                    </span>
                    <span className="w-sc text-xs text-[#5c0914] md:mt-1">
                      {day.month} 2027
                    </span>
                  </div>
                  <h3 className="mt-2 text-xl sm:text-2xl font-medium text-[#340b08]">
                    {day.label}
                  </h3>
                  <p className="w-sc mt-1 text-[11px] text-[#c2490a]">
                    {day.city}
                  </p>
                  {day.note && (
                    <p className="mt-2 text-sm italic text-[#764438]">
                      {day.note}
                    </p>
                  )}
                </div>

                <div className="md:col-span-8 space-y-5">
                  {items.map((ev, idx) => (
                    <motion.article
                      key={ev.id}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.6,
                        delay: Math.min(idx * 0.07, 0.22),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="w-heirloom-card rounded-sm p-6 sm:p-7"
                    >
                      <div className="flex items-start justify-between gap-5">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-3 mb-2">
                            <span className="w-sc text-[11px] text-[#c2490a] font-semibold">
                              {ev.category}
                            </span>
                            <span className="h-1 w-1 rounded-full bg-[#c4922a]/60" />
                            <span className="text-sm font-medium text-[#5c0914]">
                              {ev.time}
                            </span>
                            <span className="text-xs italic text-[#764438]">
                              · {ev.city}
                            </span>
                          </div>

                          <h4 className="w-editorial text-3xl sm:text-4xl text-[#340b08] leading-tight">
                            {ev.title}
                          </h4>

                          {ev.mapUrl ? (
                            <a
                              href={ev.mapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1.5 inline-flex items-center gap-1 text-sm font-medium text-[#c2490a] underline decoration-[#c2490a]/35 underline-offset-4 hover:text-[#5c0914]"
                            >
                              {ev.venue} ↗
                            </a>
                          ) : (
                            <p className="mt-1.5 text-sm text-[#764438]">
                              {ev.venue}
                            </p>
                          )}

                          <p className="mt-3 text-base sm:text-lg text-[#340b08]/88 leading-relaxed">
                            {ev.description}
                          </p>

                          {(ev.dressCode || ev.dressSwatches?.length) && (
                            <div className="mt-4 flex flex-wrap items-center gap-2.5 pt-3 border-t border-[#c4922a]/25">
                              <span className="w-sc text-[11px] text-[#764438]">
                                {copy.programme.dressCodeLabel}
                              </span>
                              {ev.dressSwatches?.map((hex) => (
                                <span
                                  key={hex}
                                  title={hex}
                                  className="h-4 w-4 rounded-full border border-[#340b08]/20 shadow-inner"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                              {ev.dressCode && (
                                <span className="text-sm italic text-[#764438]">
                                  {ev.dressCode}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="hidden sm:flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#c4922a]/40 bg-[#fdf6ec]">
                          <EventIcon icon={ev.icon} />
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {copy.family.baraatNote && (
            <motion.p
              {...REVEAL}
              className="mt-12 mx-auto max-w-2xl rounded-sm border border-[#c2490a]/35 bg-[#fffcf7] px-6 py-4 text-center text-base sm:text-lg italic text-[#5c0914] shadow-sm"
            >
              {copy.family.baraatNote}
            </motion.p>
          )}

          <div className="mt-10 text-center">
            <a
              href={copy.venue.saveTheDateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-sc inline-flex items-center gap-2.5 rounded-full bg-[#c2490a] px-9 py-3.5 text-[11px] text-[#fdf6ec] shadow-xl transition hover:bg-[#5c0914]"
            >
              <span>{copy.programme.saveTheDatesLabel}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      {/* ============================================================
          ACT 6 — NIGHT OF DIYAS (Shree Vallabh Resort, Nathdwara)
          ============================================================ */}
      <section
        id="venue"
        ref={nightRef}
        className="relative min-h-[86svh] overflow-hidden flex items-center justify-center px-5 py-24 scroll-mt-10 bg-[#2a0706] text-[#fdf6ec]"
      >
        <motion.div
          style={{ y: nightBgY }}
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          <img
            src="/wedding/shaadi-mandap.jpg"
            alt=""
            className="h-[118%] w-full object-cover object-center opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#260506]/82 via-[#3a0907]/38 to-[#220405]/88" />
        </motion.div>

        {/* Scroll-triggered physics fireworks, anar fountains, sky lanterns & SFX */}
        <ReceptionFireworksCanvas ref={fireworksRef} soundEnabled={sfxEnabled} />

        {/* Organic golden fractal corner vines */}
        <FractalCornerVine position="tl" dark className="z-10 opacity-45" />
        <FractalCornerVine position="tr" dark className="z-10 opacity-45" />

        {litDiyas.map((d) => (
          <div
            key={d.id}
            className="w-floating-diya z-20 flex flex-col items-center gap-1"
            style={
              {
                left: `${d.left}%`,
                "--diya-drift": d.drift,
              } as React.CSSProperties
            }
            aria-hidden="true"
          >
            <span className="whitespace-nowrap rounded-full border border-[#f2d27a]/40 bg-[#2a0706]/75 px-2.5 py-0.5 text-[11px] font-medium text-[#ffe699] backdrop-blur-xs">
              {d.toast}
            </span>
            <svg width="28" height="34" viewBox="0 0 26 32" fill="none">
              <circle cx="13" cy="11" r="10" fill="#f2d27a" fillOpacity="0.34" />
              <path
                d="M13 3 C16 8, 17 12, 13 17 C9 12, 10 8, 13 3 Z"
                fill="#ffd36a"
              />
              <path
                d="M13 9 C14.5 11.5, 14.5 13.5, 13 16 C11.5 13.5, 11.5 11.5, 13 9 Z"
                fill="#fff9e6"
              />
              <path
                d="M5 20 C7 26, 10 28, 13 28 C16 28, 19 26, 21 20 Z"
                fill="#d47a1a"
              />
            </svg>
          </div>
        ))}

        <motion.div
          {...REVEAL}
          className="relative z-10 mx-auto max-w-2xl text-center"
        >
          <p className="w-sc text-[11px] sm:text-xs text-[#f2d27a] mb-3">
            {copy.venue.eyebrow}
          </p>
          <h2 className="w-editorial text-5xl sm:text-7xl text-[#fdf6ec] leading-tight drop-shadow">
            {copy.venue.heading}
          </h2>
          <p className="mt-3 text-lg sm:text-xl italic text-[#f2d27a]">
            {copy.venue.receptionTime}
          </p>
          <p className="mt-5 text-2xl sm:text-3xl font-medium text-[#fdf6ec]">
            {copy.venue.receptionSpot}
          </p>
          <p className="mt-2 mx-auto max-w-md text-base text-[#fdf6ec]/85">
            {copy.venue.address}
          </p>

          <div className="mt-9 flex flex-col items-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleLightDiya}
                className="w-sc w-seal-pulse inline-flex items-center gap-2.5 rounded-full border border-[#f2d27a] bg-[#c2490a]/92 px-7 py-3.5 text-[11px] font-medium text-[#fdf6ec] backdrop-blur-sm transition hover:bg-[#f2d27a] hover:text-[#340b08] active:scale-95"
              >
                <span aria-hidden="true">🪔</span>
                <span>{copy.venue.lightDiyaLabel}</span>
              </button>
              <button
                type="button"
                onClick={handleGrandFireworks}
                className="w-sc inline-flex items-center gap-2 rounded-full border border-[#ffe699]/80 bg-[#5c0914]/90 px-6 py-3.5 text-[11px] font-medium text-[#ffe699] backdrop-blur-sm transition hover:bg-[#ffe699] hover:text-[#340b08] active:scale-95"
              >
                <span aria-hidden="true">✦</span>
                <span>{locale === "hi" ? "आतिशबाज़ी" : "Fireworks"}</span>
              </button>
              <button
                type="button"
                onClick={() => setSfxEnabled((s) => !s)}
                aria-pressed={sfxEnabled}
                className="w-sc inline-flex items-center gap-1.5 rounded-full border border-[#f2d27a]/55 bg-[#2a0706]/80 px-4 py-3.5 text-[11px] font-medium text-[#f2d27a] backdrop-blur-sm transition hover:border-[#ffe699]"
              >
                <span>
                  {sfxEnabled
                    ? locale === "hi"
                      ? "ध्वनि: चालू"
                      : "SFX: On"
                    : locale === "hi"
                      ? "ध्वनि: बंद"
                      : "SFX: Off"}
                </span>
              </button>
            </div>
            <p className="text-sm italic text-[#f2d27a]/90">
              {copy.venue.diyaHint} · {diyaTotal} {copy.venue.diyaCountLabel}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={copy.venue.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-sc rounded-full border border-[#f2d27a]/75 px-6 py-2.5 text-[11px] text-[#f2d27a] transition hover:bg-[#f2d27a] hover:text-[#340b08]"
            >
              {copy.venue.directionsLabel} ↗
            </a>
            <a
              href={copy.venue.receptionCalendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-sc rounded-full border border-[#fdf6ec]/45 px-6 py-2.5 text-[11px] text-[#fdf6ec] transition hover:border-[#f2d27a] hover:text-[#f2d27a]"
            >
              {copy.venue.calendarLabel} ↗
            </a>
          </div>

          <div className="mt-10">
            <DiyaRow />
          </div>
        </motion.div>
      </section>

      {/* ============================================================
          ACT 7 — TRAVEL, FAMILY DIRECTORY & CONTACTS
          ============================================================ */}
      <section id="travel" className="px-5 py-20 sm:py-24 scroll-mt-10">
        <motion.div {...REVEAL} className="mx-auto max-w-4xl">
          <div className="w-heirloom-card rounded-sm px-6 py-12 sm:px-12 sm:py-16">
            <LotusCorner position="tl" />
            <LotusCorner position="tr" />
            <LotusCorner position="bl" />
            <LotusCorner position="br" />

            <div className="text-center mb-12">
              <p className="w-sc text-[11px] text-[#c2490a] font-medium mb-2">
                {copy.travel.eyebrow}
              </p>
              <h2 className="w-editorial text-5xl sm:text-6xl text-[#5c0914] leading-tight">
                {copy.travel.heading}
              </h2>
              <MorpankhDivider className="mt-4" />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {copy.travel.items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-sm border border-[#c4922a]/32 bg-[#fdf6ec]/80 p-5 sm:p-6"
                >
                  <p className="w-sc text-[11px] text-[#c2490a] font-medium mb-1">
                    {item.mode}
                  </p>
                  <h3 className="w-editorial text-2xl sm:text-3xl text-[#5c0914]">
                    {item.title}
                  </h3>
                  <p className="text-sm font-medium text-[#7a5210] mt-1">
                    {item.subtitle}
                  </p>
                  <p className="text-base text-[#340b08]/85 mt-2 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-9 text-center">
              <a
                href={copy.venue.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-sc inline-flex items-center gap-2 rounded-full border border-[#c2490a]/55 px-7 py-2.5 text-[11px] text-[#c2490a] transition hover:bg-[#c2490a] hover:text-[#fdf6ec]"
              >
                {copy.travel.openMapsLabel} ↗
              </a>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Flowing golden fractal transition & Romantic Seated Couple Finale */}
      <FractalRibbonDivider className="bg-[#fdf6ec]" />

      <div className="px-5 pb-10 flex flex-col items-center">
        <motion.div
          {...REVEAL}
          className="relative max-w-[340px] sm:max-w-[400px] w-full flex flex-col items-center"
        >
          <img
            src="/wedding/couple-seated.webp"
            alt="Aditya and Pragati together"
            loading="lazy"
            className="w-full h-auto object-contain drop-shadow-[0_18px_36px_rgba(92,9,20,0.22)]"
          />
          <p className="w-editorial mt-4 text-2xl sm:text-3xl text-[#5c0914] text-center">
            {c.groomFirst} <span className="text-[#c2490a]">{copy.wedsLabel}</span>{" "}
            {c.brideFirst}
          </p>
        </motion.div>
      </div>

      <section id="contact" className="px-5 pb-16 scroll-mt-10">
        <motion.div {...REVEAL} className="mx-auto max-w-4xl text-center">
          <div className="w-heirloom-card rounded-sm px-6 py-12 sm:px-12 sm:py-16">
            <LotusCorner position="tl" />
            <LotusCorner position="tr" />
            <LotusCorner position="bl" />
            <LotusCorner position="br" />

            <p className="w-sc text-[11px] text-[#c2490a] font-medium mb-2">
              {copy.family.eyebrow}
            </p>
            <h2 className="w-editorial text-4xl sm:text-5xl text-[#5c0914] leading-tight">
              {copy.family.heading}
            </h2>
            <p className="mt-3 mx-auto max-w-xl text-base sm:text-lg text-[#764438] mb-7">
              {copy.family.subtitle}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {copy.contacts.map((contact) => (
                <a
                  key={contact.phone}
                  href={`tel:${contact.tel}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#c2490a] px-5 py-2.5 text-sm text-[#fdf6ec] transition hover:bg-[#5c0914]"
                >
                  <span aria-hidden="true">☎</span>
                  <span>
                    {contact.name} · {contact.phone}
                  </span>
                </a>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-sc rounded-full border border-[#c2490a]/50 px-5 py-2 text-[11px] text-[#c2490a] transition hover:bg-[#c2490a] hover:text-[#fdf6ec]"
              >
                {copy.family.shareWhatsappLabel} ↗
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-sc rounded-full border border-[#c4922a]/55 px-5 py-2 text-[11px] text-[#7a5210] transition hover:bg-[#c4922a] hover:text-[#fffcf7]"
              >
                {copied ? copy.family.copiedLabel : copy.family.copyLinkLabel}
              </button>
            </div>

            {/* Full Family Directory from the printed wedding card */}
            {copy.family.groups && copy.family.groups.length > 0 && (
              <>
                <MorpankhDivider className="my-10" />
                <div className="grid gap-6 text-left sm:grid-cols-2 lg:grid-cols-3">
                  {copy.family.groups.map((grp) => (
                    <div
                      key={grp.title}
                      className="rounded-sm border border-[#c4922a]/25 bg-[#fdf6ec]/70 p-4"
                    >
                      <p className="w-sc text-[11px] font-semibold text-[#c2490a] mb-1.5">
                        : {grp.title} :
                      </p>
                      <p className="text-sm leading-relaxed text-[#340b08]/90">
                        {grp.members}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {(copy.family.balQuote || copy.family.sisterNote) && (
              <div className="mt-10 pt-8 border-t border-[#c4922a]/30 space-y-2">
                {copy.family.balQuote && (
                  <p className="w-deva text-base sm:text-lg text-[#5c0914] font-medium">
                    {copy.family.balQuote}{" "}
                    <span className="text-[#c2490a]">
                      {copy.family.balQuoteNames}
                    </span>
                  </p>
                )}
                {copy.family.sisterNote && (
                  <p className="text-sm italic text-[#764438]">
                    {copy.family.sisterNote}
                  </p>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </section>

      <footer className="px-5 pt-4 pb-28 text-center">
        <p className="w-editorial text-2xl text-[#5c0914]">
          {copy.family.footerFrom}
        </p>
        <p className="text-sm text-[#764438] mt-1 mb-6">
          {copy.family.footerAddress}
        </p>
        <div className="flex justify-center">
          <img
            src="/wedding/ap-crest.webp"
            alt="AP Monogram"
            loading="lazy"
            className="h-24 w-24 object-contain drop-shadow-[0_6px_16px_rgba(194,73,10,0.28)]"
          />
        </div>
      </footer>

      {/* Scroll-Spy Floating Bottom Dock — guaranteed fit on 360px+ phones */}
      <nav
        aria-label="Invitation sections"
        className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 flex w-[calc(100vw-24px)] max-w-md items-center justify-between gap-0.5 rounded-full border border-[#c4922a]/65 bg-[#fffcf7]/96 p-1.5 shadow-2xl backdrop-blur-md"
      >
        {[
          { id: "story", label: copy.nav.story },
          { id: "prog", label: copy.nav.programme },
          { id: "venue", label: copy.nav.venue },
          { id: "travel", label: copy.nav.travel },
          { id: "contact", label: copy.nav.contact },
        ].map((item) => {
          const active = activeNav === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setActiveNav(item.id)}
              className={`flex-1 text-center whitespace-nowrap rounded-full px-2 sm:px-3.5 py-2 text-[11px] font-semibold transition ${
                locale === "en"
                  ? "tracking-[0.04em] sm:tracking-[0.09em] uppercase"
                  : "tracking-normal"
              } ${
                active
                  ? "bg-[#c2490a] text-[#fdf6ec] shadow-sm"
                  : "text-[#340b08] hover:bg-[#c2490a]/12"
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </nav>
    </div>
  );
}
