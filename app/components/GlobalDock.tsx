"use client";

import { usePathname } from "next/navigation";
import BottomDock from "./BottomDock";
import { dockItems } from "./dockItems";

const HIDDEN_PREFIXES = ["/reception-invitation", "/wedding-invitation", "/patrika", "/ashirwad-samaroh"];

export default function GlobalDock() {
  const pathname = usePathname();
  if (HIDDEN_PREFIXES.some((prefix) => pathname?.startsWith(prefix))) {
    return null;
  }
  return <BottomDock items={dockItems} />;
}
