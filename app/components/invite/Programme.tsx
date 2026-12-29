"use client";

import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { WEDDING_COPY_EN, type WeddingCopy, type WeddingEvent } from "@/lib/wedding-config";
import { ICON_THEME, calendarUrl, partOf, splitMembers, stripDays } from "./event-utils";
import { FuncIcon, PartIcon, UiIcon } from "./Icons";
import { FadeUp, Words } from "./motion";
import { T, type Lang } from "./i18n";

const REVEAL = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
};

const btn = "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-bold transition active:scale-95";
const dev = (lang: Lang) => (lang === "hi" ? "iv-deva" : "");

function WeekStrip({ copy, events, lang }: { copy: WeddingCopy; events: WeddingEvent[]; lang: Lang }) {
  const t = T[lang];
  const active = copy.days.filter((d) => events.some((e) => e.dayId === d.id));
  const cells = stripDays(active.map((d) => d.dateISO), lang === "hi");
  return (
    <nav aria-label="Jump to a day" className="mx-auto max-w-md">
      <ol className="grid gap-1" style={{ gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))` }}>
        {cells.map((c) => {
          const day = active.find((d) => d.dateISO === c.iso);
          const items = day ? events.filter((e) => e.dayId === day.id) : [];
          const inner = (
            <>
              <span className="text-[11px] font-bold uppercase tracking-wide">{c.wd}</span>
              <span className="text-xl font-bold leading-none">{c.n}</span>
              <span className="mt-1 flex h-2 items-center justify-center gap-[3px]">
                {items.map((e) => (
                  <span key={e.id} className="h-2 w-2 rounded-full" style={{ background: ICON_THEME[e.icon].color }} />
                ))}
              </span>
            </>
          );
          return (
            <li key={c.iso}>
              {day ? (
                <a
                  href={`#day-${day.id}`}
                  aria-label={`${day.label}, ${items.length}`}
                  className="flex flex-col items-center gap-0.5 rounded-xl border-2 border-[#c4922a] bg-[#fffcf7] py-2 text-[#5c0914] shadow-sm transition active:scale-95"
                >
                  {inner}
                </a>
              ) : (
                <div className="flex flex-col items-center gap-0.5 rounded-xl py-2 text-[#5c0914]/45" aria-hidden="true">
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <p className={`${dev(lang)} mt-3 text-center text-base font-semibold text-[#5a2e25]`}>
        {copy.dateRange} · {t.tapDay}
      </p>
    </nav>
  );
}

