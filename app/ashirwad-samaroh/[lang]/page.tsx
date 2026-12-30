import type { Metadata } from "next";
import WeddingTinaWrapper from "@/app/components/wedding/WeddingTinaWrapper";
import { WEDDING_COPY_EN } from "@/lib/wedding-config";
import { inviteMetadata, inviteViewport, type InviteLang } from "@/lib/invite-meta";

export const dynamicParams = false;
export const viewport = inviteViewport;

export function generateStaticParams() {
  return [{ lang: "en" }, { lang: "hi" }];
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const l: InviteLang = lang === "en" ? "en" : "hi";
  return inviteMetadata("ashirwad", l, `/${l}`);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <WeddingTinaWrapper
      audience="all"
      defaultLang={lang === "en" ? "en" : "hi"}
      hideLinks
      patrika
      query=""
      variables={{ relativePath: "copy.json" }}
      data={{ weddingCopy: WEDDING_COPY_EN }}
    />
  );
}
