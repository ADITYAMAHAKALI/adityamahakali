"use client";

import React, { useEffect, useState } from "react";
import type { WeddingAudience, WeddingCopy } from "@/lib/wedding-config";
import { MonogramBadge } from "./PichwaiMotifs";
import { playTempleChime } from "./WeddingMusicPlayer";

const PRELOAD_IMAGES = [
  "/wedding/bhagwa-door.jpg",
  "/wedding/hero-bhagwa.jpg",
  "/wedding/couple-portrait.jpg",
  "/wedding/story-bhagwa.jpg",
  "/wedding/reception-courtyard.jpg",
];

const MOTES = [
  { top: "18%", left: "14%", size: 3, md: "8s", ml: "0s", mx: "16px" },
  { top: "30%", left: "82%", size: 2.5, md: "10s", ml: "1.2s", mx: "-18px" },
  { top: "68%", left: "22%", size: 3, md: "9s", ml: "0.7s", mx: "12px" },
  { top: "74%", left: "78%", size: 2, md: "11s", ml: "2s", mx: "-14px" },
  { top: "48%", left: "8%", size: 2, md: "7.5s", ml: "1.5s", mx: "20px" },
  { top: "24%", left: "58%", size: 2.5, md: "9.5s", ml: "0.4s", mx: "-10px" },
];