function FuncCard({
  ev,
  enEv,
  altTitle,
  dateISO,
  lang,
  index,
  hideLinks,
  verticalReveal,
}: {
  ev: WeddingEvent;
  enEv: WeddingEvent;
  altTitle?: string;
  dateISO: string;
  lang: Lang;
  index: number;
  hideLinks?: boolean;
  verticalReveal?: boolean;
}) {
  const t = T[lang];
  const th = ICON_THEME[ev.icon];
  const fg = th.darkInk ? "#2b0a07" : "#fff";
  const ref = useRef<HTMLElement>(null);
  const live = useInView(ref, { margin: "-12% 0px -12% 0px" });
  return (
    <motion.article
      ref={ref}
      initial={
        verticalReveal
          ? { opacity: 0, y: 20, filter: "blur(4px)" }
          : { opacity: 0, x: index % 2 === 0 ? -48 : 48, filter: "blur(6px)" }
      }
      whileInView={verticalReveal ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 1, x: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: verticalReveal ? 0.6 : 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-2xl border-2 bg-[#fffdf9] p-4 sm:p-5"
      style={{ borderColor: `${th.color}66`, borderTopWidth: 5, borderTopColor: th.color, boxShadow: "0 10px 30px -18px rgba(52,11,8,0.4)" }}
    >
      <div className="flex items-start gap-4">
        <motion.div
          initial={verticalReveal ? { scale: 0.85, opacity: 0 } : { scale: 0.3, rotate: -20, opacity: 0 }}
          whileInView={verticalReveal ? { scale: 1, opacity: 1 } : { scale: 1, rotate: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={
            verticalReveal
              ? { duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }
              : { type: "spring", stiffness: 240, damping: 13, delay: 0.25 }
          }
          className="shrink-0"
        >
          <FuncIcon icon={ev.icon} className={`iv-ic iv-ic-${ev.icon} ${live ? "iv-live" : ""} h-[5.5rem] w-[5.5rem] sm:h-24 sm:w-24`} />
        </motion.div>
        <div className="min-w-0 flex-1">
          <p className={`${lang === "hi" ? "iv-deva text-[13px] font-bold" : "iv-sc text-[11px]"}`} style={{ color: th.color === "#E0A800" ? "#8a5a00" : th.color }}>
            {ev.category}
          </p>
          <h4 className={`${dev(lang)} text-[1.35rem] font-bold leading-snug text-[#2b0a07]`}>{ev.title}</h4>
          {lang === "en" && altTitle && <p className="iv-deva text-base font-medium text-[#5a2e25]">{altTitle}</p>}
        </div>
      </div>

      <div className="mt-3.5 rounded-xl px-3.5 py-2.5" style={{ background: th.tint }}>
        <p className="inline-flex items-center gap-2 text-lg font-bold text-[#2b0a07]">
          <PartIcon part={partOf(ev.time)} className="h-5 w-5" />
          <span className={dev(lang)}>{ev.time}</span>
        </p>
      </div>

      <p className="mt-2.5 flex items-start gap-2 text-base text-[#2b0a07]">
        <img src="/invite/krishna.webp" alt="" width={142} height={200} loading="lazy" className="mt-0.5 h-12 w-auto shrink-0" />
        <span className={`${dev(lang)} font-semibold`}>
          {ev.venue}
          <span className="font-medium text-[#5a2e25]"> · {ev.city}</span>
        </span>
      </p>

      <p className={`${dev(lang)} mt-2 text-[15px] font-medium leading-relaxed text-[#3d1a14]`}>{ev.description}</p>

      {!hideLinks && (
      <div className="mt-3.5 flex flex-wrap gap-2">
        <a
          href={calendarUrl(enEv, dateISO)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btn} ${dev(lang)}`}
          style={{ background: th.color, color: fg }}
        >
          <UiIcon name="calendar" />
          {t.calendar}
        </a>
        {ev.mapUrl && (
          <a
            href={ev.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btn} ${dev(lang)} border-2 border-[#2b0a07]/35 text-[#2b0a07]`}
          >
            <UiIcon name="map" />
            {t.directions}
          </a>
        )}
      </div>
      )}
    </motion.article>
  );
}

export function Programme({
  hideLinks,
  hideWeekStrip,
  verticalReveal,
  lang,
  copy,
  other,
  events,
  eyebrow,
}: {
  hideLinks?: boolean;
  hideWeekStrip?: boolean;
  verticalReveal?: boolean;
  lang: Lang;
  copy: WeddingCopy;
  other: WeddingCopy;
  events: WeddingEvent[];
  eyebrow: string;
}) {
  const days = copy.days.filter((d) => events.some((e) => e.dayId === d.id));
  const baraatDay = events.find((e) => e.id === "baraat-departure")?.dayId;
  const altById = new Map(other.events.map((e) => [e.id, e.title]));
  const enById = new Map(WEDDING_COPY_EN.events.map((e) => [e.id, e]));
  const dateOf = new Map(WEDDING_COPY_EN.days.map((d) => [d.id, d.dateISO]));

  return (
    <section id="events" className="relative z-[2] scroll-mt-10 px-4 pb-10 sm:px-5">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <FadeUp>
            <p className={`${lang === "hi" ? "iv-deva font-bold" : "iv-sc"} mb-2 text-[#c2490a]`}>{eyebrow}</p>
          </FadeUp>
          <Words
            key={lang}
            text={copy.programme.heading}
            className={`${lang === "hi" ? "iv-deva font-bold" : "iv-script"} text-4xl leading-tight text-[#5c0914] sm:text-5xl`}
          />
        </div>

        {!hideWeekStrip && days.length > 1 && <WeekStrip copy={copy} events={events} lang={lang} />}

        <div className={hideWeekStrip ? "space-y-12" : "mt-12 space-y-12"}>
          {days.map((d) => {
            const items = events.filter((e) => e.dayId === d.id);
            return (
              <div key={d.id} id={`day-${d.id}`} className="scroll-mt-6">
                <div className="mb-4 flex items-end gap-3 border-b-2 border-[#c4922a]/55 pb-2">
                  <motion.span
                    initial={{ opacity: 0, scale: 0.4, y: 20 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.8 }}
                    transition={{ type: "spring", stiffness: 200, damping: 16 }}
                    className="iv-script text-6xl leading-none text-[#c2490a]"
                  >
                    {d.numeral}
                  </motion.span>
                  <div className="pb-1 leading-tight">
                    <p className={`${dev(lang)} text-xl font-bold text-[#2b0a07]`}>{d.label}</p>
                    <p className={`${dev(lang)} text-sm font-medium text-[#5a2e25]`}>
                      {d.city}
                      {d.note ? ` · ${d.note}` : ""}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {items.map((ev, i) => (
                    <FuncCard
                      key={ev.id}
                      ev={ev}
                      enEv={enById.get(ev.id) ?? ev}
                      altTitle={altById.get(ev.id)}
                      dateISO={dateOf.get(ev.dayId) ?? d.dateISO}
                      lang={lang}
                      index={i + Number(d.numeral)}
                      hideLinks={hideLinks}
                      verticalReveal={verticalReveal}
                    />
                  ))}
                </div>

              
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Journey({ copy, lang }: { copy: WeddingCopy; lang: Lang }) {
  return (
    <section className="relative z-[2] px-4 pb-10 sm:px-5">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 text-center">
          <FadeUp>
            <p className={`${lang === "hi" ? "iv-deva font-bold" : "iv-sc"} mb-1 text-[#c2490a]`}>{copy.story.eyebrow}</p>
          </FadeUp>
          <Words
            key={lang}
            text={copy.story.heading}
            className={`${lang === "hi" ? "iv-deva font-bold" : "iv-script"} text-3xl text-[#5c0914] sm:text-4xl`}
          />
          <FadeUp delay={0.1}>
            <p className={`${dev(lang)} mt-2 text-base font-medium text-[#5a2e25]`}>{copy.story.subtitle}</p>
          </FadeUp>
        </div>
        <ol className="relative space-y-4 border-l-2 border-dashed border-[#c4922a]/60 pl-6">
          {copy.story.stops.map((s, i) => (
            <motion.li key={s.km} {...REVEAL} className="relative">
              <span
                className="absolute -left-[2.2rem] top-4 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#c4922a] bg-[#fffdf9] text-[10px] font-bold text-[#c2490a]"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <div className="rounded-2xl border-2 border-[#c4922a]/50 bg-[#fffdf9] p-4">
                <p className={`${lang === "hi" ? "iv-deva font-bold" : "iv-sc"} text-[#c2490a]`}>
                  {s.km} · {s.place}
                </p>
                <h4 className={`${dev(lang)} text-xl font-bold text-[#2b0a07]`}>{s.title}</h4>
                <p className={`${dev(lang)} mt-1 text-[15px] font-medium leading-relaxed text-[#3d1a14]`}>{s.text}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const TRAVEL_ICON: Record<string, "car" | "plane" | "train" | "sun"> = {
  "nathdwara-udaipur": "car",
  air: "plane",
  train: "train",
  weather: "sun",
};

export function Travel({ copy, lang, hideLinks }: { copy: WeddingCopy; lang: Lang; hideLinks?: boolean }) {
  const t = T[lang];
  return (
    <section className="relative z-[2] px-4 pb-10 sm:px-5">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 text-center">
          <FadeUp>
            <p className={`${lang === "hi" ? "iv-deva font-bold" : "iv-sc"} mb-1 text-[#c2490a]`}>{copy.travel.eyebrow}</p>
          </FadeUp>
          <Words
            key={lang}
            text={copy.travel.heading}
            className={`${lang === "hi" ? "iv-deva font-bold" : "iv-script"} text-3xl text-[#5c0914] sm:text-4xl`}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {copy.travel.items.map((it) => (
            <motion.div key={it.id} {...REVEAL} className="rounded-2xl border-2 border-[#c4922a]/50 bg-[#fffdf9] p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#7c141f] text-[#fdf6ec]">
                  <UiIcon name={TRAVEL_ICON[it.id] ?? "car"} className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <p className={`${lang === "hi" ? "iv-deva font-bold" : "iv-sc"} text-[#c2490a]`}>{it.mode}</p>
                  <h4 className={`${dev(lang)} text-lg font-bold leading-tight text-[#2b0a07]`}>{it.title}</h4>
                </div>
              </div>
              <p className={`${dev(lang)} mt-2 text-sm font-bold text-[#7a5210]`}>{it.subtitle}</p>
              <p className={`${dev(lang)} mt-1 text-[15px] font-medium leading-relaxed text-[#3d1a14]`}>{it.detail}</p>
            </motion.div>
          ))}
        </div>
        {!hideLinks && (
        <div className="mt-5 text-center">
          <a href={copy.venue.mapUrl} target="_blank" rel="noopener noreferrer" className={`${btn} ${dev(lang)} border-2 border-[#c2490a] text-[#c2490a]`}>
            <UiIcon name="map" />
            {copy.travel.openMapsLabel || t.directions}
          </a>
        </div>
        )}
      </div>
    </section>
  );
}

const TILE_COLORS = ["#7c141f", "#c2490a"];

export function Families({ copy, lang }: { copy: WeddingCopy; lang: Lang }) {
  const t = T[lang];
  const groups = copy.family.groups ?? [];
  return (
    <section id="family" className="relative z-[2] px-4 pb-10 sm:px-5">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 text-center">
          <FadeUp>
            <p className={`${lang === "hi" ? "iv-deva font-bold" : "iv-sc"} mb-1 text-[#c2490a]`}>{t.family}</p>
          </FadeUp>
          <Words
            key={lang}
            as="h3"
            text={t.familyHeading}
            className={`${lang === "hi" ? "iv-deva font-bold" : "iv-script"} text-3xl text-[#5c0914] sm:text-4xl`}
          />
        </div>
        {(copy.family.balQuote || copy.family.sisterNote) && (
          <FadeUp className="mb-6 space-y-2 text-center">
            {copy.family.balQuote && (
              <p className="iv-deva text-lg font-bold text-[#5c0914]">
                {copy.family.balQuote} <span className="text-[#c2490a]">{copy.family.balQuoteNames}</span>
              </p>
            )}
            {copy.family.sisterNote && (
              <p className={`${dev(lang)} text-base font-semibold text-[#5a2e25]`}>{copy.family.sisterNote}</p>
            )}
          </FadeUp>
        )}
        <div className="space-y-4">
          {groups.map((g, i) => {
            const c = TILE_COLORS[i % TILE_COLORS.length];
            return (
              <motion.div
                key={g.title}
                {...REVEAL}
                className="overflow-hidden rounded-2xl border-2 bg-[#fffdf9]"
                style={{ borderColor: `${c}66`, boxShadow: "0 10px 30px -18px rgba(52,11,8,0.4)" }}
              >
                <div className="px-4 py-3 text-white" style={{ background: c }}>
                  <p className={`${dev(lang)} text-xl font-bold leading-tight`}>{g.title}</p>
                </div>
                <ul className={`${dev(lang)} flex flex-wrap gap-2 p-3.5`}>
                  {splitMembers(g.members).map((m) => (
                    <li
                      key={m}
                      className="rounded-xl border px-3 py-1.5 text-[15px] font-semibold leading-snug text-[#2b0a07]"
                      style={{ background: `${c}14`, borderColor: `${c}40` }}
                    >
                      {m}
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
