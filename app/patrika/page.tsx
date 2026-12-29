import WeddingTinaWrapper from "@/app/components/wedding/WeddingTinaWrapper";
import { WEDDING_COPY_EN } from "@/lib/wedding-config";
import { inviteMetadata, inviteViewport } from "@/lib/invite-meta";

export const viewport = inviteViewport;
export const metadata = inviteMetadata("patrika", "en");

const HIDDEN_EVENTS = ["haldi", "mahila-sangeet", "carnival"];

export default function Page() {
  return (
    <WeddingTinaWrapper
      audience="internal"
      hideEvents={HIDDEN_EVENTS}
      hideLinks
      patrika
      query=""
      variables={{ relativePath: "copy.json" }}
      data={{ weddingCopy: WEDDING_COPY_EN }}
    />
  );
}
