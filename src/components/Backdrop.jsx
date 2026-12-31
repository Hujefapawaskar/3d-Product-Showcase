"use client";

import { useState } from "react";
import { JUICES } from "@/data/juices";
import { useStore } from "@/lib/store";

/**
 * The change of colour from one juice to the next. The page itself has the new one
 * at once, and the last lies over it as a sheet that fades away. That the graphics
 * card does alone, while fading the page would have all of it painted on every frame.
 */
export default function Backdrop() {
  const flavour = useStore((s) => s.flavour);
  const [{ now, last }, turn] = useState({ now: flavour, last: null });
  if (flavour !== now) turn({ now: flavour, last: now });
  if (last === null) return null;
  return <div key={now} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 -z-1 h-lvh animate-fade" style={{ background: JUICES[last].tint }} />;
}
