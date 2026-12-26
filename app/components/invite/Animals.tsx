"use client";

import React from "react";
import { motion } from "framer-motion";

function Lotus() {
  return (
    <svg viewBox="0 0 24 24" className="h-8 w-8 shrink-0 text-[#c4922a]" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <path d="M12 3C14.5 8 14.5 14 12 19 9.5 14 9.5 8 12 3Z" />
      <path d="M4 11c4-2.5 12-2.5 16 0-4 2.5-12 2.5-16 0Z" />
      <circle cx="12" cy="11" r="1.6" fill="currentColor" />
    </svg>
  );
}

const ART = {
  hanuman: { src: "/invite/hanuman.webp", w: 480, h: 514, cls: "h-24 sm:h-32" },
  shiv: { src: "/invite/shiv.webp", w: 408, h: 520, cls: "h-24 sm:h-32" },
  temple: { src: "/invite/temple.webp", w: 640, h: 493, cls: "h-24 sm:h-32" },
};

function Rule() {
  return (
    <div className="mb-2 flex flex-1 items-center gap-2">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#c4922a]" />
      <Lotus />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#c4922a]" />
    </div>
  );
}

function Piece({ kind, from }: { kind: keyof typeof ART; from: "left" | "right" | "up" }) {
  const a = ART[kind];
  return (
    <motion.div
      initial={{ opacity: 0, x: from === "left" ? -70 : from === "right" ? 70 : 0, y: from === "up" ? 40 : 0 }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      className="iv-walk"
    >
      <img src={a.src} width={a.w} height={a.h} alt="" loading="lazy" className={`${a.cls} w-auto`} />
    </motion.div>
  );
}

/** Divider between sections: Hanuman and Shiv flank a lotus rule, or the Shrinathji temple sits in the middle of it. */
export function Frieze({ kind }: { kind: "pair" | "temple" }) {
  return (
    <div className="relative z-[2] mx-auto flex max-w-2xl items-end justify-between gap-2 px-3 py-6" aria-hidden="true">
      {kind === "pair" ? (
        <>
          <Piece kind="hanuman" from="left" />
          <Rule />
          <Piece kind="shiv" from="right" />
        </>
      ) : (
        <>
          <Rule />
          <Piece kind="temple" from="up" />
          <Rule />
        </>
      )}
    </div>
  );
}
