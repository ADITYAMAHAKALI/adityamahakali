import type { Metadata, Viewport } from "next";

export type InviteKind = "reception" | "wedding" | "patrika" | "ashirwad";
export type InviteLang = "en" | "hi";

export const inviteViewport: Viewport = {
  themeColor: "#5c0914",
  width: "device-width",
  initialScale: 1,
};

const ROUTE: Record<InviteKind, string> = {
  reception: "/reception-invitation",
  wedding: "/wedding-invitation",
  patrika: "/patrika",
  ashirwad: "/ashirwad-samaroh",
};

const IMAGE: Record<InviteKind, string> = {
  reception: "/invite/og-reception.jpg",
  wedding: "/invite/og-wedding.jpg",
  patrika: "/invite/og-wedding.jpg",
  ashirwad: "/invite/og-reception.jpg",
};

const TEXT: Record<InviteKind, Record<InviteLang, { title: string; description: string; alt: string }>> = {
  reception: {
    en: {
      title: "Aditya & Pragati — Reception Invitation",
      description:
        "You are warmly invited to bless Aditya & Pragati at their Reception & Dinner (Ashirwad Samaroh & Preetibhoj) on Tuesday, 26 January 2027 at Shree Vallabh Resort, Nathdwara.",
      alt: "Aditya & Pragati — Reception, 26 January 2027",
    },
    hi: {
      title: "आदित्य संग प्रगति — आशीर्वाद समारोह निमंत्रण",
      description:
        "आदित्य संग प्रगति के आशीर्वाद समारोह एवं प्रीतिभोज में आप सादर आमंत्रित हैं — मंगलवार, 26 जनवरी 2027, श्री वल्लभ रिसोर्ट, नाथद्वारा।",
      alt: "आदित्य संग प्रगति — आशीर्वाद समारोह, 26 जनवरी 2027",
    },
  },
  ashirwad: {
    en: {
      title: "Aditya & Pragati — Ashirwad Samaroh",
      description:
        "You are warmly invited to bless Aditya & Pragati at their Ashirwad Samaroh & Preetibhoj (Reception & Dinner) on Tuesday, 26 January 2027 at Shree Vallabh Resort, Nathdwara.",
      alt: "Aditya & Pragati — Ashirwad Samaroh, 26 January 2027",
    },
    hi: {
      title: "आदित्य संग प्रगति — आशीर्वाद समारोह",
      description:
        "आदित्य संग प्रगति के आशीर्वाद समारोह एवं प्रीतिभोज में आप सादर आमंत्रित हैं — मंगलवार, 26 जनवरी 2027, श्री वल्लभ रिसोर्ट, नाथद्वारा।",
      alt: "आदित्य संग प्रगति — आशीर्वाद समारोह, 26 जनवरी 2027",
    },
  },
  patrika: {
    en: {
      title: "Aditya & Pragati — Wedding Patrika",
      description:
        "You are warmly invited to the wedding celebrations of Aditya & Pragati, 18–26 January 2027, in Nathdwara and Udaipur. Padharo Sa!",
      alt: "Aditya & Pragati — Wedding Patrika, 18–26 January 2027",
    },
    hi: {
      title: "आदित्य संग प्रगति — विवाह पत्रिका",
      description:
        "आदित्य संग प्रगति के मंगल परिणयोत्सव में आप सादर आमंत्रित हैं — 18 से 26 जनवरी 2027, नाथद्वारा एवं उदयपुर। पधारो सा!",
      alt: "आदित्य संग प्रगति — विवाह पत्रिका, 18–26 जनवरी 2027",
    },
  },
  wedding: {
    en: {
      title: "Aditya & Pragati — Wedding Invitation",
      description:
        "You are warmly invited to every ceremony of Aditya & Pragati's wedding, 18–26 January 2027, in Nathdwara and Udaipur. Padharo Sa!",
      alt: "Aditya & Pragati — Wedding Invitation, 18–26 January 2027",
    },
    hi: {
      title: "आदित्य संग प्रगति — विवाह निमंत्रण",
      description:
        "आदित्य संग प्रगति के मंगल परिणयोत्सव के समस्त कार्यक्रमों में आप सादर आमंत्रित हैं — 18 से 26 जनवरी 2027, नाथद्वारा एवं उदयपुर। पधारो सा!",
      alt: "आदित्य संग प्रगति — विवाह निमंत्रण, 18–26 जनवरी 2027",
    },
  },
};

/** `suffix` is "" for the plain link (Hindi content, English preview) or "/en" | "/hi". */
export function inviteMetadata(kind: InviteKind, lang: InviteLang, suffix = ""): Metadata {
  const t = TEXT[kind][lang];
  const url = `${ROUTE[kind]}${suffix}`;
  return {
    title: { absolute: t.title },
    description: t.description,
    alternates: { canonical: url },
    applicationName: "Aditya & Pragati",
    icons: {
      icon: [{ url: "/invite/icon.png", sizes: "512x512", type: "image/png" }],
      shortcut: "/invite/icon.png",
      apple: [{ url: "/invite/apple-icon.png", sizes: "180x180", type: "image/png" }],
    },
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      locale: lang === "hi" ? "hi_IN" : "en_IN",
      url,
      siteName: "Aditya & Pragati",
      title: t.title,
      description: t.description,
      images: [{ url: IMAGE[kind], width: 1200, height: 630, alt: t.alt }],
    },
    twitter: { card: "summary_large_image", title: t.title, description: t.description, images: [IMAGE[kind]] },
  };
}
