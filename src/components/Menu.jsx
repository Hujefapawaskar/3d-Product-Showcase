"use client";

import { useEffect, useRef, useState } from "react";
import { MENU, RING } from "@/data/brand";
import { COUNT, indexOf, juiceAt, JUICES } from "@/data/juices";
import { coloursOf, dressHeader } from "@/lib/dress";
import { AWAY, gsap, LIFTED, prefersStill, SHOWN, SQUEEZE, useGSAP } from "@/lib/gsap";
import { surface } from "@/lib/shapes";
import { usePick } from "@/lib/store";
import { cover, made } from "@/three/stage";
import Brim from "./Brim";
import Emblem from "./Emblem";
import Go from "./Go";
import Roll from "./Roll";

const HUB = "50% 230%"; // what the wheel of cans turns around, in shares of a can
const STEP = 360 / COUNT;
const FIZZ = Array.from({ length: 11 }, (_, i) => ({
  left: `${(i * 37 + 6) % 100}%`,
  width: `${0.5 + ((i * 7) % 5) * 0.36}rem`,
  animationDuration: `${7 + ((i * 5) % 6)}s`,
  animationDelay: `${-((i * 2.7) % 11)}s`,
}));

const Arrow = ({ className }) => (
  <svg viewBox="0 0 16 14" aria-hidden="true" className={`h-3.5 w-4 shrink-0 fill-none stroke-current ${className}`} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1.5 7h13M9 1.5 14.5 7 9 12.5" />
  </svg>
);

