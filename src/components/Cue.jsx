"use client";

import { useEffect, useState } from "react";
import { usePick } from "@/lib/store";

/** The gesture for the device at hand, until the first scroll of the visit. */
export default function Cue({ onGo }) {
  const { begun, opened } = usePick("begun", "opened");
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!opened || begun) return void setShown(false);
    const timer = setTimeout(() => setShown(true), 350);
    return () => clearTimeout(timer);
  }, [opened, begun]);
  return (
    <div inert={!shown} className={`cue transition-[opacity,scale,translate] duration-500 ease-pop ${shown ? "" : "translate-y-3 scale-75 opacity-0"}`}>
      <button type="button" data-cue onClick={onGo} className="flex items-center gap-2.5 rounded-full bg-dark py-2.5 pr-5 pl-4 text-[0.82rem] font-extrabold text-cream">
        <svg viewBox="0 0 20 30" aria-hidden="true" className="hidden h-6 w-4 fill-none mouse:block">
          <rect x="1.2" y="1.2" width="17.6" height="27.6" rx="8.8" className="stroke-cream" strokeWidth="2.2" />
          <path d="M10 7.5v4.5" className="animate-wheel stroke-top" strokeWidth="3.4" strokeLinecap="round" />
        </svg>
        <svg viewBox="0 0 14 26" aria-hidden="true" className="h-6 w-3.5 fill-none mouse:hidden" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 24V4M1.5 9.5 7 3l5.5 6.5" className="animate-swipe stroke-top" strokeWidth="3" />
        </svg>
        <span className="hidden mouse:inline">Scroll to discover</span>
        <span className="mouse:hidden">Swipe to discover</span>
      </button>
    </div>
  );
}
