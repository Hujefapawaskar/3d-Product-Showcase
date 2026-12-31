"use client";

import { usePathname } from "next/navigation";
import { useRef } from "react";
import { gsap, prefersStill, useGSAP } from "@/lib/gsap";
import { useHere } from "@/lib/here";
import { juiceOf } from "@/lib/navigation";
import { cue } from "@/lib/opening";
import { usePick, useStore } from "@/lib/store";
import Back from "./Back";
import Brim from "./Brim";
import Chapters, { useLevels } from "./Chapters";
import FillScreen, { ROUND } from "./FillScreen";
import Go from "./Go";
import Logo from "./Logo";
import Roll from "./Roll";

/** What is pointed at leans towards the pointer, and springs back when that leaves. */
function useLean() {
  const held = useRef(null);
  const hold = (item) => {
    if (held.current && held.current !== item) held.current.style.translate = "";
    held.current = item;
  };
  return {
    onPointerMove({ target, clientX, clientY, pointerType }) {
      if (pointerType !== "mouse" || prefersStill()) return;
      const item = target.closest("[data-lean]");
      hold(item);
      if (!item) return;
      const { left, top, width, height } = item.getBoundingClientRect();
      item.style.translate = `${((clientX - left - width / 2) * 0.16).toFixed(1)}px ${((clientY - top - height / 2) * 0.24).toFixed(1)}px`;
    },
    onPointerLeave: () => hold(null),
  };
}

/** Two round buttons, the name with the chapters of the page to either side of it, and the menu with its drop. */
export default function Header() {
  const root = useRef(null);
  const { menu, entered, box, chapters, set } = usePick("menu", "entered", "box", "chapters", "set");
  const tone = useStore((s) => (s.menu ? "dark" : (s.band ?? s.tone)));
  const path = usePathname(), home = path === "/", juice = juiceOf(path);
  const here = useHere();
  const lean = useLean();
  const half = Math.ceil(chapters.length / 2);

  useLevels(root, chapters);
  useGSAP(
    () => {
      if (!entered || prefersStill()) return;
      gsap
        .timeline()
        .from("[data-side] > *", { scale: 0, duration: 0.8, ease: "pop", stagger: 0.08, clearProps: "transform" }, cue("buttons"))
        .from("[data-menu]", { scaleX: 0, duration: 0.8, ease: "pop", transformOrigin: "100% 50%", clearProps: "transform" }, cue("menu"))
        .from("[data-menu] [data-letter]", { yPercent: 130, duration: 0.7, stagger: 0.04 }, cue("menu") + 0.25);
    },
    { scope: root, dependencies: [entered] },
  );
  // The chapters come out from behind the name with every page, as each has its own
  useGSAP(
    () => {
      if (!here || !root.current.querySelector("[data-half]") || prefersStill()) return;
      const at = cue("chapters", 0.1);
      gsap
        .timeline()
        .from("[data-half]", { scaleX: 0, transformOrigin: (i) => (i ? "0% 50%" : "100% 50%"), duration: 0.9, ease: "pop", clearProps: "transform" }, at)
        .from("[data-half] [data-letter]", { yPercent: 130, duration: 0.7, stagger: { each: 0.014, from: "center" }, clearProps: "transform" }, at + 0.22);
    },
    { scope: root, dependencies: [here] },
  );

  const part = `mx-auto max-lg:hidden transition-[scale,opacity] duration-500 ease-glide ${here ? "" : "invisible"} ${menu ? "scale-75 opacity-0" : ""}`;
  return (
    <header
      ref={root}
      data-tone={tone}
      data-follows
      inert={!entered}
      {...lean}
      className={`pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center px-gutter py-4 text-ink md:py-5 mouse:pr-[calc(var(--spacing-gutter)+1.4rem)] squat:py-3 ${entered ? "" : "invisible"}`}
    >
      <div className="flex flex-1 items-center gap-3 lg:pr-20">
        <div data-side className="pointer-events-auto flex w-fit items-center gap-2">
          {home || menu ? (
            <>
              <FillScreen className="max-sm:hidden" />
              <Go href="/#box" data-lean aria-label={box.length ? `Your six: ${box.length} chosen` : "Your six"} title="Your six" className={ROUND}>
                <Brim />
                <svg viewBox="0 0 20 20" aria-hidden="true" className="size-5 fill-none stroke-current transition-[rotate] duration-500 ease-pop group-hover:-rotate-12" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
                  <path d="M2.5 8h15v9.5h-15zM7.5 8v9.5M12.5 8v9.5M6 8V5.2C6 3.4 7.8 2.5 10 2.5s4 .9 4 2.7V8" />
                </svg>
                {box.length > 0 && <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-ink text-[0.68rem] font-black text-paper">{box.length}</span>}
              </Go>
            </>
          ) : (
            <Back href={`/#${juice?.id ?? ""}`}>All six</Back>
          )}
        </div>
        <Chapters data-half aria-label="Chapters" inert={menu} path={path} juice={juice} chapters={chapters.slice(0, half)} className={part} />
      </div>
      {/* In the very middle of the screen, where the opening has drawn it */}
      <Logo className="pointer-events-auto absolute left-1/2 h-8 -translate-x-1/2 md:h-9.5 squat:h-7 narrow:h-6" />
      <div className="flex flex-1 items-center justify-end gap-3 lg:pl-20">
        <Chapters data-half aria-label="More chapters" inert={menu} path={path} juice={juice} chapters={chapters.slice(half)} from={half} className={part} />
        <button
          type="button"
          data-menu
          data-lean
          aria-expanded={menu}
          aria-controls="menu"
          onClick={() => set({ menu: !menu })}
          className="group pointer-events-auto relative isolate flex h-11 items-center gap-2.5 rounded-full border-2 border-ink/25 bg-paper/60 pr-3.5 pl-5 text-[0.86rem] font-extrabold transition-[translate] duration-500 ease-pop hover:border-ink hover:transition-[border-color,translate]"
        >
          <Brim />
          <Roll key={String(menu)} className="fresh">{menu ? "Close" : "Menu"}</Roll>
          <span aria-hidden="true" className="animate-drip">
            <span className={`block size-2.5 rounded-full bg-juice ring-2 ring-ink transition-[scale,background-color] duration-500 ease-pop group-hover:scale-150 ${menu ? "scale-150" : ""}`} />
          </span>
        </button>
      </div>
    </header>
  );
}
