import copyEn from "@/content/wedding/copy.json";
import copyHi from "@/content/wedding/copy.hi.json";

export type WeddingAudience = "all" | "internal";
export type WeddingLocale = "en" | "hi";

export type WeddingEventIcon =
  | "rings"
  | "ganesha"
  | "haldi"
  | "mehendi"
  | "kalash"
  | "mayara"
  | "horse"
  | "havan"
  | "dhol"
  | "safa"
  | "sun"
  | "dinner";

export interface WeddingEvent {
  id: string;
  dayId: string;
  time: string;
  category: string;
  title: string;
  city: string;
  venue: string;
  mapUrl?: string;
  description: string;
  dressCode?: string;
  dressSwatches?: string[];
  icon: WeddingEventIcon;
  visibility: "all" | "internal";
}

export interface WeddingDay {
  id: string;
  numeral: string;
  month: string;
  label: string;
  city: string;
  dateISO: string;
  note?: string;
}

export interface WeddingContact {
  name: string;
  phone: string;
  tel: string;
}

export interface WeddingTravelItem {
  id: string;
  mode: string;
  title: string;
  subtitle: string;
  detail: string;
}

export interface WeddingStoryStop {
  km: string;
  title: string;
  place: string;
  text: string;
}

export interface WeddingCopy {
  locale: string;
  musicUrl: string;
  ganeshInvocation: string;
  shloka: string;
  preloaderStatus: string[];
  openInvitationLabel: string;
  subtitle: string;
  padharoSubtitle: string;
  dateRange: string;
  weddingDateDisplay: string;
  countdownTargetISO: string;
  countdownLabel: string;
  locationShort: string;
  scrollCue: string;
  wedsLabel: string;
  nav: {
    story: string;
    programme: string;
    venue: string;
    travel: string;
    contact: string;
  };
  couple: {
    groomFirst: string;
    groomFull: string;
    groomCity: string;
    groomRelation: string;
    groomNote: string;
    brideFirst: string;
    brideFull: string;
    brideCity: string;
    brideRelation: string;
    brideNote: string;
    monogram: string;
  };
  blessing: {
    eyebrow: string;
    intro: string;
    hostsHeading: string;
    body: string;
    datePrefix: string;
    familyEditionNote?: string;
  };
  story: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    stops: WeddingStoryStop[];
  };
  programme: {
    eyebrowAll: string;
    eyebrowInternal: string;
    heading: string;
    dressCodeLabel: string;
    saveTheDatesLabel: string;
  };
  venue: {
    eyebrow: string;
    heading: string;
    receptionTime: string;
    receptionSpot: string;
    address: string;
    mapUrl: string;
    directionsLabel: string;
    calendarLabel: string;
    lightDiyaLabel: string;
    diyaHint: string;
    diyaCountLabel: string;
    saveTheDateUrl: string;
    receptionCalendarUrl: string;
  };
  travel: {
    eyebrow: string;
    heading: string;
    openMapsLabel: string;
    items: WeddingTravelItem[];
  };
  family: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    shareWhatsappLabel: string;
    copyLinkLabel: string;
    copiedLabel: string;
    specialRequest: string;
    maternals: string;
    footerFrom: string;
    footerAddress: string;
    baraatNote?: string;
    balQuote?: string;
    balQuoteNames?: string;
    sisterNote?: string;
    groups?: { title: string; members: string }[];
  };
  topInvocations?: string[];
  contacts: WeddingContact[];
  days: WeddingDay[];
  events: WeddingEvent[];
}

export const WEDDING_COPY_EN = copyEn as WeddingCopy;
export const WEDDING_COPY_HI = copyHi as WeddingCopy;
export const WEDDING_CONFIG = WEDDING_COPY_EN;

export function getEventsForAudience(
  audience: WeddingAudience,
  events: WeddingEvent[] = WEDDING_COPY_EN.events,
): WeddingEvent[] {
  if (audience === "internal") return events;
  return events.filter((ev) => ev.visibility === "all");
}
