"use client";

import { fillScreen, useFullscreen } from "@/lib/fullscreen";
import Brim from "./Brim";

/** A round button, with room for a Brim. */
export const ROUND = "group relative isolate grid size-11 shrink-0 place-items-center rounded-full border-2 border-ink/25 bg-paper/60 text-ink transition-[scale,translate] duration-500 ease-pop hover:border-ink hover:transition-[border-color,scale,translate] active:scale-90";

/** Four corners, pointing out to fill the screen or in to leave it. */
export const Corners = ({ inward }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-none stroke-current transition-[scale] duration-500 ease-pop group-hover:scale-120" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={inward ? "M6 1.5V6H1.5M10 1.5V6h4.5M6 14.5V10H1.5M10 14.5V10h4.5" : "M1.5 6V1.5H6M14.5 6V1.5H10M1.5 10v4.5H6M14.5 10v4.5H10"} />
  </svg>
);

/** Fills the screen and leaves it again. Absent where the browser cannot do it. */
export default function FillScreen({ className = "" }) {
  const { possible, full } = useFullscreen();
  if (!possible) return null;
  const label = full ? "Leave full screen" : "Enter full screen";
  return (
    <button type="button" data-lean aria-label={label} title={label} onClick={() => fillScreen(!full)} className={`${ROUND} ${className}`}>
      <Brim />
      <Corners inward={full} />
    </button>
  );
}
