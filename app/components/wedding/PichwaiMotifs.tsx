"use client";

import React from "react";
import type { WeddingEvent } from "@/lib/wedding-config";

export function MonogramBadge({
  letters = "AP",
  size = 64,
  variant = "gold",
}: {
  letters?: string;
  size?: number;
  variant?: "gold" | "maroon";
}) {
  const isGold = variant === "gold";
  const ring = isGold ? "#E7C969" : "#A9822B";
  const fill = isGold ? "rgba(86, 9, 18, 0.72)" : "#560912";
  const text = isGold ? "#FBF1E6" : "#E7C969";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      aria-label={`${letters} monogram`}
    >
      <circle cx="40" cy="40" r="37" fill={fill} stroke={ring} strokeWidth="1.5" />
      <circle
        cx="40"
        cy="40"
        r="32"
        stroke={ring}
        strokeWidth="0.75"
        strokeDasharray="2 3"
        opacity="0.85"
      />
      {/* Top tiny peacock-lotus crown dot */}
      <path
        d="M40 7 L43 13 L40 16 L37 13 Z"
        fill={ring}
        opacity="0.95"
      />
      <path
        d="M40 64 L43 69 L40 73 L37 69 Z"
        fill={ring}
        opacity="0.75"
      />
      <text
        x="40"
        y="46"
        textAnchor="middle"
        fill={text}
        fontSize="24"
        fontWeight="500"
        letterSpacing="2"
        style={{ fontFamily: "'WeddingSC', 'WeddingDeva', Georgia, serif" }}
      >
        {letters}
      </text>
    </svg>
  );
}

/** Peacock feather + lotus gold horizontal divider inspired by Nathdwara Pichwai */
export function MorpankhDivider({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-3 w-full max-w-xs mx-auto ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#A9822B]/70 to-[#A9822B]" />
      <svg width="46" height="22" viewBox="0 0 46 22" fill="none">
        {/* Stylized bhagwa-lotus center petal */}
        <path
          d="M23 4 C26 9, 27 14, 23 18 C19 14, 20 9, 23 4 Z"
          fill="#C2490A"
          fillOpacity="0.88"
          stroke="#B88628"
          strokeWidth="0.8"
        />
        <path
          d="M23 18 C18 16, 13 13, 12 8 C16 9, 20 12, 23 18 Z"
          fill="#E06A14"
          fillOpacity="0.72"
          stroke="#B88628"
          strokeWidth="0.7"
        />
        <path
          d="M23 18 C28 16, 33 13, 34 8 C30 9, 26 12, 23 18 Z"
          fill="#E06A14"
          fillOpacity="0.72"
          stroke="#B88628"
          strokeWidth="0.7"
        />
        {/* Golden center jewel */}
        <ellipse cx="23" cy="11" rx="2.4" ry="3.2" fill="#F2D27A" />
        <circle cx="23" cy="11.2" r="1.2" fill="#5C0914" />
        {/* Side gold dots */}
        <circle cx="5" cy="12" r="1.3" fill="#A9822B" />
        <circle cx="41" cy="12" r="1.3" fill="#A9822B" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#A9822B]/70 to-[#A9822B]" />
    </div>
  );
}

/** Ornamental lotus filigree for gold leaf card corners */
export function LotusCorner({
  position,
}: {
  position: "tl" | "tr" | "bl" | "br";
}) {
  const rotateMap = {
    tl: "rotate(0deg)",
    tr: "rotate(90deg)",
    br: "rotate(180deg)",
    bl: "rotate(270deg)",
  };
  const posMap = {
    tl: "top-2.5 left-2.5",
    tr: "top-2.5 right-2.5",
    br: "bottom-2.5 right-2.5",
    bl: "bottom-2.5 left-2.5",
  };
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 36 36"
      fill="none"
      className={`pointer-events-none absolute ${posMap[position]} opacity-70`}
      style={{ transform: rotateMap[position] }}
      aria-hidden="true"
    >
      <path
        d="M3 28 V9 C3 5.5 5.5 3 9 3 H28"
        stroke="#A9822B"
        strokeWidth="1.1"
      />
      <path
        d="M7 22 V11 C7 8.5 8.5 7 11 7 H22"
        stroke="#C2490A"
        strokeWidth="0.7"
        strokeOpacity="0.45"
      />
      <circle cx="9.5" cy="9.5" r="2.2" fill="#B9536B" fillOpacity="0.65" />
      <circle cx="9.5" cy="9.5" r="0.9" fill="#E7C969" />
    </svg>
  );
}

