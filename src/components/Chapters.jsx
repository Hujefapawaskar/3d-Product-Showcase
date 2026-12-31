"use client";

import { useEffect } from "react";
import { JUICES } from "@/data/juices";
import { ScrollTrigger } from "@/lib/gsap";
import { toScreens } from "@/lib/scroll";
import Brim from "./Brim";
import Emblem from "./Emblem";
import Go from "./Go";
import Roll from "./Roll";

/** Some chapters of the open page, as a row of glasses. Out of the one that is pointed at jumps a fruit: that of the page, or else each has its own. */
export default function Chapters({ chapters, path, juice, from = 0, className = "", ...rest }) {
  if (!chapters.length) return null;
  return (
    <nav {...rest} className={`pointer-events-auto rounded-full border-2 border-ink/25 bg-paper/60 p-1 ${className}`}>
      <ul className="flex items-center">
        {chapters.map(({ id, name }, i) => (
          <li key={id}>
            <Go href={`${path}#${id}`} data-chapter={id} data-lean className="group relative isolate flex h-8 items-center rounded-full px-3.5 text-[0.82rem] font-extrabold whitespace-nowrap transition-[translate] duration-500 ease-pop">
              <Brim />
              <Roll>{name}</Roll>
              <Emblem id={(juice ?? JUICES[(from + i) % JUICES.length]).id} className="absolute -top-3 -right-1 size-6.5 -rotate-120 scale-0 transition-[scale,rotate] duration-500 ease-pop group-hover:rotate-12 group-hover:scale-100 group-focus-visible:rotate-12 group-focus-visible:scale-100" />
            </Go>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Set on the juice itself and not on the link: that would have the browser style every letter in it anew, on each frame. */
const levelOf = (link, level) => link?.querySelector(".brim").style.setProperty("--level", level.toFixed(3));

/** Pours the scroll into the glasses: the chapter on screen fills up as it goes by, and runs dry when the next begins. */
export function useLevels(root, chapters) {
  useEffect(() => {
    if (!chapters.length) return;
    const links = chapters.map(({ id }) => root.current.querySelector(`[data-chapter="${id}"]`));
    let on = null;
    const read = () => {
      const { now } = toScreens();
      const i = Math.max(0, chapters.findLastIndex(({ at }) => now > at + 0.02));
      const { at, length } = chapters[i], share = (now - at) / length;
      const next = share < 1.05 ? links[i] : null; // past the last one the film is over
      if (next !== on) {
        on?.removeAttribute("data-on");
        on?.removeAttribute("aria-current");
        levelOf(on, 0);
        next?.setAttribute("data-on", "");
        next?.setAttribute("aria-current", "location");
        on = next;
      }
      levelOf(on, 0.36 + 0.64 * Math.min(1, Math.max(0, share)));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    ScrollTrigger.addEventListener("refresh", read); // only then is it known how long the film is
    return () => {
      window.removeEventListener("scroll", read);
      ScrollTrigger.removeEventListener("refresh", read);
    };
  }, [root, chapters]);
}
