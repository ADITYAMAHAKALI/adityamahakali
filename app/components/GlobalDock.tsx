"use client";

import { usePathname } from "next/navigation";
import BottomDock from "./BottomDock";
import { dockItems } from "./dockItems";

const HIDDEN_PREFIXES = ["/wedding-invitation", "/padharo-sa"];

export default function GlobalDock() {
  const pathname = usePathname();
  if (HIDDEN_PREFIXES.some((prefix) => pathname?.startsWith(prefix))) {
    return null;
  }
  return <BottomDock items={dockItems} />;
}
