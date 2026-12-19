import type { Metadata } from "next";
import WeddingTinaWrapper from "@/app/components/wedding/WeddingTinaWrapper";
import { WEDDING_COPY_EN } from "@/lib/wedding-config";

export const metadata: Metadata = {
  title: "Aditya & Pragati — Wedding Invitation",
  description:
    "Celebrate the wedding of Aditya & Pragati — 24th January 2027 in Udaipur and Reception on 26th January 2027 in Nathdwara.",
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "Aditya & Pragati — 24–26 January 2027",
    description:
      "You are warmly invited to celebrate the wedding of Aditya & Pragati in Udaipur & Nathdwara.",
    images: ["/wedding/hero-bhagwa.jpg"],
  },
};

export default function WeddingInvitationPage() {
  return (
    <WeddingTinaWrapper
      audience="all"
      query=""
      variables={{ relativePath: "copy.json" }}
      data={{ weddingCopy: WEDDING_COPY_EN }}
    />
  );
}
