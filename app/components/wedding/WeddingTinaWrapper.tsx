"use client";

import React from "react";
import { useTina } from "tinacms/dist/react";
import type { WeddingAudience, WeddingCopy } from "@/lib/wedding-config";
import Invite from "../invite/Invite";

interface TinaWeddingProps {
  audience: WeddingAudience;
  defaultLang?: "en" | "hi";
  hideEvents?: string[];
  hideLinks?: boolean;
  patrika?: boolean;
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
  defaultLang,
  hideEvents,
  hideLinks,
  patrika,
  query,
  variables,
  data: initialData,
}: TinaWeddingProps) {
  const { data } = useTina({
    query,
    variables,
    data: initialData,
  });

  return <Invite audience={audience} defaultLang={defaultLang} hideEvents={hideEvents} hideLinks={hideLinks} patrika={patrika} initialCopy={data.weddingCopy} />;
}
