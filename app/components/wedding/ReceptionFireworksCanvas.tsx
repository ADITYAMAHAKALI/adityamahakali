"use client";

import React, {
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";

export interface FireworksHandle {
  /** Launch a celebratory multi-rocket volley (e.g. on Light a Diya or button click) */
  launchSalvo: (count?: number, includeAnar?: boolean) => void;
  /** Fire an extra bright golden courtyard fountain (anar) burst */
  triggerAnar: () => void;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  drag: number;
  sparkle?: boolean;
}

interface Lantern {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  alpha: number;
}

// Strict sacred bhagwa / marigold / sindoor / temple-gold palette (ZERO green)
const FIREWORK_PALETTES = [
  ["#FFF4C4", "#F2D27A", "#E06A14"],
  ["#FFE082", "#FF9800", "#C2490A"],
  ["#FFF0D1", "#FF6B6B", "#A81F2D"],
  ["#FFF6DC", "#F5A623", "#D45208"],
  ["#FFD7A8", "#FF8C42", "#7C141F"],
];

let sharedAudioCtx: AudioContext | null = null;
function getAudioCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!sharedAudioCtx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      sharedAudioCtx = new AC();
    }
    if (sharedAudioCtx.state === "suspended") {
      void sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/** Synthesize a rising firework whistle */
function playWhistle() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520 + Math.random() * 140, now);
    osc.frequency.exponentialRampToValueAtTime(1480 + Math.random() * 240, now + 0.55);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.032, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.62);
  } catch {
    // ignore autoplay blocks
  }
}

/** Synthesize a warm celebratory boom + delicate crackle tail */
function playBurst() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;

    // 1) Low muffled festival thump
    const thump = ctx.createOscillator();
    const tg = ctx.createGain();
    thump.type = "triangle";
    thump.frequency.setValueAtTime(125 + Math.random() * 25, now);
    thump.frequency.exponentialRampToValueAtTime(34, now + 0.38);
    tg.gain.setValueAtTime(0.18, now);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    thump.connect(tg);
    tg.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.44);

    // 2) Filtered noise crackle burst
    const len = Math.floor(ctx.sampleRate * 0.55);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, 2.2);
      const crack = i > len * 0.16 && Math.random() > 0.965 ? 1.8 : 0.4;
      data[i] = (Math.random() * 2 - 1) * env * crack;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1100 + Math.random() * 500, now);
    filter.Q.setValueAtTime(0.65, now);

    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.14, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

    noise.connect(filter);
    filter.connect(ng);
    ng.connect(ctx.destination);
    noise.start(now);
  } catch {
    // ignore
  }
}

/** Synthesize a crisp brief anar / phuljhari sparkle fizz */
function playSparkleFizz() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.7);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * (Math.random() > 0.85 ? 1 : 0.2);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(2600, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.07, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

    src.connect(hp);
    hp.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  } catch {
    // ignore
  }
}

/**
 * Over-the-top 60fps royal wedding fireworks, courtyard anar fountains,
 * rising sky lanterns & synthesized firework sound effects.
 */
const ReceptionFireworksCanvas = React.forwardRef<
  FireworksHandle,
  { soundEnabled: boolean; autoLaunch?: boolean }
