import type { Metadata } from "next";
import WeddingTinaWrapper from "@/app/components/wedding/WeddingTinaWrapper";
import { WEDDING_COPY_EN } from "@/lib/wedding-config";

export const metadata: Metadata = {
  title: "Padharo Sa — Aditya & Pragati",
  description:
    "Personal invitation for family & closest friends to celebrate every function of Aditya & Pragati's wedding in Nathdwara & Udaipur (23–26 January 2027).",
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "Padharo Sa — Aditya & Pragati",
    description:
      "Haldi, Mehendi, Wedding (24 Jan, Udaipur), Sangeet (25 Jan, Nathdwara) & Reception (26 Jan, Nathdwara).",
    images: ["/wedding/hero-bhagwa.jpg"],
  },
};

export default function PadharoSaPage() {
  return (
    <WeddingTinaWrapper
      audience="internal"
      query=""
      variables={{ relativePath: "copy.json" }}
      data={{ weddingCopy: WEDDING_COPY_EN }}
    />
  );
}
