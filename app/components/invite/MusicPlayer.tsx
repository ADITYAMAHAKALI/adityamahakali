"use client";

import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
export const MUSIC_URL = "/invite/rajasthani_instrumental.m4a";
const AUTO_MUTE_MS = 25000;

export interface MusicHandle {
  start: () => void;
}

/** Soft brass temple chime used on door-open and diya lighting. */
export function playChime(pitch = 587.33) {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    [
      { freq: pitch, gain: 0.13, decay: 2.0 },
      { freq: pitch * 2, gain: 0.05, decay: 1.5 },
      { freq: pitch * 3, gain: 0.025, decay: 1.0 },
    ].forEach(({ freq, gain, decay }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(gain, now + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + decay + 0.05);
    });
    setTimeout(() => ctx.close().catch(() => {}), 2300);
  } catch {
    /* autoplay restrictions */
  }
}

export const MusicPlayer = React.forwardRef<MusicHandle, { autoStart?: boolean }>(function MusicPlayer(
  { autoStart = false },
  ref,
) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const fadeRef = useRef<number | null>(null);
  const autoMuteRef = useRef<number | null>(null);
  const manualRef = useRef(false);

  const clearFade = () => {
    if (fadeRef.current) window.clearInterval(fadeRef.current);
    fadeRef.current = null;
  };

  const ensure = () => {
    if (!audioRef.current) {
      const a = new Audio(MUSIC_URL);
      a.loop = true;
      a.volume = 0;
      a.preload = autoStart ? "auto" : "metadata";
      a.addEventListener("timeupdate", () => {
        if (a.duration > 0) setProgress(a.currentTime / a.duration);
      });
      audioRef.current = a;
    }
    return audioRef.current;
  };

  const play = async (): Promise<boolean> => {
    const a = ensure();
    clearFade();
    try {
      await a.play();
      setPlaying(true);
      let v = a.volume;
      fadeRef.current = window.setInterval(() => {
        v = Math.min(0.55, v + 0.04);
        a.volume = v;
        if (v >= 0.55) clearFade();
      }, 80);
      return true;
    } catch {
      setPlaying(false);
      return false;
    }
  };

  const clearAutoMute = () => {
    if (autoMuteRef.current) window.clearTimeout(autoMuteRef.current);
    autoMuteRef.current = null;
  };

  /** The opening music fades out and stops on its own after AUTO_MUTE_MS. */
  const fadeOutAndPause = () => {
    clearFade();
    const a = audioRef.current;
    if (!a) return;
    let v = a.volume;
    fadeRef.current = window.setInterval(() => {
      v = Math.max(0, v - 0.03);
      a.volume = v;
      if (v <= 0) {
        clearFade();
        a.pause();
        setPlaying(false);
      }
    }, 80);
  };

  const pause = () => {
    clearAutoMute();
    clearFade();
    audioRef.current?.pause();
    setPlaying(false);
  };

  const startWithAutoMute = async (): Promise<boolean> => {
    const ok = await play();
    if (ok) {
      clearAutoMute();
      autoMuteRef.current = window.setTimeout(fadeOutAndPause, AUTO_MUTE_MS);
    }
    return ok;
  };

  useImperativeHandle(ref, () => ({
    start: () => {
      void startWithAutoMute();
    },
  }));

  useEffect(() => {
    if (!autoStart) return;
    let cancelled = false;
    let started = false;
    let inFlight = false;
    const events = ["pointerdown", "touchend", "click", "keydown"] as const;

    const cleanupListeners = () => {
      events.forEach((ev) => window.removeEventListener(ev, onFirstGesture, true));
    };

    const attempt = async () => {
      if (cancelled || started || inFlight || manualRef.current) {
        if (started || manualRef.current) cleanupListeners();
        return;
      }
      inFlight = true;
      try {
        const ok = await startWithAutoMute();
        if (cancelled) return;
        if (ok) {
          started = true;
          cleanupListeners();
        }
      } finally {
        inFlight = false;
      }
    };

    const onFirstGesture = (e: Event) => {
      if (manualRef.current || started) {
        cleanupListeners();
        return;
      }
      if (e.target instanceof Node && buttonRef.current?.contains(e.target)) {
        return;
      }
      void attempt();
    };

    const a = ensure();
    a.preload = "auto";
    a.load();
    events.forEach((ev) => window.addEventListener(ev, onFirstGesture, { capture: true, passive: true }));
    void attempt();

    return () => {
      cancelled = true;
      cleanupListeners();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  useEffect(
    () => () => {
      clearAutoMute();
      clearFade();
      audioRef.current?.pause();
      audioRef.current = null;
    },
    [],
  );

  const r = 21;
  const circ = 2 * Math.PI * r;

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={() => {
        manualRef.current = true;
        if (playing) pause();
        else void play();
      }}
      aria-pressed={playing}
      aria-label={playing ? "Pause music" : "Play music"}
      className="fixed right-4 top-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-[#5c0914]/92 text-[#f2d27a] shadow-xl transition hover:scale-105 hover:bg-[#7c141f] active:scale-95"
    >
      <svg className="pointer-events-none absolute inset-0 -rotate-90" width="48" height="48" viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r={r} stroke="rgba(232,202,106,0.32)" strokeWidth="1.25" />
        {playing && (
          <circle
            cx="24"
            cy="24"
            r={r}
            stroke="#e8ca6a"
            strokeWidth="1.75"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - progress)}
            strokeLinecap="round"
          />
        )}
      </svg>
      <svg className={playing ? "iv-spin" : ""} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <circle cx="12" cy="12" r="9" opacity="0.55" />
        <path d="M12 5 C14.5 9, 14.5 15, 12 19 C9.5 15, 9.5 9, 12 5 Z" />
        <path d="M5 12 C9 9.5, 15 9.5, 19 12 C15 14.5, 9 14.5, 5 12 Z" />
        <circle cx="12" cy="12" r="1.8" fill="currentColor" />
      </svg>
    </button>
  );
});
