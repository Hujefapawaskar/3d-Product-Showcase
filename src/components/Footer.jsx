"use client";

import { useRef } from "react";
import { BRAND, MENU } from "@/data/brand";
import { JUICES } from "@/data/juices";
import { useBand } from "@/lib/band";
import { gsap, prefersStill, SQUEEZE, useGSAP } from "@/lib/gsap";
import { scrollTo } from "@/lib/scroll";
import { surface } from "@/lib/shapes";
import { Words } from "./film/words";
import Emblem from "./Emblem";
import Go from "./Go";
import { WORDMARK } from "./Logo";
import Roll from "./Roll";

const Column = ({ title, children }) => (
  <div data-column>
    <h3 className="label mb-4 text-cream/70 squat:mb-2">
      <Words>{title}</Words>
    </h3>
    <ul className="space-y-1.5 text-[1.05rem] font-bold squat:grid squat:grid-cols-[auto_auto] squat:gap-x-5 squat:space-y-0.5 squat:text-[0.86rem]">{children}</ul>
  </div>
);
const Item = ({ href, icon, children }) => (
  <li className="mask">
    <Go data-line href={href} className="group flex w-fit items-center gap-2.5">
      {icon && <Emblem id={icon} className="size-6 transition-[rotate,scale] duration-600 ease-pop group-hover:scale-120 group-hover:rotate-90" />}
      <Roll over="text-top">{children}</Roll>
    </Go>
  </li>
);

/** The name across the foot of the page, which fills with juice as one gets there. Its letters jump when they are touched. */
function Wordmark() {
  const root = useRef(null);
  const { contextSafe } = useGSAP(
    () => {
      if (prefersStill()) return void gsap.set("[data-level]", { y: 0 });
      const end = { trigger: root.current, start: "top bottom", end: "clamp(bottom bottom)", scrub: 0.6 };
      gsap.fromTo("[data-glyph]", { y: 260, rotate: (i) => (i % 2 ? 9 : -9) }, { y: 0, rotate: 0, ease: "power2.out", stagger: 0.12, scrollTrigger: end });
      gsap.fromTo("[data-level]", { y: 285 }, { y: 0, ease: "none", scrollTrigger: { ...end, start: "top 70%" } });
      gsap.fromTo("[data-run]", { x: 0 }, { x: -736, duration: 5, ease: "none", repeat: -1, scrollTrigger: { trigger: root.current, start: "top bottom", toggleActions: "play pause resume pause" } });
    },
    { scope: root },
  );
  const jump = contextSafe(({ currentTarget }) => {
    if (!prefersStill()) gsap.timeline().to(currentTarget, { y: -26, scaleY: 1.06, duration: 0.18, ease: "power2.out" }).to(currentTarget, { y: 0, scaleY: 1, duration: 0.8, ease: "elastic.out(1.1,0.4)" });
  });
  return (
    <svg ref={root} viewBox="0 -14 736 262" role="img" aria-label={BRAND.name} className="block w-full overflow-visible beside:h-[min(42svh,23vw)] beside:w-auto squat:h-[36svh]">
      <defs>
        <clipPath id="name">
          {WORDMARK.map((d) => (
            <path key={d} d={d} clipRule="evenodd" />
          ))}
        </clipPath>
      </defs>
      {WORDMARK.map((d) => (
        <path key={d} data-glyph d={d} fillRule="evenodd" onPointerEnter={jump} className="fill-cream/12 stroke-cream [transform-box:fill-box] [transform-origin:50%_100%]" strokeWidth="1.6" />
      ))}
      <g clipPath="url(#name)" pointerEvents="none">
        <g data-level>
          <path data-run d={surface(2208, { waves: 6, height: 12, depth: 320, top: -6 })} className="fill-top" />
          <path data-run d={surface(2208, { waves: 6, height: -10, depth: 320, top: 6 })} className="fill-juice" />
        </g>
      </g>
    </svg>
  );
}

export default function Footer() {
  const root = useRef(null);
  useBand(root, "light");
  useGSAP(
    () => {
      if (prefersStill()) return;
      const rise = (trigger) => ({ trigger, start: "clamp(top 88%)", toggleActions: "play none none reverse" });
      gsap.from("[data-title] [data-word]", { ...SQUEEZE, stagger: 0.05, duration: 0.9, ease: "pop", scrollTrigger: rise("[data-title]") });
      for (const column of gsap.utils.toArray("[data-column]")) {
        gsap.from(column.querySelectorAll("[data-word]"), { ...SQUEEZE, stagger: 0.03, duration: 0.7, ease: "pop", scrollTrigger: rise(column) });
        gsap.from(column.querySelectorAll("[data-line]"), { yPercent: 120, stagger: 0.045, duration: 0.9, scrollTrigger: rise(column) });
      }
    },
    { scope: root },
  );
  return (
    <footer ref={root} data-section data-place="The end" data-tone="light" data-follows className="relative z-30 mt-[12vh] bg-dark text-cream">
      {/* Its upper edge is a surface too, which stands still until it comes into view */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-2px)] h-[11vh] overflow-hidden [content-visibility:auto]">
        <svg viewBox="0 0 2880 160" preserveAspectRatio="none" className="h-full w-[200%] animate-[drift_9s_linear_infinite] fill-dark">
          <path d={surface(2880, { waves: 4, height: 66, depth: 100, top: 90 })} />
        </svg>
      </div>
      <div className="flex min-h-svh flex-col justify-between gap-[clamp(1.5rem,5svh,3.5rem)] px-gutter pt-[max(4.6rem,13svh)] pb-6 mouse:pr-[calc(var(--spacing-gutter)+1.4rem)]">
        <div className="grid gap-12 beside:grid-cols-[1.7fr_1fr_1fr] squat:grid-cols-[1fr_auto_auto] squat:gap-9">
          <h2 data-title className="loud text-headline beside:text-[clamp(1.7rem,min(5.2vw,9.6svh),6rem)]">
            <Words>Shake well. Open. Repeat.</Words>
          </h2>
          <div className="contents stacked:grid stacked:grid-cols-[auto_auto] stacked:justify-start stacked:gap-x-[clamp(1.5rem,14vw,8rem)]">
            <Column title="The six">
              {JUICES.map(({ id, name }) => (
                <Item key={id} href={`/juice/${id}`} icon={id}>
                  {name}
                </Item>
              ))}
            </Column>
            <Column title="The page">
              {MENU.map(({ label, href }) => (
                <Item key={href} href={href}>
                  {label}
                </Item>
              ))}
            </Column>
          </div>
        </div>
        <div className="flex gap-x-10 gap-y-7 beside:items-end beside:justify-between stacked:flex-col">
          <Wordmark />
          <div className="flex items-center justify-between gap-4 text-[0.86rem] font-semibold beside:w-52 beside:shrink-0 beside:flex-col beside:items-end beside:text-right squat:w-40">
            <p className="max-w-md text-cream/80">{BRAND.concept}</p>
            <button type="button" onClick={() => scrollTo(0, { duration: 2.4 })} className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-cream pr-5 pl-1.5 font-extrabold text-dark">
              <span className="grid size-8 place-items-center rounded-full bg-top">
                <svg viewBox="0 0 16 14" aria-hidden="true" className="h-3.5 w-4 rotate-90 fill-none stroke-current" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14.5 7h-13M7 1.5 1.5 7 7 12.5" />
                </svg>
              </span>
              <Roll>Back to the top</Roll>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
