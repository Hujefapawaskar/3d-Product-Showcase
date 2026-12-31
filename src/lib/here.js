"use client";

import { usePathname } from "next/navigation";
import { useStore } from "./store";

/** True once this page can be seen: the opening is under way, or the juice in front of it is about to drain. */
export function useHere() {
  const path = usePathname();
  return useStore((s) => s.entered && s.arrived === path);
}
