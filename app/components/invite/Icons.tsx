import React from "react";
import type { WeddingEventIcon } from "@/lib/wedding-config";
import { ICON_THEME, type DayPart } from "./event-utils";

const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const U = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function FuncIcon({ icon, className = "h-7 w-7" }: { icon: WeddingEventIcon; className?: string }) {
  return (
    <img
      src={`/invite/icons/${ICON_THEME[icon].art}.webp`}
      alt=""
      width={200}
      height={200}
      loading="lazy"
      className={`${className} object-contain`}
    />
  );
}

export function PartIcon({ part, className = "h-4 w-4" }: { part: DayPart; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {part === "morning" && <path {...P} d="M4 17h16M7 17a5 5 0 0 1 10 0M12 5v3M5.5 9.5l1.8 1.8M18.5 9.5l-1.8 1.8" />}
      {part === "noon" && (
        <>
          <circle {...P} cx="12" cy="12" r="4" />
          <path {...P} d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
        </>
      )}
      {part === "evening" && <path {...P} d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />}
    </svg>
  );
}

type UiKey =
  | "calendar"
  | "map"
  | "pin"
  | "phone"
  | "whatsapp"
  | "chevron"
  | "mouse"
  | "share"
  | "link"
  | "car"
  | "plane"
  | "train"
  | "sun";

const UI: Record<UiKey, React.ReactNode> = {
  calendar: (
    <>
      <rect {...U} x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path {...U} d="M8 3v4M16 3v4M3.5 10h17M12 13.5v4M10 15.5h4" />
    </>
  ),
  map: (
    <>
      <path {...U} d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Z" />
      <path {...U} d="M9 4v13.5M15 6.5V20" />
    </>
  ),
  pin: (
    <>
      <path {...U} d="M12 21.5s7-5.8 7-11.5a7 7 0 1 0-14 0c0 5.7 7 11.5 7 11.5Z" />
      <circle {...U} cx="12" cy="10" r="2.6" />
    </>
  ),
  phone: (
    <>
      <rect {...U} x="6.5" y="2" width="11" height="20" rx="3" />
      <path {...U} d="M10.5 5h3" />
      <circle cx="12" cy="18.5" r="1" fill="currentColor" />
    </>
  ),
  whatsapp: (
    <>
      <path {...U} d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z" />
      <path
        d="M8.8 8.3c.3-.6.6-.6.9-.6h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.7c-.1.1-.1.3 0 .5.6 1.1 1.6 2 2.8 2.6.2.1.4.1.5-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.5 0 .8-.6 1.6-1.5 1.9-.9.3-2.2.2-3.9-.8-1.9-1.1-3.1-2.7-3.7-4.1-.5-1.2-.2-2.3.5-3.3Z"
        fill="currentColor"
      />
    </>
  ),
  chevron: <path {...U} d="m6 9 6 6 6-6" />,
  mouse: (
    <>
      <rect {...U} x="6.5" y="2.5" width="11" height="19" rx="5.5" />
      <path {...U} d="M12 7v4" />
    </>
  ),
  share: (
    <>
      <circle {...U} cx="18" cy="5" r="3" />
      <circle {...U} cx="6" cy="12" r="3" />
      <circle {...U} cx="18" cy="19" r="3" />
      <path {...U} d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
    </>
  ),
  link: <path {...U} d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  car: (
    <>
      <path {...U} d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2M9 17h6" />
      <circle {...U} cx="7" cy="17" r="2" />
      <circle {...U} cx="17" cy="17" r="2" />
    </>
  ),
  plane: (
    <path
      {...U}
      d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"
    />
  ),
  train: (
    <>
      <path {...U} d="M8 3.1V7a4 4 0 0 0 8 0V3.1M9 15l-1-1M15 15l1-1M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5ZM8 19l-2 3M16 19l2 3" />
    </>
  ),
  sun: (
    <>
      <circle {...U} cx="12" cy="12" r="4" />
      <path {...U} d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
};

export function UiIcon({ name, className = "h-5 w-5" }: { name: UiKey; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {UI[name]}
    </svg>
  );
}
