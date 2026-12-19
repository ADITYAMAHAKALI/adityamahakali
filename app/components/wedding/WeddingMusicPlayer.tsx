"use client";

import React, { useEffect, useImperativeHandle, useRef, useState } from "react";

export interface WeddingMusicHandle {
  start: () => void;
  toggle: () => void;
}

/** Soft metallic brass temple chime (door opening / diya blessing) */
export function playTempleChime(pitch = 587.33) {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    [
      { freq: pitch, gain: 0.13, decay: 2.0 },
      { freq: pitch * 2, gain: 0.05, decay: 1.5 },
      { freq: pitch * 3, gain: 0.025, decay: 1.0 },
    ].forEach(({ freq, gain, decay }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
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
    // ignore autoplay restriction
  }
}

/**
 * Minimal single-song rotating antique-gold lotus button.
 * Drop your chosen MP3 at `public/wedding/song.mp3` and set
 * `"musicUrl": "/wedding/song.mp3"` in `content/wedding/copy.json`.
 */
const WeddingMusicPlayer = React.forwardRef<
  WeddingMusicHandle,
  { musicUrl?: string }
>(function WeddingMusicPlayer({ musicUrl }, ref) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const clearFade = () => {
    if (fadeTimerRef.current) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  const ensureAudio = () => {
    if (!musicUrl) return null;
    if (!audioRef.current) {
      const audio = new Audio(musicUrl);
      audio.loop = true;
      audio.volume = 0;
      audio.preload = "metadata";
      audio.addEventListener("timeupdate", () => {
        if (audio.duration > 0) {
          setProgress(audio.currentTime / audio.duration);
        }
      });
      audioRef.current = audio;
    }
    return audioRef.current;
  };

  const fadeIn = async () => {
    const audio = ensureAudio();
    if (!audio) return;
    clearFade();
    try {
      await audio.play();
      setPlaying(true);
      let v = audio.volume;
      fadeTimerRef.current = window.setInterval(() => {
        v = Math.min(0.55, v + 0.04);
        audio.volume = v;
        if (v >= 0.55) clearFade();
      }, 80);
    } catch {
      setPlaying(false);
    }
  };

  const pauseSong = () => {
    clearFade();
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setPlaying(false);
  };

  const toggle = () => {
    if (!musicUrl) {
      playTempleChime(659.25);
      return;
    }
    if (playing) {
      pauseSong();
    } else {
      void fadeIn();
    }
  };

  useImperativeHandle(ref, () => ({
    start: () => {
      if (musicUrl) void fadeIn();
    },
    toggle,
  }));

  useEffect(() => {
    return () => {
      clearFade();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const ringRadius = 21;
  const circumference = 2 * Math.PI * ringRadius;
  const dashOffset = circumference * (1 - progress);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={
        !musicUrl
          ? "Chime — add song URL in copy.json to enable music"
          : playing
            ? "Pause music"
            : "Play music"
      }
      title={
        !musicUrl
          ? "Add musicUrl in copy.json to play your wedding song"
          : playing
            ? "Pause music"
            : "Play music"
      }
      className="fixed top-4 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-[#5c0914]/92 text-[#f2d27a] shadow-xl backdrop-blur-md transition hover:scale-105 hover:bg-[#7c141f] active:scale-95"
    >
      {/* Progress arc */}
      <svg
        className="pointer-events-none absolute inset-0 -rotate-90"
        width="48"
        height="48"
        viewBox="0 0 48 48"
        fill="none"
      >
        <circle
          cx="24"
          cy="24"
          r={ringRadius}
          stroke="rgba(232,202,106,0.32)"
          strokeWidth="1.25"
        />
        {playing && (
          <circle
            cx="24"
            cy="24"
            r={ringRadius}
            stroke="#e8ca6a"
            strokeWidth="1.75"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
          />
        )}
      </svg>

      {/* Center lotus / vinyl emblem */}
      <svg
        className={playing ? "w-spin-slow" : ""}
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" opacity="0.55" />
        <path d="M12 5 C14.5 9, 14.5 15, 12 19 C9.5 15, 9.5 9, 12 5 Z" />
        <path d="M5 12 C9 9.5, 15 9.5, 19 12 C15 14.5, 9 14.5, 5 12 Z" />
        <circle cx="12" cy="12" r="1.8" fill="currentColor" />
      </svg>
    </button>
  );
});

export default WeddingMusicPlayer;
