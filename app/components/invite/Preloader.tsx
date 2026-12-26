"use client";

import React, { useEffect, useRef, useState } from "react";
import { MUSIC_URL, playChime } from "./MusicPlayer";
import { UiIcon } from "./Icons";
import type { Lang } from "./i18n";
import { T } from "./i18n";

const IMAGES = [
  "/invite/scene-temple.webp",
  "/invite/scene-shiv.webp",
  "/invite/scene-hanuman.webp",
  "/invite/ap-crest.webp",
  "/invite/couple-seated.webp",
];

const MOTES = [
  { top: "18%", left: "14%", size: 3, md: "8s", ml: "0s", mx: "16px" },
  { top: "30%", left: "82%", size: 2.5, md: "10s", ml: "1.2s", mx: "-18px" },
  { top: "68%", left: "22%", size: 3, md: "9s", ml: "0.7s", mx: "12px" },
  { top: "74%", left: "78%", size: 2, md: "11s", ml: "2s", mx: "-14px" },
  { top: "48%", left: "8%", size: 2, md: "7.5s", ml: "1.5s", mx: "20px" },
  { top: "24%", left: "58%", size: 2.5, md: "9.5s", ml: "0.4s", mx: "-10px" },
];

type Phase = "loading" | "ready" | "spin" | "open" | "cue" | "exit";

function PointerHand() {
  return (
    <svg width="64" height="64" viewBox="0 0 24 24" fill="#fff8e8" stroke="#5c0914" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 14a8 8 0 0 1-8 8" />
      <path d="M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2" />
      <path d="M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1" />
      <path d="M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10" />
      <path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
    </svg>
  );
}

export default function Preloader({
  lang,
  invocation,
  names,
  subtitle,
  dateLine,
  placeLine,
  onOpen,
  onComplete,
}: {
  lang: Lang;
  invocation: string;
  names: [string, string];
  subtitle: string;
  dateLine: string;
  placeLine: string;
  onOpen: () => void;
  onComplete: () => void;
}) {
  const t = T[lang];
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<Phase>("loading");
  const timers = useRef<number[]>([]);

  useEffect(() => {
    let cancelled = false;
    let loaded = 0;
    const total = IMAGES.length + 2;
    const done = () => {
      loaded += 1;
    };

    IMAGES.forEach((src) => {
      const img = new Image();
      img.addEventListener("load", done);
      img.addEventListener("error", done);
      img.src = src;
      if (img.complete) done();
    });
    if (document.fonts) document.fonts.ready.then(done).catch(done);
    else done();
    const a = new Audio(MUSIC_URL);
    a.preload = "metadata";
    a.addEventListener("loadedmetadata", done, { once: true });
    a.addEventListener("error", done, { once: true });

    // The loading screen always runs at least MIN ms, and never longer than MAX ms.
    const MIN = 2200;
    const MAX = 3200;
    const start = performance.now();
    const tick = window.setInterval(() => {
      if (cancelled) return;
      const elapsed = performance.now() - start;
      const timePct = Math.min(100, (elapsed / MIN) * 100);
      const assetPct = elapsed >= MAX ? 100 : (Math.min(loaded, total) / total) * 100;
      const pct = Math.round(Math.min(timePct, assetPct));
      setProgress(pct);
      if (pct >= 100) {
        window.clearInterval(tick);
        setPhase((p) => (p === "loading" ? "ready" : p));
      }
    }, 60);

    const pending = timers.current;
    return () => {
      cancelled = true;
      window.clearInterval(tick);
      pending.forEach((x) => window.clearTimeout(x));
    };
  }, []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const finish = () => {
    timers.current.forEach((x) => window.clearTimeout(x));
    timers.current = [];
    setPhase("exit");
    later(onComplete, 850);
  };

  const open = () => {
    if (phase !== "ready") return;
    playChime(587.33);
    setPhase("spin");
    onOpen();
    later(() => setPhase("open"), 1000);
    later(() => setPhase("cue"), 3000);
    later(finish, 5400);
  };

  const skip = () => {
    if (phase === "open" || phase === "cue") finish();
  };

  const opened = phase === "open" || phase === "cue" || phase === "exit";
  const hi = lang === "hi";

  return (
    <div role="dialog" aria-modal="true" aria-label="Invitation entrance" onClick={skip} className={`iv-stage phase-${phase}`}>
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {MOTES.map((m, i) => (
          <span
            key={i}
            className="iv-mote"
            style={{ top: m.top, left: m.left, width: m.size, height: m.size, "--md": m.md, "--ml": m.ml, "--mx": m.mx } as React.CSSProperties}
          />
        ))}
      </div>

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-[#fdf6ec]">
        <p className="iv-deva mb-3 text-lg font-semibold tracking-wide text-[#ffe699]">{invocation}</p>
        <h1 className={`${hi ? "iv-deva font-bold" : "iv-script"} mb-8 text-5xl leading-none text-[#fffaf0] drop-shadow-[0_3px_18px_rgba(24,3,3,0.9)] sm:text-6xl`}>
          {names[0]}{" "}
          <span className={`iv-foil align-middle ${hi ? "iv-deva text-3xl font-bold" : "text-4xl"}`}>{hi ? "संग" : "&"}</span>{" "}
          {names[1]}
        </h1>

        <button type="button" onClick={open} disabled={phase !== "ready"} aria-label="Open invitation" className="iv-scroll">
          {phase === "ready" && (
            <>
              <span className="iv-tap-ring" aria-hidden="true" />
              <span className="iv-hand" aria-hidden="true">
                <span className="iv-hand-ripple" />
                <PointerHand />
              </span>
            </>
          )}
          <span className="iv-rod" aria-hidden="true" />
          <span className="iv-sheet" aria-hidden="true">
            <span className="iv-sheet-in">
              <img src="/invite/ap-crest.webp" alt="" className="h-16 w-16 object-contain" />
              <span className={`${hi ? "iv-deva" : "iv-sc"} text-[11px] text-[#9e3604]`}>{subtitle}</span>
              <span className={`${hi ? "iv-deva" : ""} text-lg font-semibold leading-snug`}>{dateLine}</span>
              <span className={`${hi ? "iv-deva" : ""} text-sm font-semibold text-[#5c0914]/90`}>{placeLine}</span>
            </span>
          </span>
          <span className="iv-rod" aria-hidden="true" />
          <span className="iv-ribbon" aria-hidden="true" />
        </button>

        <div className="mt-9 flex h-24 flex-col items-center justify-start">
          {phase === "loading" && (
            <div className="flex flex-col items-center gap-2.5">
              <div className="h-[3px] w-44 overflow-hidden rounded-full bg-[#f2d27a]/30">
                <div className="h-full bg-[#ffe699] transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-base font-semibold text-[#ffe699]">{progress}%</p>
            </div>
          )}
          {phase === "ready" && <p className={`${hi ? "iv-deva" : ""} text-lg font-bold text-[#ffe699]`}>{t.tapOpen}</p>}
          {phase === "spin" && <p className={`${hi ? "iv-deva" : ""} text-base font-semibold text-[#ffe699]`}>{t.opening}</p>}
          {opened && (
            <div className={`flex flex-col items-center gap-1 transition-opacity duration-700 ${phase === "open" ? "opacity-0" : "opacity-100"}`}>
              <p className={`${hi ? "iv-deva" : ""} text-lg font-bold text-[#ffe699]`}>{t.scrollRead}</p>
              <UiIcon name="mouse" className="h-6 w-6 text-[#ffe699]" />
              <span className="iv-chev text-[#ffe699]">
                <UiIcon name="chevron" className="h-7 w-7" />
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
