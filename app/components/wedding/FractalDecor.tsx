"use client";

import React from "react";
import { motion } from "framer-motion";

/**
 * Flowing, non-circular golden L-system branching vine & harmonic wave fractal.
 * Designed to weave naturally between sections like living heirloom zari ink.
 */
export function FractalRibbonDivider({
  dark = false,
  className = "",
}: {
  dark?: boolean;
  className?: string;
}) {
  const strokeMain = dark ? "#F2D27A" : "#C4922A";
  const strokeAccent = dark ? "#FFAA4C" : "#C2490A";

  // Symmetric harmonic wave path across 800x64
  const buildWave = (amp: number, freq: number, phase: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const x = (i / 160) * 800;
      // Taper amplitude to 0 at edges & blossom gently at center
      const env = Math.sin((i / 160) * Math.PI);
      const y =
        32 +
        Math.sin((i / 160) * Math.PI * 2 * freq + phase) * amp * env +
        Math.cos((i / 160) * Math.PI * 2 * freq * 2.5) * (amp * 0.28) * env;
      pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  // Recursive horizontal branching tendrils radiating left & right from center
  const branches: string[] = [];
  const spawn = (
    x: number,
    y: number,
    dir: number,
    len: number,
    depth: number,
    tilt: number,
  ) => {
    if (depth <= 0 || len < 5) return;
    const x2 = x + Math.cos(tilt) * len * dir;
    const y2 = y + Math.sin(tilt) * len;
    branches.push(
      `M${x.toFixed(1)},${y.toFixed(1)} Q${((x + x2) / 2).toFixed(1)},${(
        y -
        Math.sin(tilt) * len * 0.45
      ).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`,
    );
    if (depth > 1) {
      spawn(x2, y2, dir, len * 0.68, depth - 1, tilt + 0.48);
      spawn(x2, y2, dir, len * 0.68, depth - 1, tilt - 0.48);
    }
  };
  for (const dir of [-1, 1]) {
    spawn(400, 32, dir, 48, 3, 0.24);
    spawn(400, 32, dir, 48, 3, -0.24);
    spawn(400, 32, dir, 72, 2, 0.0);
  }

  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden py-4 select-none ${className}`}
    >
      <svg
        viewBox="0 0 800 64"
        className="mx-auto block h-12 sm:h-16 w-full max-w-4xl"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Flowing harmonic interference waves */}
        <motion.path
          d={buildWave(16, 4, 0)}
          stroke={strokeMain}
          strokeOpacity={dark ? 0.52 : 0.42}
          strokeWidth="0.95"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.path
          d={buildWave(11, 6, Math.PI / 2)}
          stroke={strokeAccent}
          strokeOpacity={dark ? 0.45 : 0.34}
          strokeWidth="0.8"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Recursive L-system fractal filigree radiating from center */}
        {branches.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            stroke={i % 2 === 0 ? strokeMain : strokeAccent}
            strokeWidth={i % 3 === 0 ? 1.1 : 0.72}
            strokeOpacity={dark ? 0.72 : 0.55}
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: 1.0,
              delay: 0.1 + (i % 8) * 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        ))}

        {/* Center sacred diamond blossom */}
        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          style={{ transformOrigin: "400px 32px" }}
        >
          <path
            d="M400 18 L407 32 L400 46 L393 32 Z"
            fill={dark ? "#E06A14" : "#C2490A"}
            stroke={strokeMain}
            strokeWidth="1.2"
          />
          <circle cx="400" cy="32" r="2.8" fill={dark ? "#FFF2BD" : "#F2D27A"} />
        </motion.g>
      </svg>
    </div>
  );
}

/**
 * Corner recursive L-system golden fractal flourish — organic, non-circular,
 * used on cards & courtyard bands so the entire invite shares one art language.
 */
export function FractalCornerVine({
  position,
  dark = false,
  className = "",
}: {
  position: "tl" | "tr" | "bl" | "br";
  dark?: boolean;
  className?: string;
}) {
  const stroke = dark ? "#F2D27A" : "#C4922A";
  const accent = dark ? "#FF9B38" : "#C2490A";
  const paths: string[] = [];

  const grow = (
    x: number,
    y: number,
    angle: number,
    len: number,
    depth: number,
  ) => {
    if (depth === 0 || len < 3) return;
    const x2 = x + Math.cos(angle) * len;
    const y2 = y + Math.sin(angle) * len;
    paths.push(`M${x.toFixed(1)},${y.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`);
    grow(x2, y2, angle + 0.44, len * 0.72, depth - 1);
    grow(x2, y2, angle - 0.36, len * 0.72, depth - 1);
  };

  grow(8, 8, Math.PI / 4, 24, 4);
  grow(8, 8, 0.14, 26, 3);
  grow(8, 8, Math.PI / 2 - 0.14, 26, 3);

  const rotateMap = {
    tl: "rotate(0deg)",
    tr: "scale(-1, 1)",
    bl: "scale(1, -1)",
    br: "scale(-1, -1)",
  };
  const posMap = {
    tl: "top-2 left-2",
    tr: "top-2 right-2",
    bl: "bottom-2 left-2",
    br: "bottom-2 right-2",
  };

  return (
    <svg
      aria-hidden="true"
      width="84"
      height="84"
      viewBox="0 0 84 84"
      fill="none"
      className={`pointer-events-none absolute ${posMap[position]} opacity-65 ${className}`}
      style={{ transform: rotateMap[position] }}
    >
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          stroke={i % 3 === 0 ? accent : stroke}
          strokeWidth={i < 3 ? 1.1 : 0.65}
          strokeLinecap="round"
        />
      ))}
      <circle cx="8" cy="8" r="2.6" fill={accent} />
      <circle cx="8" cy="8" r="1.1" fill="#FFF2BD" />
    </svg>
  );
}

/**
 * Vertical non-circular fractal edge ornament for wide desktop margins
 * inside the Itinerary — gives a museum-printed gold manuscript feel.
 */
export function FractalSideFrieze({ side }: { side: "left" | "right" }) {
  const segs: string[] = [];
  for (let i = 0; i < 14; i++) {
    const y = i * 64;
    const xBase = side === "left" ? 8 : 48;
    const dir = side === "left" ? 1 : -1;
    segs.push(
      `M${xBase},${y} Q${xBase + dir * 24},${y + 16} ${xBase + dir * 10},${y + 32} Q${xBase + dir * 30},${y + 48} ${xBase},${y + 64}`,
    );
    segs.push(
      `M${xBase + dir * 10},${y + 32} L${xBase + dir * 34},${y + 22}`,
    );
    segs.push(
      `M${xBase + dir * 10},${y + 32} L${xBase + dir * 30},${y + 44}`,
    );
  }

  return (
    <svg
      aria-hidden="true"
      width="56"
      height="896"
      viewBox="0 0 56 896"
      fill="none"
      className={`pointer-events-none hidden xl:block absolute top-24 ${
        side === "left" ? "left-4" : "right-4"
      } opacity-35`}
    >
      {segs.map((d, i) => (
        <path
          key={i}
          d={d}
          stroke={i % 3 === 0 ? "#C2490A" : "#C4922A"}
          strokeWidth={i % 3 === 0 ? 1.1 : 0.7}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
