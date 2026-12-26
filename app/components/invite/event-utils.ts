import type { WeddingEvent, WeddingEventIcon } from "@/lib/wedding-config";

export type DayPart = "morning" | "noon" | "evening";

export const ICON_THEME: Record<WeddingEventIcon, { art: string; color: string; tint: string; darkInk?: boolean }> = {
  havan: { art: "havan", color: "#C2560B", tint: "#FDEBDC" },
  ganesha: { art: "ganesha", color: "#C62839", tint: "#FCE4E7" },
  haldi: { art: "haldi", color: "#E0A800", tint: "#FFF4C7", darkInk: true },
  mehendi: { art: "haldi", color: "#2F7D4A", tint: "#E1F1E6" },
  kalash: { art: "kalash", color: "#13795B", tint: "#DDF3EA" },
  mayara: { art: "mayara", color: "#B0406B", tint: "#F9E3EC" },
  horse: { art: "horse", color: "#2A4BA0", tint: "#E1E8F8" },
  sun: { art: "sun", color: "#D4700A", tint: "#FDEBD3" },
  safa: { art: "safa", color: "#7A4A12", tint: "#F4E7D2" },
  dhol: { art: "dhol", color: "#8E2F9E", tint: "#F3E2F6" },
  rings: { art: "rings", color: "#A4161A", tint: "#FADCDD" },
  dinner: { art: "dinner", color: "#9A6B0A", tint: "#F8EBCB" },
};

export function partOf(time: string): DayPart {
  if (/प्रातः|morning|pratah/i.test(time)) return "morning";
  if (/दोपहर/.test(time)) return "noon";
  if (/सायं|ढलती|dusk|evening/i.test(time)) return "evening";
  const m = time.match(/(\d{1,2}):(\d{2})\s*(am|pm)/i);
  if (!m) return "morning";
  let h = Number(m[1]) % 12;
  if (m[3].toLowerCase() === "pm") h += 12;
  if (h < 12) return "morning";
  return h < 17 ? "noon" : "evening";
}

const pad = (n: number) => String(n).padStart(2, "0");
const utc = (ms: number) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
};

const DURATION: Partial<Record<WeddingEventIcon, number>> = { dinner: 300, dhol: 240, sun: 180 };

/** Google Calendar link built from the English event text and its day's ISO date (IST). */
export function calendarUrl(ev: WeddingEvent, dateISO: string) {
  let hh = 9;
  let mm = 0;
  const m = ev.time.match(/(\d{1,2}):(\d{2})\s*(am|pm)/i);
  if (m) {
    hh = Number(m[1]) % 12;
    mm = Number(m[2]);
    if (m[3].toLowerCase() === "pm") hh += 12;
  } else if (/dusk/i.test(ev.time)) {
    hh = 18;
  }
  const start = new Date(`${dateISO}T${pad(hh)}:${pad(mm)}:00+05:30`).getTime();
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `Aditya & Pragati — ${ev.title}`,
    dates: `${utc(start)}/${utc(start + (DURATION[ev.icon] ?? 120) * 60000)}`,
    details: ev.description,
    location: ev.venue,
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

export function splitMembers(s: string) {
  return (s.includes(" · ") ? s.split(" · ") : s.split(/,\s*/)).map((x) => x.trim()).filter(Boolean);
}

const WD_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WD_HI = ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"];

/** Every date from the first to the last event day, for the week strip. */
export function stripDays(dateISOs: string[], hi: boolean) {
  if (!dateISOs.length) return [];
  const sorted = [...dateISOs].sort();
  const start = new Date(`${sorted[0]}T00:00:00Z`).getTime();
  const end = new Date(`${sorted[sorted.length - 1]}T00:00:00Z`).getTime();
  const out: { iso: string; n: number; wd: string }[] = [];
  for (let t = start; t <= end; t += 86400000) {
    const d = new Date(t);
    out.push({
      iso: d.toISOString().slice(0, 10),
      n: d.getUTCDate(),
      wd: (hi ? WD_HI : WD_EN)[d.getUTCDay()],
    });
  }
  return out;
}
