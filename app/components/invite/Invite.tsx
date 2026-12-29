"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import {
  WEDDING_COPY_EN,
  WEDDING_COPY_HI,
  getEventsForAudience,
  type WeddingAudience,
  type WeddingCopy,
} from "@/lib/wedding-config";
import { MusicPlayer, type MusicHandle } from "./MusicPlayer";
import Preloader from "./Preloader";
import { Families, Journey, Programme, Travel } from "./Programme";
import { Frieze } from "./Animals";
import { UiIcon } from "./Icons";
import { FadeUp, SlideIn, Words } from "./motion";
import { T, type Lang } from "./i18n";
import "./invite.css";

const PETALS = [
  { left: "5%", size: 18, c1: "#C93B55", c2: "#8E162B", dur: "14s", delay: "0s", drift: "30px" },
  { left: "16%", size: 15, c1: "#E47A8F", c2: "#B33951", dur: "16.5s", delay: "2.4s", drift: "-24px" },
  { left: "29%", size: 20, c1: "#F2B705", c2: "#E88D1A", dur: "13.5s", delay: "5.1s", drift: "26px" },
  { left: "56%", size: 19, c1: "#F2B705", c2: "#E88D1A", dur: "14.2s", delay: "3.7s", drift: "22px" },
  { left: "81%", size: 21, c1: "#C93B55", c2: "#730F21", dur: "13.8s", delay: "2.9s", drift: "-30px" },
  { left: "93%", size: 16, c1: "#F2B705", c2: "#E88D1A", dur: "15.2s", delay: "0.8s", drift: "-20px" },
];

const btn = "inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[15px] font-bold transition active:scale-95";
const SEQ_EASE = [0.22, 1, 0.36, 1] as const;

function seqItem(delay: number, y = 16, duration = 0.5) {
  return {
    initial: { opacity: 0, y, filter: "blur(5px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration, delay, ease: SEQ_EASE },
  };
}

const COUPLE_IMAGES = {
  seated: {
    src: "/invite/couple-seated.webp",
    style: { left: "-28.5%", top: "18%", width: "170%", height: "auto" },
  },
  standing: {
    src: "/invite/couple-standing.webp",
    style: { left: "-18.9%", top: "6.3%", width: "120%", height: "auto" },
  },
} as const;

function useCountdown(targetISO: string, enabled = true) {
  const target = useMemo(() => new Date(targetISO).getTime(), [targetISO]);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const first = window.setTimeout(() => setNow(Date.now()), 0);
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [target, enabled]);
  if (now === null) return { d: "--", h: "--", m: "--", s: "--" };
  const diff = Math.max(0, target - now);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    d: String(Math.floor(diff / 86400000)),
    h: pad(Math.floor((diff / 3600000) % 24)),
    m: pad(Math.floor((diff / 60000) % 60)),
    s: pad(Math.floor((diff / 1000) % 60)),
  };
}

function Divider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-[#c4922a] ${className}`} aria-hidden="true">
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#c4922a]" />
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M12 3C14.5 8 14.5 14 12 19 9.5 14 9.5 8 12 3Z" />
        <path d="M4 11c4-2.5 12-2.5 16 0-4 2.5-12 2.5-16 0Z" />
        <circle cx="12" cy="11" r="1.6" fill="currentColor" />
      </svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#c4922a]" />
    </div>
  );
}

