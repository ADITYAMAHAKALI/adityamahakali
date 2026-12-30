import WeddingTinaWrapper from "@/app/components/wedding/WeddingTinaWrapper";
import { WEDDING_COPY_EN } from "@/lib/wedding-config";
import { inviteMetadata, inviteViewport } from "@/lib/invite-meta";

export const viewport = inviteViewport;
export const metadata = inviteMetadata("ashirwad", "en");

export default function Page() {
  return (
    <WeddingTinaWrapper
      audience="all"
      hideLinks
      patrika
      query=""
      variables={{ relativePath: "copy.json" }}
      data={{ weddingCopy: WEDDING_COPY_EN }}
    />
  );
}
