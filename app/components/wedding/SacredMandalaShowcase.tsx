"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import SacredMandalaCanvas, { type MandalaPreset } from "./SacredMandalaCanvas";
import { FractalCornerVine } from "./FractalDecor";
import { playTempleChime } from "./WeddingMusicPlayer";

export default function SacredMandalaShowcase({ locale }: { locale: "en" | "hi" }) {
  const [preset, setPreset] = useState<MandalaPreset>("surya");
  const [pulseKey, setPulseKey] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  // Fire a gentle golden harmonic pulse whenever the guest scrolls over the mandala
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let lastPulse = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          const now = performance.now();
          if (now - lastPulse > 1400) {
            lastPulse = now;
            setPulseKey((k) => k + 1);
          }
        }
      },
      { threshold: 0.42 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const presets: { id: MandalaPreset; labelEn: string; labelHi: string; fold: string }[] = [
    { id: "surya", labelEn: "Surya", labelHi: "सूर्य", fold: "16" },
    { id: "kamala", labelEn: "Kamala", labelHi: "कमल", fold: "12" },
    { id: "chakra", labelEn: "Chakra", labelHi: "चक्र", fold: "24" },
  ];

  const handlePulse = () => {
    playTempleChime(659.25);
    setPulseKey((k) => k + 1);
  };

  return (
    <section
      id="mandala"
      ref={sectionRef}
      className="relative overflow-hidden py-20 sm:py-28 px-5 bg-[#240605] text-[#fdf6ec]"
      style={{
        backgroundImage:
          "radial-gradient(ellipse at 50% 48%, #5e1409 0%, #2d0706 56%, #180303 100%)",
      }}
    >
      {/* Delicate top/bottom antique gold rules */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#f2d27a]/65 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#f2d27a]/65 to-transparent"
      />
      {/* Organic non-circular recursive golden vine corners */}
      <FractalCornerVine position="tl" dark />
      <FractalCornerVine position="tr" dark />
      <FractalCornerVine position="bl" dark />
      <FractalCornerVine position="br" dark />

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="w-sc text-[11px] sm:text-xs text-[#f2d27a] mb-2">
            {locale === "hi"
              ? "अनंत ज्यामिति · शुभ मंडल"
              : "Sacred Geometry · Live Fractal"}
          </p>
          <h2 className="w-editorial text-5xl sm:text-6xl text-[#fdf6ec] leading-tight">
            {locale === "hi" ? "अनंत मंगल चक्र" : "The Eternal Mandala"}
          </h2>
          <p className="mt-2.5 mx-auto max-w-lg text-base sm:text-lg italic text-[#f2d27a]/85">
            {locale === "hi"
              ? "चक्र पर अपनी उंगली घुमाकर स्वर्णिम आकृतियाँ रचें"
              : "Move your finger or cursor across the mandala to sculpt live radial gold symmetry"}
          </p>
        </motion.div>

        {/* Interactive live DPR-crisp fractal mandala canvas */}
        <div className="relative mx-auto mt-8 aspect-square w-full max-w-[540px] overflow-hidden rounded-full border border-[#f2d27a]/28 bg-[radial-gradient(circle_at_50%_50%,rgba(224,106,20,0.14),rgba(24,3,3,0.72)_72%)] shadow-[0_0_90px_-10px_rgba(224,106,20,0.42)]">
          <SacredMandalaCanvas
            mode="showcase"
            preset={preset}
            pulseKey={pulseKey}
          />
          {/* Real sculpted gold AP monogram crest centered in the live fractal mandala */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <img
              src="/wedding/ap-crest.webp"
              alt=""
              className="h-24 w-24 sm:h-28 sm:w-28 object-contain opacity-95 drop-shadow-[0_0_22px_rgba(242,210,122,0.55)]"
            />
          </div>
        </div>

        {/* Preset controls & golden pulse trigger */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          {presets.map((p) => {
            const active = preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPreset(p.id);
                  handlePulse();
                }}
                aria-pressed={active}
                className={`w-sc rounded-full border px-5 py-2 text-[11px] font-medium transition ${
                  active
                    ? "border-[#ffe699] bg-[#c2490a] text-[#fffaf0] shadow-lg"
                    : "border-[#f2d27a]/40 bg-transparent text-[#f2d27a] hover:border-[#ffe699]"
                }`}
              >
                {locale === "hi" ? p.labelHi : p.labelEn} · {p.fold}
              </button>
            );
          })}

          <button
            type="button"
            onClick={handlePulse}
            className="w-sc rounded-full border border-[#ffe699]/80 bg-[#5c0914] px-5 py-2 text-[11px] font-medium text-[#ffe699] transition hover:bg-[#ffe699] hover:text-[#240605] active:scale-95"
          >
            {locale === "hi" ? "स्पंदन ✦" : "Bloom Pulse ✦"}
          </button>
        </div>
      </div>
    </section>
  );
}