/** Interactive hanging brass temple bell (click to swing & chime) */
export function HangingBell({
  ringing,
  onClick,
  side,
}: {
  ringing: boolean;
  onClick: () => void;
  side: "left" | "right";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Ring the ${side} temple bell`}
      title="Tap to ring the temple bell"
      className={`w-bell ${ringing ? "is-ringing" : ""} group focus:outline-none`}
    >
      <svg width="36" height="68" viewBox="0 0 36 68" fill="none">
        <line
          x1="18"
          y1="0"
          x2="18"
          y2="24"
          stroke="#A9822B"
          strokeWidth="1.6"
        />
        <circle cx="18" cy="24" r="3.2" fill="#E7C969" stroke="#6B4D12" strokeWidth="1" />
        {/* Brass bell body */}
        <path
          d="M11 32 C11 27, 25 27, 25 32 L28 49 C29 52, 31 54, 32 55 H4 C5 54, 7 52, 8 49 L11 32 Z"
          fill="url(#bellGrad)"
          stroke="#6B4D12"
          strokeWidth="1.1"
        />
        <line x1="9" y1="47" x2="27" y2="47" stroke="#6B4D12" strokeWidth="0.9" strokeOpacity="0.65" />
        {/* Red sacred mauli accent */}
        <path d="M13 31 H23" stroke="#7d1626" strokeWidth="1.8" strokeLinecap="round" />
        {/* Clapper */}
        <circle cx="18" cy="58" r="3" fill="#6B4D12" />
        <defs>
          <linearGradient id="bellGrad" x1="6" y1="28" x2="30" y2="55" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F0D889" />
            <stop offset="0.5" stopColor="#C49A3A" />
            <stop offset="1" stopColor="#7A5816" />
          </linearGradient>
        </defs>
      </svg>
    </button>
  );
}

/** Row of 5 softly glowing lotus diyas for the Reception night band */
export function DiyaRow() {
  return (
    <div
      className="flex items-end justify-center gap-6 sm:gap-10 pt-4"
      aria-hidden="true"
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <svg
          key={i}
          width={i === 2 ? 44 : 36}
          height={i === 2 ? 44 : 36}
          viewBox="0 0 44 44"
          fill="none"
          className="opacity-95"
        >
          {/* Glow halo */}
          <circle
            cx="22"
            cy="18"
            r="12"
            fill="#E7C969"
            fillOpacity={i === 2 ? "0.24" : "0.16"}
          />
          {/* Flickering flame */}
          <path
            className="w-flame"
            style={
              {
                "--fd": `${2.1 + i * 0.25}s`,
                "--fl": `${i * 0.18}s`,
              } as React.CSSProperties
            }
            d="M22 7 C25 12, 27 16, 22 22 C17 16, 19 12, 22 7 Z"
            fill="#FFCB57"
          />
          <path
            d="M22 13 C23.5 16, 24 18, 22 21 C20 18, 20.5 16, 22 13 Z"
            fill="#FFF7DC"
          />
          {/* Brass diya bowl */}
          <path
            d="M8 25 C10 34, 15 37, 22 37 C29 37, 34 34, 36 25 C31 28, 13 28, 8 25 Z"
            fill="#C99A3B"
            stroke="#E7C969"
            strokeWidth="0.9"
          />
          <ellipse
            cx="22"
            cy="25"
            rx="14"
            ry="3.2"
            fill="#7D4F12"
            stroke="#E7C969"
            strokeWidth="0.7"
          />
        </svg>
      ))}
    </div>
  );
}

/** Traditional Rajasthani heritage SVG ceremony illustrations */
export function EventIcon({ icon }: { icon: WeddingEvent["icon"] }) {
  const wrap = {
    width: 34,
    height: 34,
    viewBox: "0 0 40 40",
    fill: "none",
  };

  switch (icon) {
    case "rings":
      return (
        <svg {...wrap}>
          <circle cx="15.5" cy="23" r="8" stroke="#A9822B" strokeWidth="1.8" />
          <circle cx="24.5" cy="23" r="8" stroke="#560912" strokeWidth="1.8" />
          <path d="M20 9 L23.5 13 L20 17 L16.5 13 Z" fill="#E7C969" stroke="#6B4D12" strokeWidth="1.1" />
        </svg>
      );
    case "ganesha":
      return (
        <svg {...wrap}>
          {/* Ornamental halo */}
          <circle cx="20" cy="18" r="13" fill="#E7C969" fillOpacity="0.18" stroke="#A9822B" strokeWidth="1" strokeDasharray="2 2" />
          {/* Crown */}
          <path d="M14 14 L16 8 L20 11 L24 8 L26 14 Z" fill="#A9822B" />
          {/* Ears */}
          <path d="M13 15 C8 14, 7 22, 13 23" stroke="#560912" strokeWidth="1.6" fill="#B9536B" fillOpacity="0.18" />
          <path d="M27 15 C32 14, 33 22, 27 23" stroke="#560912" strokeWidth="1.6" fill="#B9536B" fillOpacity="0.18" />
          {/* Head & trunk */}
          <path d="M13 16 C13 12, 27 12, 27 16 C27 21, 22 23, 21 25 C20 28, 22 30, 24.5 29" stroke="#560912" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="17" cy="17.5" r="1.1" fill="#560912" />
          <circle cx="23" cy="17.5" r="1.1" fill="#560912" />
          {/* Tilak */}
          <path d="M20 14.5 V16.8" stroke="#B9536B" strokeWidth="1.3" strokeLinecap="round" />
          {/* Pedestal */}
          <path d="M10 33 H30" stroke="#A9822B" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "haldi":
      return (
        <svg {...wrap}>
          {/* Marigold petals above */}
          <circle cx="20" cy="10" r="3" fill="#E7A83E" />
          <circle cx="13" cy="13" r="2.2" fill="#F0C24B" />
          <circle cx="27" cy="13" r="2.2" fill="#F0C24B" />
          {/* Brass urli bowl with turmeric */}
          <path d="M8 21 H32 C31 29, 26 32, 20 32 C14 32, 9 29, 8 21 Z" fill="#C99A3B" stroke="#6B4D12" strokeWidth="1.2" />
          <ellipse cx="20" cy="21" rx="12" ry="3.2" fill="#F2B705" stroke="#6B4D12" strokeWidth="1" />
          {/* Sacred saffron flower sprig */}
          <path d="M20 21 C18 17, 22 15, 24 18" stroke="#C2490A" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "mehendi":
      return (
        <svg {...wrap}>
          {/* Stylized lotus paisley henna motif */}
          <path d="M20 5 C26 12, 31 19, 31 25 A11 11 0 1 1 9 25 C9 19, 14 12, 20 5 Z" fill="#E06A14" fillOpacity="0.16" stroke="#C2490A" strokeWidth="1.6" />
          <path d="M20 12 C23.5 16.5, 26 20.5, 26 24 A6 6 0 1 1 14 24 C14 20.5, 16.5 16.5, 20 12 Z" fill="#C2490A" fillOpacity="0.22" stroke="#7C141F" strokeWidth="1.2" />
          <circle cx="20" cy="24" r="2.6" fill="#C4922A" />
          <circle cx="20" cy="34" r="1.2" fill="#5C0914" />
        </svg>
      );
    case "kalash":
      return (
        <svg {...wrap}>
          {/* Sacred golden leaves */}
          <path d="M16 14 C11 10, 8 11, 7 13 C10 14, 13 15, 16 14 Z" fill="#C2490A" />
          <path d="M24 14 C29 10, 32 11, 33 13 C30 14, 27 15, 24 14 Z" fill="#C2490A" />
          <path d="M18 13 C16 8, 17 5, 20 5 C23 5, 24 8, 22 13 Z" fill="#C99A3B" stroke="#6B4D12" strokeWidth="1" />
          {/* Kalash pot */}
          <path d="M14 15 H26 L24 18 C30 22, 30 31, 23 34 H17 C10 31, 10 22, 16 18 Z" fill="#560912" fillOpacity="0.16" stroke="#560912" strokeWidth="1.6" />
          {/* Sacred swastika/dot */}
          <circle cx="20" cy="26" r="2" fill="#B9536B" />
          <path d="M13 22 Q20 24.5 27 22" stroke="#A9822B" strokeWidth="1.2" />
        </svg>
      );
    case "mayara":
      return (
        <svg {...wrap}>
          {/* Festive thali / gift bundle */}
          <path d="M7 17 H33 V32 C33 33.1 32.1 34 31 34 H9 C7.9 34 7 33.1 7 32 Z" fill="#B9536B" fillOpacity="0.18" stroke="#560912" strokeWidth="1.5" />
          <rect x="18" y="17" width="4" height="17" fill="#E7C969" />
          <rect x="7" y="23" width="26" height="3.5" fill="#E7C969" />
          {/* Bow */}
          <path d="M20 17 C15 11, 10 12, 12 16 C14 17, 17 17, 20 17 Z" fill="#560912" />
          <path d="M20 17 C25 11, 30 12, 28 16 C26 17, 23 17, 20 17 Z" fill="#560912" />
        </svg>
      );
    case "horse":
      return (
        <svg {...wrap}>
          {/* Royal decorated Rajasthani baraat horse silhouette */}
          <path d="M10 33 L12 22 C11 16, 15 10, 21 9 L26 6 L27 10 L32 13 C33 14.5, 31 17, 28 17 H24 L23 21 L29 24 L28 33" stroke="#560912" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="#A9822B" fillOpacity="0.16" />
          {/* Royal plume (kalgi) */}
          <path d="M21 9 C21 5, 17 4, 15 6" stroke="#B9536B" strokeWidth="1.5" strokeLinecap="round" />
          {/* Saddle blanket */}
          <path d="M12 22 H23" stroke="#A9822B" strokeWidth="1.6" />
          <circle cx="25.5" cy="12" r="1" fill="#560912" />
        </svg>
      );
    case "havan":
      return (
        <svg {...wrap}>
          {/* Sacred flames */}
          <path d="M20 5 C24 10, 26 15, 20 20 C14 15, 16 10, 20 5 Z" fill="#E7A83E" stroke="#7d1626" strokeWidth="1.1" />
          <path d="M20 10 C22 13, 22.5 16, 20 19 C17.5 16, 18 13, 20 10 Z" fill="#FFF3C4" />
          {/* Stepped brick havan kund */}
          <path d="M8 22 H32 L29 27 H11 Z" fill="#560912" fillOpacity="0.2" stroke="#560912" strokeWidth="1.5" />
          <path d="M11 27 H29 L26 33 H14 Z" fill="#A9822B" fillOpacity="0.28" stroke="#560912" strokeWidth="1.5" />
        </svg>
      );
    case "dhol":
      return (
        <svg {...wrap}>
          {/* Festive Rajasthani dhol */}
          <ellipse cx="11" cy="20" rx="4.5" ry="9" fill="#E7C969" fillOpacity="0.45" stroke="#560912" strokeWidth="1.5" />
          <ellipse cx="29" cy="20" rx="4.5" ry="9" fill="#E7C969" fillOpacity="0.45" stroke="#560912" strokeWidth="1.5" />
          <path d="M11 11 H29" stroke="#560912" strokeWidth="1.6" />
          <path d="M11 29 H29" stroke="#560912" strokeWidth="1.6" />
          {/* Zig-zag rope lacing */}
          <path d="M13 12 L18 28 L23 12 L27 28" stroke="#C2490A" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          {/* Musical sparkles */}
          <path d="M20 6 V8" stroke="#A9822B" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case "dinner":
      return (
        <svg {...wrap}>
          {/* Royal thali with brass cloche / lamp glow */}
          <circle cx="20" cy="23" r="10.5" fill="#E7C969" fillOpacity="0.2" stroke="#A9822B" strokeWidth="1.6" />
          <circle cx="20" cy="23" r="5.2" fill="#560912" fillOpacity="0.14" stroke="#560912" strokeWidth="1.2" />
          <circle cx="14" cy="18" r="1.6" fill="#A9822B" />
          <circle cx="26" cy="18" r="1.6" fill="#A9822B" />
          <circle cx="20" cy="15" r="1.6" fill="#B9536B" />
          {/* Fork / Spoon accents */}
          <path d="M5 13 V31" stroke="#560912" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M35 13 V31" stroke="#560912" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
  }
}