>(function ReceptionFireworksCanvas({ soundEnabled, autoLaunch = true }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const soundRef = useRef(soundEnabled);
  const rocketsRef = useRef<Rocket[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const lanternsRef = useRef<Lantern[]>([]);
  const visibleRef = useRef(false);
  const autoFiredRef = useRef(false);
  const lastAmbientRef = useRef(0);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  const spawnRocket = (startX?: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w < 10 || h < 10) return;

    const palette =
      FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    const x = startX ?? w * (0.14 + Math.random() * 0.72);
    const targetY = h * (0.14 + Math.random() * 0.3);
    rocketsRef.current.push({
      x,
      y: h * 0.96,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(6.8 + Math.random() * 2.8),
      targetY,
      color: palette[0],
      trail: [],
    });
    if (soundRef.current) playWhistle();
  };

  const spawnBurst = (x: number, y: number) => {
    const palette =
      FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    const count = 48 + Math.floor(Math.random() * 28);

    // Outer chrysanthemum ring
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const spd = 2.2 + Math.random() * 3.8;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 58 + Math.random() * 44,
        size: 1.8 + Math.random() * 2.2,
        color: palette[i % palette.length],
        gravity: 0.055,
        drag: 0.972,
        sparkle: i % 3 === 0,
      });
    }

    // Inner bright golden core flash ring
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const spd = 1.1 + Math.random() * 1.3;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 34 + Math.random() * 18,
        size: 2.6,
        color: "#FFF6DC",
        gravity: 0.03,
        drag: 0.96,
      });
    }

    if (soundRef.current) playBurst();
  };

  const triggerAnar = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const origins = [w * 0.16, w * 0.84];
    origins.forEach((ox) => {
      for (let i = 0; i < 36; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 0.7;
        const spd = 4.2 + Math.random() * 4.5;
        particlesRef.current.push({
          x: ox,
          y: h * 0.96,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0,
          maxLife: 46 + Math.random() * 34,
          size: 1.6 + Math.random() * 1.8,
          color: i % 2 === 0 ? "#FFF4C4" : "#F5A623",
          gravity: 0.11,
          drag: 0.985,
          sparkle: true,
        });
      }
    });
    if (soundRef.current) playSparkleFizz();
  };

  const spawnLantern = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    lanternsRef.current.push({
      x: w * (0.08 + Math.random() * 0.84),
      y: h + 18,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(0.35 + Math.random() * 0.45),
      size: 6 + Math.random() * 7,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.85,
    });
    if (lanternsRef.current.length > 14) {
      lanternsRef.current.shift();
    }
  };

  const launchSalvo = (count = 3, includeAnar = true) => {
    const canvas = canvasRef.current;
    const w = canvas?.clientWidth || 800;
    for (let i = 0; i < count; i++) {
      window.setTimeout(() => {
        spawnRocket(w * (0.18 + (i / Math.max(1, count - 1)) * 0.64 + (Math.random() - 0.5) * 0.08));
      }, i * 320);
    }
    if (includeAnar) {
      triggerAnar();
    }
  };

  useImperativeHandle(ref, () => ({
    launchSalvo,
    triggerAnar,
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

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

    // Scroll-reactive trigger: fires rockets & anar bursts cleanly as you scroll
    // over #venue (and re-arms gracefully whenever you scroll away and return).
    const io = new IntersectionObserver(
      (entries) => {
        const isVis = entries.some((e) => e.isIntersecting);
        visibleRef.current = isVis;
        if (isVis && autoLaunch && !autoFiredRef.current) {
          autoFiredRef.current = true;
          launchSalvo(3, true);
          spawnLantern();
          window.setTimeout(spawnLantern, 700);
          window.setTimeout(spawnLantern, 1500);
        }
        if (!isVis) {
          // Re-arm so scrolling back over Reception launches a fresh welcome salvo!
          autoFiredRef.current = false;
        }
      },
      { threshold: 0.16 },
    );
    io.observe(canvas);

    // Scroll-position milestones inside #venue fire fresh sky rockets on scroll!
    let lastScrollFire = 0;
    let lastScrollY = window.scrollY;
    const onScroll = () => {
      if (!visibleRef.current) return;
      const now = performance.now();
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      if (dy < 6 || now - lastScrollFire < 720) return;
      lastScrollFire = now;
      const w = canvas.clientWidth;
      spawnRocket(w * (0.16 + Math.random() * 0.68));
      if (Math.random() > 0.55) {
        triggerAnar();
      }
      if (lanternsRef.current.length < 12 && Math.random() > 0.45) {
        spawnLantern();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId = 0;
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!visibleRef.current) return;

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      // Gentle ambient festival rocket every ~4.6s while viewing the night sky
      if (now - lastAmbientRef.current > 4600) {
        lastAmbientRef.current = now;
        spawnRocket();
        if (lanternsRef.current.length < 8) spawnLantern();
      }

      // Draw rising golden sky lanterns behind the bursts
      const nextLanterns: Lantern[] = [];
      for (const l of lanternsRef.current) {
        l.y += l.vy;
        l.x += l.vx + Math.sin(now * 0.001 + l.phase) * 0.22;
        if (l.y < -30) continue;
        nextLanterns.push(l);

        const glow = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.size * 2.5);
        glow.addColorStop(0, "rgba(255, 224, 130, 0.72)");
        glow.addColorStop(0.5, "rgba(224, 106, 20, 0.22)");
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.size * 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#FFE5A0";
        ctx.globalAlpha = l.alpha;
        ctx.beginPath();
        ctx.roundRect(l.x - l.size * 0.42, l.y - l.size * 0.55, l.size * 0.84, l.size * 1.1, 3);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      lanternsRef.current = nextLanterns;

      // Update & draw ascending rockets with golden spark trails
      const nextRockets: Rocket[] = [];
      for (const r of rocketsRef.current) {
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 14) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.06;

        if (r.trail.length > 1) {
          for (let i = 1; i < r.trail.length; i++) {
            const alpha = i / r.trail.length;
            ctx.strokeStyle = `rgba(255, 218, 128, ${alpha * 0.85})`;
            ctx.lineWidth = alpha * 2.4;
            ctx.beginPath();
            ctx.moveTo(r.trail[i - 1].x, r.trail[i - 1].y);
            ctx.lineTo(r.trail[i].x, r.trail[i].y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = "#FFF7DC";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.6) {
          spawnBurst(r.x, r.y);
        } else {
          nextRockets.push(r);
        }
      }
      rocketsRef.current = nextRockets;

      // Update & draw bursting firework & anar particles
      const nextParticles: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += 1;
        if (p.life >= p.maxLife) continue;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;

        const fade = 1 - p.life / p.maxLife;
        const flicker = p.sparkle && Math.random() > 0.5 ? 0.4 : 1;
        ctx.globalAlpha = Math.max(0, fade * flicker);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.6, p.size * fade), 0, Math.PI * 2);
        ctx.fill();
        nextParticles.push(p);
      }
      ctx.globalAlpha = 1;
      particlesRef.current = nextParticles;
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
      io.disconnect();
    };
  }, [autoLaunch]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] block h-full w-full"
    />
  );
});

export default ReceptionFireworksCanvas;