/** A slice with words along its rind, the fruit on it, and before that the can: on a wheel of all six, which turns to the one that is wanted. */
function Show({ turn, shown, open }) {
  return (
    <div aria-hidden="true" className="pointer-events-none relative aspect-square w-full max-w-[71svh] self-center justify-self-center contain-layout stacked:col-start-1 stacked:row-start-1 stacked:w-[min(104vw,54svh)] stacked:max-w-none stacked:translate-x-[27vw] stacked:self-end stacked:justify-self-end short:w-[46svh] short:translate-x-[40vw]">
      <div data-rind className="absolute inset-0 will-change-transform">
        <svg viewBox="0 0 400 400" className="size-full animate-turn will-change-transform">
          <circle cx="200" cy="200" r="198" className="fill-deep" />
          <circle cx="200" cy="200" r="163" className="fill-light" />
          <path id="menu-rind" d="M200 26.5A173.5 173.5 0 1 1 199.9 26.5" fill="none" />
          {/* Made anew with every opening: laid out while the menu is away, the words would never find their way onto the circle */}
          <text key={String(open)} textLength="1088" className="fill-light text-[21px] font-black uppercase">
            <textPath href="#menu-rind">
              {[...RING, ...RING].map((words) => `${words}  •  `).join("")}
            </textPath>
          </text>
        </svg>
      </div>
      <div data-rind className="absolute inset-[1%] will-change-transform">
        <Emblem key={shown} id={shown} className="size-full animate-sprout will-change-transform" />
      </div>
      <div data-cans className="absolute inset-0" style={{ transformOrigin: HUB }}>
        <div className="absolute inset-0 animate-bob">
          {/* Each goes around the hub by itself: six small layers for the graphics card, where one wheel would be huge */}
          {JUICES.map(({ id }, i) => (
            <div key={id} className={`absolute inset-0 transition-[rotate,opacity] duration-1000 ease-glide will-change-[rotate,opacity] ${id === shown ? "" : "opacity-0"}`} style={{ rotate: `${(i - turn) * STEP}deg`, transformOrigin: HUB }}>
              <img src={`/stills/${id}.webp`} alt="" decoding="async" className="mx-auto h-full w-auto max-w-none select-none" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The menu runs down over the page like juice down a glass, in the colour of whatever is pointed at. */
export default function Menu() {
  const root = useRef(null);
  const timeline = useRef(null);
  const { menu, flavour, set } = usePick("menu", "flavour", "set");
  // How far the wheel of cans has turned. It opens on the juice of the page
  const [{ turn, open, last }, change] = useState({ turn: flavour, open: menu, last: null });
  if (open !== menu) change({ turn: menu ? flavour : turn, open: menu, last: null });
  const shown = juiceAt(turn);
  const point = (id) => id !== shown.id && change((now) => ({ ...now, turn: near(now.turn, indexOf(id)), last: juiceAt(now.turn) }));
  const pointAt = (id) => ({ onPointerEnter: () => point(id), onFocus: () => point(id) });

  useGSAP(
    () => {
      timeline.current = gsap
        .timeline({
          paused: true,
          onComplete: () => cover("menu", true),
          onReverseComplete: () => gsap.set(root.current, { ...AWAY }),
        })
        .set(root.current, { ...SHOWN }, 0)
        .fromTo("[data-sheet]", { yPercent: -118 }, { yPercent: 0, duration: 0.95, ease: "pour", stagger: 0.09 }, 0)
        .fromTo("[data-rule]", { scaleX: 0 }, { scaleX: 1, duration: 1, stagger: 0.05 }, 0.45)
        .fromTo(".loud [data-letter]", { ...SQUEEZE }, { yPercent: 0, scaleX: 1, scaleY: 1, duration: 0.7, ease: "back.out(1.2)", stagger: 0.011 }, 0.45)
        .set(".loud [data-letter]", { ...LIFTED }, 0)
        .set(".loud [data-letter]", { willChange: "auto" }, 1.7)
        .fromTo("[data-rind]", { scale: 0, rotate: -140 }, { scale: 1, rotate: 0, duration: 1, ease: "pop", stagger: 0.08 }, 0.5)
        .fromTo("[data-cans]", { rotate: 70 }, { rotate: 0, duration: 1.2 }, 0.62)
        .fromTo("[data-glass]", { y: "7rem" }, { y: 0, duration: 0.8, ease: "pop", stagger: 0.05 }, 0.65)
        .fromTo("[data-late]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: 0.03 }, 0.8);
    },
    { scope: root },
  );

  useEffect(() => {
    const pace = prefersStill() ? 40 : 1;
    if (!menu) {
      cover("menu", false);
      timeline.current.timeScale(1.6 * pace).reverse();
      return;
    }
    if (made() === 1) cover("menu", true); // the scene stands still from here on, and leaves the graphics card to the menu
    timeline.current.timeScale(pace).play();
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      set({ menu: false });
      document.querySelector("[aria-controls=menu]")?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu, set]);

  // The header lies over the menu, and goes by its colours for as long
  useEffect(() => dressHeader(menu ? indexOf(shown.id) : flavour), [menu, shown, flavour]);

  return (
    <div id="menu" ref={root} role="dialog" aria-modal="true" aria-label="Menu" inert={!menu} data-tone="dark" data-lenis-prevent className="fixed inset-x-0 top-0 z-45 h-lvh overflow-hidden text-dark" style={{ ...AWAY, ...coloursOf(shown) }}>
      {["bg-light text-light", "bg-top text-top"].map((colour, i) => (
        <div key={colour} data-sheet aria-hidden="true" className={`absolute inset-0 will-change-transform ${colour}`}>
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute top-[calc(100%-2px)] left-0 h-[13vh] w-full -scale-y-100 fill-current">
            <path d={surface(1440, { waves: 3, height: 62, depth: 70, top: 60 })} />
          </svg>
          {i === 1 && (
            <div className="absolute inset-0 overflow-hidden">
              {/* The last colour lies over the new one and fades away: that the graphics card does alone */}
              {last && <div key={shown.id} className="absolute inset-0 animate-fade" style={{ background: last.top }} />}
              <div className="halftone absolute inset-0 text-white opacity-30 will-change-transform" />
              {FIZZ.map((style, n) => (
                <span key={n} style={style} className="absolute top-full aspect-square animate-rise rounded-full border-2 border-dark/25 bg-light/40" />
              ))}
            </div>
          )}
        </div>
      ))}

      <div className="absolute inset-x-0 top-0 grid h-svh grid-cols-1 grid-rows-[1fr_auto] gap-x-[2.5vw] gap-y-4 overflow-x-clip overflow-y-auto px-gutter pt-20 pb-5 beside:grid-cols-[minmax(0,1.28fr)_minmax(0,1fr)] md:pt-22 squat:gap-y-2 squat:pt-15 squat:pb-3">
        <nav aria-label="Menu" className="z-1 stacked:col-start-1 stacked:row-start-1 beside:self-center">
          {/* While one line is pointed at the others step back */}
          <ul className="[&:has(a:hover)_a:not(:hover)]:opacity-35">
            {MENU.map(({ label, href, juice, note }, i) => (
              <li key={label} data-line className="relative">
                <Go href={href} {...pointAt(juice)} className="group flex items-center gap-[clamp(0.6rem,1.3vw,1.5rem)] py-[0.5svh] transition-opacity duration-400">
                  <span className="relative grid size-[clamp(1.7rem,min(4.6vw,7.6svh),4.6rem)] shrink-0 place-items-center">
                    <span data-late className="label text-[0.78rem]">
                      <span className="block transition-[scale] duration-300 group-hover:scale-0 group-focus-visible:scale-0">0{i + 1}</span>
                    </span>
                    <Emblem id={juice} className="absolute inset-0 size-full -rotate-180 scale-0 transition-[scale,rotate] duration-600 ease-pop group-hover:rotate-0 group-hover:scale-110 group-focus-visible:rotate-0 group-focus-visible:scale-110" />
                  </span>
                  <Roll className="mask loud text-[clamp(1.9rem,min(11.6vw,7.4svh),6rem)] leading-[0.98]! transition-[translate] duration-600 ease-glide group-hover:translate-x-[0.12em] group-focus-visible:translate-x-[0.12em] beside:text-[clamp(1.4rem,min(6.3vw,10.1svh),7.4rem)] squat:text-[9.4svh]">{label}</Roll>
                  <span data-late className="label ml-auto flex items-center gap-3 text-[0.78rem] max-xl:hidden">
                    <span className="transition-[translate] duration-600 ease-glide group-hover:-translate-x-1 group-focus-visible:-translate-x-1">{note}</span>
                    <Arrow className="-translate-x-3 scale-0 transition-[scale,translate] duration-500 ease-pop group-hover:translate-x-0 group-hover:scale-100 group-focus-visible:translate-x-0 group-focus-visible:scale-100" />
                  </span>
                </Go>
                <span data-rule aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-dark/20" />
              </li>
            ))}
          </ul>
        </nav>
        <Show turn={turn} shown={shown.id} open={open} />
        {/* Six glasses, each with some of its own juice in it */}
        <ul aria-label="Juices" className="z-1 grid grid-cols-2 gap-2 sm:grid-cols-3 beside:col-span-2 beside:grid-cols-6 beside:gap-[clamp(0.4rem,0.8vw,1rem)]">
          {JUICES.map((juice) => (
            <li key={juice.id} data-glass data-tone="dark" className="will-change-transform" style={{ ...coloursOf(juice), "--level": 0.42 }}>
              <Go href={`/juice/${juice.id}`} {...pointAt(juice.id)} className="group relative isolate flex h-11 items-center gap-2 rounded-full border-2 border-ink/30 bg-paper/80 pr-4 pl-1.5 text-[clamp(0.76rem,1.05vw,1rem)] font-extrabold text-ink transition-[scale] duration-500 ease-pop hover:scale-104 active:scale-96 md:h-12 squat:h-9">
                <Brim />
                <Emblem id={juice.id} className="size-9 shrink-0 transition-[scale,rotate] duration-600 ease-pop group-hover:rotate-[360deg] group-hover:scale-125 squat:size-7" />
                <Roll>{juice.name}</Roll>
                <Arrow className="ml-auto -translate-x-3 scale-0 transition-[scale,translate] duration-500 ease-pop group-hover:translate-x-0 group-hover:scale-100 beside:max-lg:hidden" />
              </Go>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The turn nearest to `turn` that has the can at `index` in front, so that the wheel never goes the long way round. */
const near = (turn, index) => turn + ((((index - turn) % COUNT) + COUNT * 1.5) % COUNT) - COUNT / 2;