export default function WeddingPreloader({
  audience,
  copy,
  onOpen,
  onComplete,
}: {
  audience: WeddingAudience;
  copy: WeddingCopy;
  onOpen: () => void;
  onComplete: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "ready" | "opening">("loading");

  useEffect(() => {
    let cancelled = false;
    const total = PRELOAD_IMAGES.length + 1 + (copy.musicUrl ? 1 : 0);
    let done = 0;

    const bump = () => {
      if (cancelled) return;
      done += 1;
      setProgress(Math.min(100, Math.round((done / total) * 100)));
    };

    const loadImage = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.src = src;
        if (img.complete) {
          bump();
          resolve();
          return;
        }
        const finish = () => {
          bump();
          resolve();
        };
        img.addEventListener("load", () => {
          if (typeof img.decode === "function") {
            img.decode().catch(() => {}).finally(finish);
          } else {
            finish();
          }
        });
        img.addEventListener("error", finish);
      });

    const loadFonts = document.fonts
      ? document.fonts.ready.then(bump).catch(bump)
      : Promise.resolve().then(bump);

    const loadAudio = copy.musicUrl
      ? new Promise<void>((resolve) => {
          const a = new Audio(copy.musicUrl);
          a.preload = "metadata";
          const fin = () => {
            bump();
            resolve();
          };
          a.addEventListener("loadedmetadata", fin, { once: true });
          a.addEventListener("error", fin, { once: true });
          window.setTimeout(fin, 1800);
        })
      : Promise.resolve();

    const safety = window.setTimeout(() => {
      if (!cancelled) {
        setProgress(100);
        setPhase("ready");
      }
    }, 4200);

    Promise.all([...PRELOAD_IMAGES.map(loadImage), loadFonts, loadAudio]).then(
      () => {
        window.clearTimeout(safety);
        if (!cancelled) {
          setProgress(100);
          window.setTimeout(() => {
            if (!cancelled) setPhase("ready");
          }, 380);
        }
      },
    );

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
    };
  }, [copy.musicUrl]);

  const handleOpen = () => {
    if (phase !== "ready") return;
    playTempleChime(587.33);
    setPhase("opening");
    onOpen();
    window.setTimeout(onComplete, 1550);
  };

  const statusIdx = progress < 40 ? 0 : progress < 85 ? 1 : 2;
  const statusText = copy.preloaderStatus[statusIdx] || copy.preloaderStatus[0];

  const outerRadius = 72;
  const outerCirc = 2 * Math.PI * outerRadius;
  const ringOffset = outerCirc * (1 - progress / 100);
  const petalsLit = Math.ceil((progress / 100) * 12);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Wedding invitation entrance"
      className={`w-door-stage ${phase === "opening" ? "is-opening" : ""}`}
    >
      {/* Golden saffron sunrise flooding through the parting temple doors */}
      <div className="w-door-light" aria-hidden="true" />

      {/* Symmetrical carved Hindu bhagwa-sandstone & brass double doors (zero stretch) */}
      <div className="w-door-leaf w-door-left" aria-hidden="true">
        <img src="/wedding/bhagwa-door.jpg" alt="" className="w-door-img" />
      </div>
      <div className="w-door-leaf w-door-right" aria-hidden="true">
        <img src="/wedding/bhagwa-door.jpg" alt="" className="w-door-img" />
      </div>

      {/* Deep Bhagwa-Sindoor preloader veil */}
      <div
        className={`w-preloader-veil ${
          phase === "ready"
            ? "is-ready"
            : phase === "opening"
              ? "is-opening"
              : ""
        }`}
        aria-hidden="true"
      />

      {/* Floating golden dust motes */}
      <div
        className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-700 ${
          phase === "opening" ? "opacity-0" : "opacity-100"
        }`}
        aria-hidden="true"
      >
        {MOTES.map((m, i) => (
          <span
            key={i}
            className="w-mote"
            style={
              {
                top: m.top,
                left: m.left,
                width: `${m.size}px`,
                height: `${m.size}px`,
                "--md": m.md,
                "--ml": m.ml,
                "--mx": m.mx,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Centered Sacred Invocation, Unfolding Kesariya Lotus & Open Button */}
      <div
        className={`relative z-20 flex h-full flex-col items-center justify-center px-6 text-center text-[#fdf6ec] transition-all duration-700 ${
          phase === "opening"
            ? "scale-110 opacity-0 pointer-events-none"
            : "scale-100 opacity-100"
        }`}
      >
        <p className="w-deva text-base sm:text-lg font-medium tracking-wide text-[#ffe699] mb-5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
          {copy.ganeshInvocation}
        </p>

        {/* Unfolding 12-petal kesariya-gold lotus synced to real load progress */}
        <div className="relative mb-7 flex h-44 w-44 items-center justify-center">
          <svg
            width="176"
            height="176"
            viewBox="0 0 176 176"
            className="absolute inset-0"
            aria-hidden="true"
          >
            <circle
              cx="88"
              cy="88"
              r={outerRadius}
              fill="rgba(75,14,7,0.52)"
              stroke="rgba(242,210,122,0.28)"
              strokeWidth="1"
            />
            <circle
              cx="88"
              cy="88"
              r={outerRadius}
              fill="none"
              stroke="#f2d27a"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray={outerCirc}
              strokeDashoffset={ringOffset}
              transform="rotate(-90 88 88)"
              style={{ transition: "stroke-dashoffset 0.35s ease" }}
            />
            {Array.from({ length: 12 }).map((_, idx) => {
              const angle = idx * 30;
              const isLit = idx < petalsLit;
              return (
                <path
                  key={idx}
                  d="M88 30 C96 46, 95 62, 88 70 C81 62, 80 46, 88 30 Z"
                  transform={`rotate(${angle} 88 88)`}
                  fill={isLit ? "rgba(240,156,40,0.48)" : "rgba(242,210,122,0.06)"}
                  stroke={isLit ? "#f2d27a" : "rgba(242,210,122,0.25)"}
                  strokeWidth="0.95"
                  style={{
                    transition: "fill 0.45s ease, stroke 0.45s ease",
                  }}
                />
              );
            })}
          </svg>

          <div className="relative z-10">
            <MonogramBadge letters={copy.couple.monogram} size={68} variant="gold" />
          </div>
        </div>

        <h1 className="w-editorial text-5xl sm:text-7xl md:text-8xl leading-none text-[#fffaf0] drop-shadow-[0_3px_18px_rgba(24,3,3,0.9)]">
          {copy.couple.groomFirst}{" "}
          <span className="w-foil text-4xl sm:text-6xl align-middle">&amp;</span>{" "}
          {copy.couple.brideFirst}
        </h1>
        <p className="w-sc mt-4 text-xs sm:text-sm font-medium text-[#ffe699] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          {audience === "internal" ? copy.padharoSubtitle : copy.subtitle}
        </p>
        <p className="mt-2 text-xl sm:text-2xl font-medium text-[#fffaf0] tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          {copy.dateRange}
        </p>

        <div className="mt-9 h-16 flex flex-col items-center justify-center">
          {phase === "loading" ? (
            <div className="flex flex-col items-center gap-2.5">
              <div className="w-48 h-[2px] overflow-hidden rounded-full bg-[#f2d27a]/30">
                <div
                  className="h-full bg-[#ffe699] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-base italic text-[#ffe699] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                {statusText} {progress}%
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleOpen}
              className="w-sc w-seal-pulse inline-flex items-center gap-3 rounded-full border-2 border-[#ffe699] bg-[#5c0914] px-9 py-3.5 text-xs font-semibold text-[#fffaf0] shadow-2xl transition hover:bg-[#c2490a] hover:border-[#fff4c2] active:scale-95"
            >
              <span>{copy.openInvitationLabel}</span>
              <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