export default function Invite({
  audience,
  initialCopy,
  defaultLang = "hi",
  hideEvents,
  hideLinks = false,
  patrika = false,
}: {
  audience: WeddingAudience;
  initialCopy?: WeddingCopy;
  defaultLang?: Lang;
  hideEvents?: string[];
  hideLinks?: boolean;
  patrika?: boolean;
}) {
  const [lang, setLang] = useState<Lang>(defaultLang);
  const t = T[lang];
  const hi = lang === "hi";
  const copy: WeddingCopy = hi ? WEDDING_COPY_HI : (initialCopy ?? WEDDING_COPY_EN);
  const other: WeddingCopy = hi ? (initialCopy ?? WEDDING_COPY_EN) : WEDDING_COPY_HI;
  const events = useMemo(
    () => getEventsForAudience(audience, copy.events).filter((e) => !hideEvents?.includes(e.id)),
    [audience, copy.events, hideEvents],
  );
  const internal = audience === "internal";
  const c = copy.couple;

  const [opened, setOpened] = useState(patrika);
  const [showPreloader, setShowPreloader] = useState(!patrika);
  const [showCue, setShowCue] = useState(true);
  const [copied, setCopied] = useState(false);
  const [pageUrl, setPageUrl] = useState("");
  const musicRef = useRef<MusicHandle>(null);
  const receptionEv = copy.events.find((e) => e.id === "reception");
  const receptionDay = WEDDING_COPY_EN.days.find((d) => d.id === receptionEv?.dayId);
  const target = internal || !receptionDay ? copy.countdownTargetISO : `${receptionDay.dateISO}T18:00:00+05:30`;
  const countdown = useCountdown(target, !patrika);
  const coupleImg = patrika ? COUPLE_IMAGES.standing : COUPLE_IMAGES.seated;

  useEffect(() => {
    const id = window.setTimeout(() => setPageUrl(window.location.href), 0);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    document.body.style.overflow = showPreloader ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [showPreloader]);

  const { scrollYProgress: page } = useScroll();
  useMotionValueEvent(page, "change", (v) => setShowCue(v < 0.96));

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroBgY = useTransform(heroScroll, [0, 1], ["0%", "10%"]);
  const heroTextY = useTransform(heroScroll, [0, 1], [0, -50]);
  const heroFade = useTransform(heroScroll, [0, 0.85], [1, 0]);

  const go = opened || !showPreloader;
  const dates = internal ? copy.dateRange : copy.venue.receptionTime.split(" · ")[0];
  const place = internal ? copy.locationShort : `${copy.venue.receptionSpot} · ${receptionEv?.city ?? ""}`;
  const countLabel = internal ? copy.countdownLabel : t.receptionCount;
  const names: [string, string] = [c.groomFirst, c.brideFirst];
  const nameCls = `${hi ? "iv-deva font-bold iv-hindi-names" : "iv-script iv-names"} leading-none text-[#5c0914]`;
  const contacts = copy.contacts;
  const rsvpUrl = `https://wa.me/${contacts[0].tel.replace("+", "")}`;
  const shareUrl = pageUrl
    ? `https://wa.me/?text=${encodeURIComponent(`${c.groomFirst} ${hi ? "संग" : "&"} ${c.brideFirst} — ${copy.dateRange}\n${pageUrl}`)}`
    : "https://wa.me/";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      /* clipboard unavailable */
    }
  };

  const dv = hi ? "iv-deva" : "";

  /** Switching language also updates the address bar, so a copied link opens in the same language. */
  const chooseLang = (code: Lang) => {
    setLang(code);
    const base = window.location.pathname.replace(/\/(en|hi)\/?$/, "").replace(/\/$/, "");
    window.history.replaceState(window.history.state, "", `${base}/${code}${window.location.search}${window.location.hash}`);
    setPageUrl(window.location.href);
  };

  return (
    <div className="iv-root" lang={hi ? "hi" : "en"}>
      {showPreloader && (
        <Preloader
          lang={lang}
          invocation={copy.ganeshInvocation}
          names={names}
          subtitle={internal ? copy.padharoSubtitle : copy.subtitle}
          dateLine={dates}
          placeLine={place}
          onOpen={() => {
            setOpened(true);
            musicRef.current?.start();
          }}
          onComplete={() => setShowPreloader(false)}
        />
      )}

      <motion.div
        aria-hidden="true"
        style={{ scaleX: page, transformOrigin: "0% 50%" }}
        className="fixed inset-x-0 top-0 z-50 h-[3px] bg-gradient-to-r from-[#c2490a] via-[#f2d27a] to-[#5c0914]"
      />
      <MusicPlayer ref={musicRef} autoStart={patrika} />

      <div role="group" aria-label="Language" className="iv-lang">
        {(["en", "hi"] as const).map((code) => (
          <button key={code} type="button" onClick={() => chooseLang(code)} aria-pressed={lang === code} className={lang === code ? "is-on" : ""}>
            {code === "en" ? "EN" : "हिं"}
          </button>
        ))}
      </div>

      {!showPreloader && (
        <div className="iv-petals" aria-hidden="true">
          {PETALS.map((p, i) => (
            <svg
              key={i}
              className="iv-petal"
              width={p.size}
              height={Math.round(p.size * 1.15)}
              viewBox="0 0 24 28"
              style={{ left: p.left, "--fd": p.dur, "--fl": p.delay, "--dr": p.drift } as React.CSSProperties}
            >
              <defs>
                <radialGradient id={`pt-${i}`} cx="40%" cy="32%" r="72%">
                  <stop offset="0%" stopColor={p.c1} />
                  <stop offset="100%" stopColor={p.c2} />
                </radialGradient>
              </defs>
              <path d="M12 2 C18 2, 23 8, 22 15 C21 21, 16 26, 12 27 C8 26, 3 21, 2 15 C1 8, 6 2, 12 2 Z" fill={`url(#pt-${i})`} />
            </svg>
          ))}
        </div>
      )}

      {!showPreloader && showCue && (
        <motion.div
          aria-hidden="true"
          className="iv-cue"
          initial={patrika ? { opacity: 0, y: 12 } : false}
          animate={patrika ? { opacity: 1, y: 0 } : undefined}
          transition={patrika ? { duration: 0.45, delay: 2.35, ease: SEQ_EASE } : undefined}
        >
          <div className="iv-cue-pill">
            <span className={`${dv} text-sm font-bold`}>{t.scroll}</span>
            <span className="iv-chev">
              <UiIcon name="chevron" className="h-6 w-6" />
            </span>
          </div>
        </motion.div>
      )}

      {/* Hero */}
      <header ref={heroRef} className="iv-hero">
        <motion.div style={{ y: heroTextY, opacity: heroFade }} className="iv-hero-body">
          <div className="flex flex-col items-center">
            <motion.p
              initial={{ opacity: 0, y: patrika ? 10 : -12 }}
              animate={go ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: patrika ? 0.45 : 0.8, delay: patrika ? 0.05 : 0.2, ease: SEQ_EASE }}
              className="iv-deva mb-3 text-base font-bold tracking-wide text-[#5c0914]"
            >
              {copy.ganeshInvocation}
            </motion.p>

            <motion.div
              initial={patrika ? { opacity: 0, scale: 0.88, y: 14 } : { opacity: 0, scale: 0.5, rotate: -12 }}
              animate={go ? { opacity: 1, scale: 1, rotate: 0, y: 0 } : {}}
              transition={
                patrika
                  ? { duration: 0.5, delay: 0.25, ease: SEQ_EASE }
                  : { type: "spring", stiffness: 120, damping: 14, delay: 0.4 }
              }
              className="iv-medal mb-3 overflow-hidden rounded-full border-4 border-[#c4922a] bg-[#fff8e8] ring-4 ring-[#fffcf7]/80"
              style={{ boxShadow: "0 14px 34px -10px rgba(92,9,20,0.55)" }}
            >
              <div className="relative h-full w-full">
                <img
                  src={coupleImg.src}
                  alt={`${c.groomFirst} ${hi ? "संग" : "&"} ${c.brideFirst}`}
                  className="absolute max-w-none"
                  style={coupleImg.style}
                />
              </div>
            </motion.div>

            <h1 className="flex items-center justify-center gap-2 whitespace-nowrap sm:gap-4">
              <motion.span
                initial={patrika ? { opacity: 0, y: 14, filter: "blur(5px)" } : { opacity: 0, x: -60, filter: "blur(8px)" }}
                animate={go ? { opacity: 1, x: 0, y: 0, filter: "blur(0px)" } : {}}
                transition={{ duration: patrika ? 0.5 : 1, delay: patrika ? 0.48 : 0.9, ease: SEQ_EASE }}
                className={nameCls}
              >
                {names[0]}
              </motion.span>
              <motion.img
                initial={patrika ? { opacity: 0, scale: 0.85, y: 10 } : { opacity: 0, scale: 0.2, rotate: -90 }}
                animate={go ? { opacity: 1, scale: 1, rotate: 0, y: 0 } : {}}
                transition={
                  patrika
                    ? { duration: 0.45, delay: 0.5, ease: SEQ_EASE }
                    : { type: "spring", stiffness: 140, damping: 12, delay: 1.2 }
                }
                src="/invite/ap-crest.webp"
                alt="&"
                className="h-12 w-12 object-contain sm:h-16 sm:w-16"
              />
              <motion.span
                initial={patrika ? { opacity: 0, y: 14, filter: "blur(5px)" } : { opacity: 0, x: 60, filter: "blur(8px)" }}
                animate={go ? { opacity: 1, x: 0, y: 0, filter: "blur(0px)" } : {}}
                transition={{ duration: patrika ? 0.5 : 1, delay: patrika ? 0.52 : 0.9, ease: SEQ_EASE }}
                className={nameCls}
              >
                {names[1]}
              </motion.span>
            </h1>

            {!patrika && (
              <>
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={go ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.8, delay: 1.6 }}
                  className={`${hi ? "iv-deva font-bold" : "iv-sc"} mt-5 text-[#2b0a07]`}
                >
                  {dates}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={go ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.8, delay: 2 }}
                  className="mt-4 w-full max-w-xs rounded-2xl border-2 border-[#c4922a] bg-[#fffcf7] px-4 py-2 shadow-lg"
                >
                  <div className="grid grid-cols-4 gap-1 divide-x divide-[#c2490a]/30">
                    {[
                      [t.units[0], countdown.d],
                      [t.units[1], countdown.h],
                      [t.units[2], countdown.m],
                      [t.units[3], countdown.s],
                    ].map(([label, val]) => (
                      <div key={label} className="leading-none">
                        <div className="text-xl font-bold tabular-nums text-[#a83804]">{val}</div>
                        <div className={`${dv} mt-1 text-[11px] font-bold text-[#5c0914]`}>{label}</div>
                      </div>
                    ))}
                  </div>
                  <p className={`${dv} mt-1.5 border-t border-[#c4922a]/40 pt-1.5 text-xs font-bold text-[#5c0914]`}>{countLabel}</p>
                </motion.div>
              </>
            )}
          </div>
        </motion.div>
        <motion.div
          style={{ y: heroBgY }}
          className="iv-scene"
          aria-hidden="true"
          initial={patrika ? { opacity: 0, y: 18 } : false}
          animate={patrika ? { opacity: 1, y: 0 } : undefined}
          transition={patrika ? { duration: 0.55, delay: 0.72, ease: SEQ_EASE } : undefined}
        >
          <span className="iv-scene-ground" />
          <img src="/invite/scene-shiv.webp" alt="" className="iv-piece iv-shiv" width={520} height={663} />
          <img src="/invite/scene-hanuman.webp" alt="" className="iv-piece iv-hanuman" width={640} height={686} />
          <img src="/invite/scene-temple.webp" alt="" className="iv-piece iv-temple" width={880} height={684} />
        </motion.div>
      </header>

      <motion.div
        className="iv-rod-h"
        aria-hidden="true"
        initial={patrika ? { opacity: 0 } : false}
        animate={patrika ? { opacity: 1 } : undefined}
        transition={patrika ? { duration: 0.35, delay: 0.92, ease: SEQ_EASE } : undefined}
      />

      <div className="iv-parchment relative">
        {/* Blessing */}
        <section className="relative z-[2] px-5 pb-10 pt-14">
          {patrika ? (
            <div className="mx-auto max-w-2xl space-y-6 text-center">
              {copy.topInvocations && copy.topInvocations.length > 0 && (
                <motion.div {...seqItem(1.06)} className="iv-deva space-y-1 text-sm font-bold leading-relaxed text-[#9e3604]">
                  {[0, 2].map((i) => (
                    <p key={i}>{copy.topInvocations!.slice(i, i + 2).join("   ")}</p>
                  ))}
                </motion.div>
              )}
              <motion.p
                {...seqItem(1.24)}
                className="iv-deva whitespace-pre-line text-sm font-semibold leading-relaxed text-[#5c0914] sm:text-base"
              >
                {copy.shloka}
              </motion.p>
              <div className="space-y-3">
                <motion.p {...seqItem(1.42)} className={`${dv} whitespace-pre-line text-lg font-semibold text-[#5a2e25]`}>
                  {copy.blessing.intro}
                </motion.p>
                <motion.h2
                  {...seqItem(1.6)}
                  className={`${hi ? "iv-deva font-bold" : "iv-script"} text-2xl leading-tight text-[#5c0914] sm:text-4xl`}
                >
                  {copy.blessing.hostsHeading}
                </motion.h2>
                <motion.p
                  {...seqItem(1.78)}
                  className={`${dv} mx-auto max-w-xl text-lg font-semibold leading-relaxed text-[#2b0a07]`}
                >
                  {copy.blessing.body}
                </motion.p>
              </div>

              <div className="space-y-6 pt-2">
                <motion.div {...seqItem(1.94)} className="space-y-1">
                  <p className={`${hi ? "iv-deva font-bold" : "iv-script"} text-6xl leading-tight text-[#5c0914] sm:text-7xl`}>{c.groomFirst}</p>
                  <p className={`${dv} text-base font-semibold text-[#2b0a07]`}>{c.groomRelation}</p>
                </motion.div>
                <motion.p {...seqItem(2.08)} className={`${hi ? "iv-deva font-bold" : "iv-script"} text-3xl text-[#c2490a]`}>
                  {copy.wedsLabel}
                </motion.p>
                <motion.div {...seqItem(2.22)} className="space-y-1">
                  <p className={`${hi ? "iv-deva font-bold" : "iv-script"} text-6xl leading-tight text-[#5c0914] sm:text-7xl`}>{c.brideFirst}</p>
                  <p className={`${dv} text-base font-semibold text-[#2b0a07]`}>{c.brideRelation}</p>
                </motion.div>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-2xl space-y-6 text-center">
              {copy.topInvocations && copy.topInvocations.length > 0 && (
                <FadeUp>
                  <div className="iv-deva space-y-1 text-sm font-bold leading-relaxed text-[#9e3604]">
                    {[0, 2].map((i) => (
                      <p key={i}>{copy.topInvocations!.slice(i, i + 2).join("   ")}</p>
                    ))}
                  </div>
                </FadeUp>
              )}
              <FadeUp>
                <p className="iv-deva whitespace-pre-line text-sm font-semibold leading-relaxed text-[#5c0914] sm:text-base">{copy.shloka}</p>
              </FadeUp>
              <div className="space-y-3">
                <FadeUp>
                  <p className={`${dv} whitespace-pre-line text-lg font-semibold text-[#5a2e25]`}>{copy.blessing.intro}</p>
                </FadeUp>
                <Words
                  key={`h${lang}`}
                  text={copy.blessing.hostsHeading}
                  className={`${hi ? "iv-deva font-bold" : "iv-script"} text-2xl leading-tight text-[#5c0914] sm:text-4xl`}
                />
                <FadeUp delay={0.1}>
                  <p className={`${dv} mx-auto max-w-xl text-lg font-semibold leading-relaxed text-[#2b0a07]`}>{copy.blessing.body}</p>
                </FadeUp>
              </div>

              <div className="space-y-6 pt-2">
                <SlideIn from="left" className="space-y-1">
                  <p className={`${hi ? "iv-deva font-bold" : "iv-script"} text-6xl leading-tight text-[#5c0914] sm:text-7xl`}>{c.groomFirst}</p>
                  <p className={`${dv} text-base font-semibold text-[#2b0a07]`}>{c.groomRelation}</p>
                </SlideIn>
                <FadeUp>
                  <p className={`${hi ? "iv-deva font-bold" : "iv-script"} text-3xl text-[#c2490a]`}>{copy.wedsLabel}</p>
                </FadeUp>
                <SlideIn from="right" className="space-y-1">
                  <p className={`${hi ? "iv-deva font-bold" : "iv-script"} text-6xl leading-tight text-[#5c0914] sm:text-7xl`}>{c.brideFirst}</p>
                  <p className={`${dv} text-base font-semibold text-[#2b0a07]`}>{c.brideRelation}</p>
                </SlideIn>
              </div>
            </div>
          )}
        </section>

        <Frieze kind="pair" />

        <Programme
          hideLinks={hideLinks}
          hideWeekStrip={patrika}
          verticalReveal={patrika}
          lang={lang}
          copy={copy}
          other={other}
          events={events}
          eyebrow={
            patrika
              ? copy.programme.eyebrowInternal.split(" · ")[0]
              : internal
                ? copy.programme.eyebrowInternal
                : copy.programme.eyebrowAll
          }
        />

        {internal && !hideEvents?.length && <Journey copy={copy} lang={lang} />}

        {internal && !patrika && <Travel copy={copy} lang={lang} hideLinks={hideLinks} />}

        {/* Venue & contact */}
        <section id="venue" className="relative z-[2] px-4 pb-10 sm:px-5">
          <FadeUp className="mx-auto max-w-2xl text-center">
            <div className="iv-card rounded-sm px-6 py-10 sm:px-12">
              <p className={`${hi ? "iv-deva font-bold" : "iv-sc"} mb-2 text-[#c2490a]`}>{copy.venue.eyebrow}</p>
              <h2 className={`${hi ? "iv-deva font-bold" : "iv-script"} text-4xl leading-tight text-[#5c0914] sm:text-5xl`}>{copy.venue.heading}</h2>
              <p className={`${dv} mt-2 text-lg font-semibold text-[#5a2e25]`}>{copy.venue.receptionTime}</p>
              <p className={`${dv} mt-3 text-2xl font-bold text-[#2b0a07]`}>{copy.venue.receptionSpot}</p>
              <p className={`${dv} mt-1 text-base font-medium text-[#5a2e25]`}>{copy.venue.address}</p>
              {!hideLinks && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <a href={copy.venue.mapUrl} target="_blank" rel="noopener noreferrer" className={`${btn} ${dv} border-2 border-[#c2490a] text-[#c2490a]`}>
                  <UiIcon name="map" />
                  {copy.venue.directionsLabel}
                </a>
                <a href={copy.venue.receptionCalendarUrl} target="_blank" rel="noopener noreferrer" className={`${btn} ${dv} bg-[#c2490a] text-[#fdf6ec]`}>
                  <UiIcon name="calendar" />
                  {copy.venue.calendarLabel}
                </a>
              </div>
              )}

              <div className="mt-9 border-t-2 border-[#c4922a]/35 pt-7">
                <p className={`${hi ? "iv-deva font-bold" : "iv-sc"} mb-2 text-[#c2490a]`}>{copy.family.eyebrow}</p>
                <p className={`${hi ? "iv-deva font-bold" : "iv-script"} text-3xl text-[#5c0914] sm:text-4xl`}>{copy.family.heading}</p>
                <p className={`${dv} mt-2 text-base font-medium text-[#5a2e25]`}>{copy.family.subtitle}</p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <a href={rsvpUrl} target="_blank" rel="noopener noreferrer" className={`${btn} ${dv} bg-[#1f8a4c] text-white shadow-lg`}>
                    <UiIcon name="whatsapp" />
                    {t.whatsapp}
                  </a>
                  {contacts.map((ct) => (
                    <a key={ct.tel} href={`tel:${ct.tel}`} className={`${btn} border-2 border-[#c2490a] text-[#c2490a]`}>
                      <UiIcon name="phone" />
                      {ct.phone}
                    </a>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                  <a href={shareUrl} target="_blank" rel="noopener noreferrer" className={`${btn} ${dv} border-2 border-[#c4922a] text-[#7a5210]`}>
                    <UiIcon name="share" />
                    {copy.family.shareWhatsappLabel || t.share}
                  </a>
                  <button type="button" onClick={copyLink} className={`${btn} ${dv} border-2 border-[#c4922a] text-[#7a5210]`}>
                    <UiIcon name="link" />
                    {copied ? copy.family.copiedLabel || t.copied : copy.family.copyLinkLabel || t.copyLink}
                  </button>
                </div>
              </div>
            </div>
          </FadeUp>
        </section>

        <Families copy={copy} lang={lang} />

        <Frieze kind="temple" />

        <footer className="flex flex-col items-center px-5 pb-20 pt-2 text-center">
          <img src="/invite/ap-crest.webp" alt="AP monogram" loading="lazy" className="h-24 w-24 object-contain" />
          <p className={`${hi ? "iv-deva font-bold" : "iv-script"} mt-3 text-2xl text-[#5c0914]`}>{copy.family.footerFrom}</p>
          <p className={`${dv} mt-1 text-sm font-medium text-[#5a2e25]`}>{copy.family.footerAddress}</p>
        </footer>
      </div>
    </div>
  );
}
