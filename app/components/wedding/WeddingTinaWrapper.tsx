"use client";

import React from "react";
import { useTina } from "tinacms/dist/react";
import type { WeddingAudience, WeddingCopy } from "@/lib/wedding-config";
import WeddingInvitation from "./WeddingInvitation";

interface TinaWeddingProps {
  audience: WeddingAudience;
  query: string;
  variables: Record<string, unknown>;
  data: { weddingCopy: WeddingCopy };
}

/**
 * Connects the wedding invitation to TinaCMS live editing via `useTina()`.
 * English edits in `content/wedding/copy.json` update live; the EN | हिं
 * switcher toggles smoothly to `content/wedding/copy.hi.json`.
 */
export default function WeddingTinaWrapper({
  audience,
  query,
  variables,
  data: initialData,
}: TinaWeddingProps) {
  const { data } = useTina({
    query,
    variables,
    data: initialData,
  });

  return <WeddingInvitation audience={audience} initialCopy={data.weddingCopy} />;
}
