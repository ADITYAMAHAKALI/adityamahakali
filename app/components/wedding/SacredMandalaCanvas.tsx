"use client";

import React, { useEffect, useRef } from "react";

export type MandalaPreset = "surya" | "kamala" | "chakra";

interface SacredMandalaCanvasProps {
  /** "preloader": blooming self-drawing fractal behind AP seal
      "scroll": giant faint scroll-linked celestial chakra watermark
      "showcase": full interactive multi-layer fractal sculpture guests can touch/draw */
  mode: "preloader" | "scroll" | "showcase";
  /** 0..1 progress (used by preloader & scroll modes) */
  progress?: number;
  /** Preset geometry for showcase mode */
  preset?: MandalaPreset;
  /** Increment to trigger a golden radial pulse ripple */
  pulseKey?: number;
  className?: string;
}

const GOLD = "#F2D27A";
const GOLD_BRIGHT = "#FFF2BD";
const BHAGWA = "#E06A14";
const SINDOOR = "#A81F2D";
const MARIGOLD = "#F5A623";

/** Draw a sacred rose/lotus petal curve with radial symmetry */
function drawRoseRing(
  ctx: CanvasRenderingContext2D,
  radius: number,
  petals: number,
  amp: number,
  rotation: number,
  color: string,
  lineWidth: number,
  alpha: number,
  detail = 1,
  t = 0,
) {
  ctx.save();
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;

  const steps = Math.max(180, petals * 24);
  ctx.beginPath();
  for (let i = 0; i <= steps * detail; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const harmonic =
      Math.cos(petals * theta) * amp +
      Math.cos(petals * 2 * theta + t * 0.7) * (amp * 0.24);
    const r = radius + harmonic;
    const x = Math.cos(theta) * r;
    const y = Math.sin(theta) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  if (detail >= 0.999) ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/** Draw recursive interlocking sacred star polygons (Surya / Yantra geometry) */
function drawStarPolygon(
  ctx: CanvasRenderingContext2D,
  radius: number,
  points: number,
  step: number,
  rotation: number,
  color: string,
  lineWidth: number,
  alpha: number,
) {
  ctx.save();
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;

  ctx.beginPath();
  let idx = 0;
  for (let i = 0; i <= points; i++) {
    const a = (idx / points) * Math.PI * 2;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
    idx = (idx + step) % points;
  }
  ctx.stroke();
  ctx.restore();
}

/** Draw recursive branching lotus-fractal tips around a ring */
function drawFractalLotusLayer(
  ctx: CanvasRenderingContext2D,
  baseRadius: number,
  count: number,
  petalLen: number,
  rotation: number,
  depth: number,
  t: number,
  colorA: string,
  colorB: string,
  alpha: number,
) {
  const breathe = 1 + Math.sin(t * 1.1) * 0.04;
  ctx.save();
  ctx.rotate(rotation);

  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.translate(0, -baseRadius);

    // Primary sculpted lotus petal
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = i % 2 === 0 ? colorA : colorB;
    ctx.lineWidth = 1.05;
    const h = petalLen * breathe;
    const w = h * 0.42;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(w, -h * 0.25, w * 0.72, -h * 0.78, 0, -h);
    ctx.bezierCurveTo(-w * 0.72, -h * 0.78, -w, -h * 0.25, 0, 0);
    ctx.stroke();

    // Inner recursive sub-petal vein
    if (depth >= 1) {
      ctx.globalAlpha = alpha * 0.72;
      ctx.strokeStyle = GOLD_BRIGHT;
      ctx.lineWidth = 0.7;
      const sh = h * 0.56;
      const sw = w * 0.48;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.14);
      ctx.bezierCurveTo(sw, -h * 0.34, sw * 0.6, -h * 0.68, 0, -h * 0.14 - sh);
      ctx.bezierCurveTo(-sw * 0.6, -h * 0.68, -sw, -h * 0.34, 0, -h * 0.14);
      ctx.stroke();

      // Tiny blooming fractal buds branching left/right at the crown
      if (depth >= 2) {
        const budLen = h * 0.26;
        for (const sign of [-1, 1]) {
          ctx.save();
          ctx.translate(0, -h * 0.88);
          ctx.rotate(sign * (0.58 + Math.sin(t * 1.4 + i) * 0.08));
          ctx.globalAlpha = alpha * 0.62;
          ctx.strokeStyle = MARIGOLD;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(sign * budLen * 0.35, -budLen * 0.55, 0, -budLen);
          ctx.quadraticCurveTo(-sign * budLen * 0.35, -budLen * 0.55, 0, 0);
          ctx.stroke();
          ctx.restore();
        }
        // Apex bindi pearl
        ctx.fillStyle = GOLD_BRIGHT;
        ctx.globalAlpha = alpha * 0.9;
        ctx.beginPath();
        ctx.arc(0, -h - 3.5, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }
  ctx.restore();
}

/** Golden-angle Fibonacci phyllotaxis dot spiral */
function drawFibonacciSpiral(
  ctx: CanvasRenderingContext2D,
  maxRadius: number,
  dotCount: number,
  rotation: number,
  t: number,
  alpha: number,
) {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  ctx.save();
  ctx.rotate(rotation);
  for (let i = 1; i <= dotCount; i++) {
    const frac = i / dotCount;
    const r = Math.sqrt(frac) * maxRadius;
    const theta = i * goldenAngle;
    const pulse = 0.65 + 0.35 * Math.sin(t * 2.2 - frac * 10);
    const size = (1 + frac * 1.8) * pulse;
    ctx.globalAlpha = alpha * (0.28 + frac * 0.62);
    ctx.fillStyle = i % 3 === 0 ? GOLD_BRIGHT : i % 3 === 1 ? MARIGOLD : BHAGWA;
    ctx.beginPath();
    ctx.arc(Math.cos(theta) * r, Math.sin(theta) * r, size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export default function SacredMandalaCanvas({
  mode,
  progress = 1,
  preset = "surya",
  pulseKey = 0,
  className = "",
}: SacredMandalaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });
  const trailsRef = useRef<
    { x: number; y: number; born: number; color: string }[]
  >([]);
  const pulseRef = useRef<number>(0);
  const lastPulseKeyRef = useRef<number>(pulseKey);
  const visibleRef = useRef<boolean>(true);
  const progressRef = useRef<number>(progress);
  const presetRef = useRef<MandalaPreset>(preset);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    if (pulseKey !== lastPulseKeyRef.current) {
      lastPulseKeyRef.current = pulseKey;
      pulseRef.current = performance.now();
    }
  }, [pulseKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Pause animation off-screen to preserve mobile battery
    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    let rafId = 0;
    const startTime = performance.now();

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!visibleRef.current && mode !== "preloader") return;

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;

      const cx = w / 2;
      const cy = h / 2;
      const minSide = Math.min(w, h);
      const t = prefersReduced ? 0 : (now - startTime) * 0.001;
      const prog = Math.max(0.08, Math.min(1, progressRef.current));

      ctx.clearRect(0, 0, w, h);

      ctx.save();
      ctx.translate(cx, cy);

      if (mode === "preloader") {
        // Dense self-constructing sacred mandala blooming behind the AP seal
        const R = minSide * 0.44;
        const pNorm = prog;

        // Ambient warm golden radial aura
        const aura = ctx.createRadialGradient(0, 0, R * 0.1, 0, 0, R * 1.12);
        aura.addColorStop(0, "rgba(242, 210, 122, 0.22)");
        aura.addColorStop(0.5, "rgba(224, 106, 20, 0.10)");
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, R * 1.12, 0, Math.PI * 2);
        ctx.fill();

        // Layer 1: Inner Fibonacci dot constellation
        drawFibonacciSpiral(ctx, R * 0.36, Math.round(90 * pNorm), t * 0.09, t, 0.72);

        // Layer 2: Interlocking sacred star polygons (Surya geometry)
        if (pNorm > 0.15) {
          drawStarPolygon(ctx, R * 0.56, 12, 5, t * 0.08, GOLD, 0.8, 0.45 * pNorm);
          drawStarPolygon(ctx, R * 0.56, 12, 4, -t * 0.06, MARIGOLD, 0.65, 0.36 * pNorm);
        }

        // Layer 3: Recursive rose interference curves
        drawRoseRing(ctx, R * 0.63, 16, R * 0.065, -t * 0.11, GOLD_BRIGHT, 0.9, 0.58 * pNorm, Math.min(1, pNorm * 1.2), t);
        drawRoseRing(ctx, R * 0.72, 24, R * 0.048, t * 0.07, BHAGWA, 0.95, 0.62 * pNorm, Math.min(1, pNorm * 1.15), -t);

        // Layer 4: Blooming 16-fold recursive lotus-fractal crown
        if (pNorm > 0.3) {
          drawFractalLotusLayer(
            ctx,
            R * 0.46,
            16,
            R * (0.28 + 0.14 * pNorm),
            t * 0.05,
            2,
            t,
            GOLD_BRIGHT,
            MARIGOLD,
            0.78 * ((pNorm - 0.25) / 0.75),
          );
        }

        // Layer 5: Outer celestial bead halo
        ctx.save();
        ctx.rotate(-t * 0.04);
        const beadCount = 48;
        const shown = Math.ceil(beadCount * pNorm);
        for (let i = 0; i < shown; i++) {
          const a = (i / beadCount) * Math.PI * 2;
          ctx.fillStyle = i % 2 === 0 ? GOLD_BRIGHT : MARIGOLD;
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * R * 0.94, Math.sin(a) * R * 0.94, i % 4 === 0 ? 2.4 : 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (mode === "scroll") {
        // Giant celestial scroll-driven watermark chakra
        const R = minSide * 0.48;
        const scrollAngle = prog * Math.PI * 1.35;

        drawStarPolygon(ctx, R * 0.62, 16, 7, scrollAngle * 0.45, "#C4922A", 0.85, 0.14);
        drawRoseRing(ctx, R * 0.74, 16, R * 0.07, -scrollAngle * 0.55, "#C2490A", 0.9, 0.12, 1, t);
        drawRoseRing(ctx, R * 0.88, 24, R * 0.05, scrollAngle * 0.3, "#B88628", 0.75, 0.11, 1, -t);
        drawFractalLotusLayer(
          ctx,
          R * 0.48,
          12,
          R * 0.36,
          scrollAngle * 0.35,
          1,
          t * 0.5,
          "#C4922A",
          "#C2490A",
          0.14,
        );
      } else {
        // "showcase": Full-glory interactive sacred-geometry fractal sculpture!
        const R = minSide * 0.42;
        const modeName = presetRef.current;
        const sym = modeName === "surya" ? 16 : modeName === "kamala" ? 12 : 24;

        // Subtle pointer warp for mesmerizing live depth
        const px = pointerRef.current.active ? pointerRef.current.x - 0.5 : 0;
        const py = pointerRef.current.active ? pointerRef.current.y - 0.5 : 0;
        const warp = Math.hypot(px, py);
        const pointerAngle = Math.atan2(py, px) * 0.12;

        // Central luminous golden core
        const core = ctx.createRadialGradient(0, 0, 2, 0, 0, R * 1.15);
        core.addColorStop(0, "rgba(255, 242, 189, 0.36)");
        core.addColorStop(0.28, "rgba(224, 106, 20, 0.16)");
        core.addColorStop(0.68, "rgba(168, 31, 45, 0.09)");
        core.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(0, 0, R * 1.15, 0, Math.PI * 2);
        ctx.fill();

        // Layer 1: Fibonacci spiral phyllotaxis core
        drawFibonacciSpiral(
          ctx,
          R * (modeName === "chakra" ? 0.54 : 0.38),
          modeName === "chakra" ? 260 : 160,
          t * 0.12 + pointerAngle,
          t,
          0.85,
        );

        // Layer 2: Interlocking Surya / Yantra star polygons
        drawStarPolygon(
          ctx,
          R * (0.58 + warp * 0.08),
          sym,
          modeName === "kamala" ? 5 : modeName === "surya" ? 7 : 11,
          t * 0.09 + pointerAngle,
          GOLD_BRIGHT,
          1.05,
          0.62,
        );
        drawStarPolygon(
          ctx,
          R * (0.7 + warp * 0.06),
          sym,
          modeName === "kamala" ? 4 : modeName === "surya" ? 5 : 7,
          -t * 0.07 - pointerAngle * 0.6,
          BHAGWA,
          0.95,
          0.54,
        );

        // Layer 3: Multi-frequency harmonic rose fractals
        drawRoseRing(ctx, R * 0.44, sym, R * (0.065 + warp * 0.06), t * 0.14, GOLD_BRIGHT, 1.1, 0.72, 1, t);
        drawRoseRing(ctx, R * 0.66, sym * 1.5, R * (0.055 + warp * 0.05), -t * 0.1, MARIGOLD, 1.0, 0.65, 1, -t * 1.2);
        drawRoseRing(ctx, R * 0.86, sym * 2, R * 0.042, t * 0.06, SINDOOR, 1.1, 0.68, 1, t * 0.9);
        drawRoseRing(ctx, R * 0.94, sym, R * 0.036, -t * 0.045, GOLD, 0.85, 0.58, 1, t);

        // Layer 4: Recursive lotus-fractal crowns (2 counter-rotating depths)
        drawFractalLotusLayer(
          ctx,
          R * 0.24,
          sym,
          R * (0.34 + warp * 0.12),
          t * 0.075,
          2,
          t,
          GOLD_BRIGHT,
          BHAGWA,
          0.86,
        );
        drawFractalLotusLayer(
          ctx,
          R * 0.54,
          sym,
          R * (0.36 + warp * 0.1),
          -t * 0.05 + Math.PI / sym,
          2,
          t + 1.4,
          MARIGOLD,
          GOLD,
          0.74,
        );

        // Layer 5: Interactive radial pulse ripple when user taps "Bloom Pulse"
        if (pulseRef.current > 0) {
          const age = (now - pulseRef.current) * 0.001;
          if (age < 1.8) {
            const p = age / 1.8;
            ctx.save();
            ctx.globalAlpha = (1 - p) * 0.85;
            ctx.strokeStyle = GOLD_BRIGHT;
            ctx.lineWidth = 2.4 * (1 - p) + 0.5;
            drawRoseRing(
              ctx,
              R * (0.15 + p * 1.15),
              sym,
              R * 0.08 * (1 - p * 0.5),
              p * Math.PI * 0.5,
              GOLD_BRIGHT,
              2 * (1 - p) + 0.6,
              (1 - p) * 0.9,
              1,
              t,
            );
            ctx.restore();
          }
        }

        // Layer 6: Live user-drawn kaledioscope symmetry trails!
        const trails = trailsRef.current;
        const alive: typeof trails = [];
        for (let i = 0; i < trails.length; i++) {
          const pt = trails[i];
          const age = (now - pt.born) * 0.001;
          if (age > 2.6) continue;
          alive.push(pt);

          const fade = Math.pow(1 - age / 2.6, 1.6);
          const dx = pt.x - cx;
          const dy = pt.y - cy;
          const r = Math.hypot(dx, dy);
          const baseAngle = Math.atan2(dy, dx);

          ctx.fillStyle = pt.color;
          ctx.globalAlpha = fade * 0.92;
          const dotSize = 1.6 + fade * 2.4;

          for (let s = 0; s < sym; s++) {
            const a1 = baseAngle + (s / sym) * Math.PI * 2;
            const a2 = -baseAngle + (s / sym) * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(Math.cos(a1) * r, Math.sin(a1) * r, dotSize, 0, Math.PI * 2);
            ctx.arc(Math.cos(a2) * r, Math.sin(a2) * r, dotSize * 0.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        trailsRef.current = alive;
      }

      ctx.restore();
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [mode]);

  const recordPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    pointerRef.current = {
      x: x / rect.width,
      y: y / rect.height,
      active: true,
    };
    if (mode === "showcase") {
      const palette = [GOLD_BRIGHT, MARIGOLD, BHAGWA];
      trailsRef.current.push({
        x,
        y,
        born: performance.now(),
        color: palette[trailsRef.current.length % palette.length],
      });
      if (trailsRef.current.length > 140) {
        trailsRef.current.shift();
      }
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={mode === "showcase" ? (e) => recordPoint(e.clientX, e.clientY) : undefined}
      onPointerDown={mode === "showcase" ? (e) => recordPoint(e.clientX, e.clientY) : undefined}
      onPointerLeave={
        mode === "showcase"
          ? () => {
              pointerRef.current.active = false;
            }
          : undefined
      }
      aria-hidden={mode !== "showcase"}
      className={`block w-full h-full ${mode === "showcase" ? "touch-none cursor-crosshair" : "pointer-events-none"} ${className}`}
    />
  );
}
