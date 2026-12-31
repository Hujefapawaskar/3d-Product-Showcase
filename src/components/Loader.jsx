"use client";

import { useEffect, useRef, useState } from "react";
import { BRAND, RING } from "@/data/brand";
import { JUICES } from "@/data/juices";
import { gsap, prefersStill, useGSAP } from "@/lib/gsap";
import { startOpening } from "@/lib/opening";
import { CAN, surface } from "@/lib/shapes";
import { usePick } from "@/lib/store";
import { cover, pose } from "@/three/stage";
import Gate, { DROP } from "./Gate";
import { WORDMARK } from "./Logo";

const PATIENCE = 25000; // after this long the site opens without its models
const EMPTY = 790, FULL = -640; // where the juice stands in the can, see CAN

// Each path counts as 100 long: GSAP rounds pixel values, so a length of 1 would only jump
const drawn = { strokeDasharray: 100, strokeDashoffset: 0 }, undrawn = { strokeDasharray: 100, strokeDashoffset: 100 };

/**
 * The opening. First comes the question of how to see the site (Gate.jsx), around
 * the drawing of an empty can, while everything loads. The answer lets the juice
 * run in: as far as the loading has got, and to the brim once that is done. The
 * drawing stands exactly where the real can does, in the same size, so then it
 * simply lets go and there it is. From there lib/opening.js times the rest of
 * the first view.
 */
export default function Loader() {
  const root = useRef(null);
  const { loaded, ready, set } = usePick("loaded", "ready", "set");
  const [late, setLate] = useState(false);
  const [chosen, setChosen] = useState(false);
  const [full, setFull] = useState(false);
  const [gone, setGone] = useState(false);
  const shown = useRef({ value: 0 });
  const done = ready || late;

  const { contextSafe } = useGSAP(
    () => {
      gsap.set("[data-held]", { visibility: "visible" });
      if (prefersStill()) return;
      // One wave is as long as the can is wide, and the surface starts that much to its left
      gsap.fromTo("[data-wave=front]", { x: -300 }, { x: -900, duration: 2.6, ease: "none", repeat: -1 });
      gsap.fromTo("[data-wave=back]", { x: -900 }, { x: -300, duration: 3.4, ease: "none", repeat: -1 });
      gsap
        .timeline()
        .fromTo("[data-axis]", { attr: { y1: 0, y2: 0 } }, { attr: { y1: -900, y2: 900 }, duration: 0.9, ease: "pour" }, 0)
        .fromTo("[data-stroke]", undrawn, { ...drawn, duration: 1.3, ease: "pour", stagger: 0.09 }, 0.1)
        .fromTo("[data-glyph]", { ...undrawn, fillOpacity: 0 }, { ...drawn, duration: 1, ease: "pour", stagger: 0.07 }, 0)
        .to("[data-glyph]", { fillOpacity: 1, strokeOpacity: 0, duration: 0.35, stagger: 0.05, ease: "power1.out" }, 0.75)
        .fromTo("[data-measure]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: 0.12, ease: "power1.out" }, 0.9);
      // It rocks now and then: something is missing
      gsap.to("[data-can]", { keyframes: { rotation: [0, -1.8, 1.6, -1.2, 0.8, 0] }, duration: 0.6, ease: "none", delay: 3.2, repeat: -1, repeatDelay: 2.6 });
    },
    { scope: root },
  );

  useEffect(() => {
    if (!chosen) return;
    contextSafe(() => {
      gsap.killTweensOf("[data-can]");
      gsap.to("[data-can]", { rotation: 0, duration: 0.2 });
      // It feels each fruit come in
      if (!prefersStill()) gsap.to("[data-can]", { keyframes: { scaleY: [1, 0.972, 1], scaleX: [1, 1.014, 1] }, duration: DROP.each, ease: "none", repeat: JUICES.length - 1, delay: DROP.rise + DROP.fall });
      gsap.to("[data-meter]", { autoAlpha: 1, duration: 0.35, ease: "power1.out" });
    })();
    const timer = setTimeout(() => setLate(true), PATIENCE);
    return () => clearTimeout(timer);
  }, [chosen, contextSafe]);

  // Nothing is to be seen of the scene until then, so it rests
  useEffect(() => {
    if (!done || full) return;
    cover("opening", true);
    return () => cover("opening", false);
  }, [done, full]);

  useEffect(() => {
    const element = root.current;
    if (!element || !chosen) return;
    const [count, level, words] = ["count", "level", "words"].map((name) => element.querySelector(`[data-${name}]`));
    const surfaces = element.querySelectorAll("[data-juice]");
    const tween = gsap.to(shown.current, {
      value: done ? 100 : loaded * 100,
      duration: prefersStill() ? 0.3 : done ? 1.7 - shown.current.value / 125 : 1.6,
      ease: done ? "power2.inOut" : "power2.out",
      onUpdate() {
        const { value } = shown.current, y = EMPTY + (FULL - EMPTY) * (value / 100);
        count.textContent = Math.round(value);
        surfaces.forEach((one) => one.setAttribute("transform", `translate(0 ${y})`));
        level.setAttribute("transform", `translate(0 ${y})`);
        words.textContent = RING[Math.min(RING.length - 1, Math.floor((value / 100) * RING.length))];
      },
      onComplete: () => done && setFull(true),
    });
    return () => tween.kill();
  }, [chosen, loaded, done]);

  useEffect(() => {
    if (!full) return;
    contextSafe(() => {
      const { size, y } = pose; // where this page wants it: the drawing stands where the home page has it
      const opening = gsap.timeline({ onComplete: () => setGone(true) }).timeScale(prefersStill() ? 20 : 1);
      opening
        // Squeezed, and let go: psst
        .to("[data-can]", { scaleY: 0.955, scaleX: 1.035, duration: 0.22, ease: "power2.in" }, 0)
        .to("[data-measure], [data-meter], [data-axis]", { autoAlpha: 0, duration: 0.22, ease: "power1.out" }, 0)
        .call(() => {
          startOpening();
          set({ entered: true });
        }, null, 0.22)
        .set("[data-paper]", { autoAlpha: 0 }, 0.24)
        .to("[data-can]", { scaleY: 1, scaleX: 1, duration: 0.5, ease: "elastic.out(1,0.5)" }, 0.24)
        .to("[data-can]", { autoAlpha: 0, duration: 0.42, ease: "power1.inOut" }, 0.26)
        .fromTo("[data-spark]", { scale: 0, rotate: -60 }, { scale: 1, rotate: 30, duration: 0.4, ease: "power2.out", stagger: 0.05 }, 0.2)
        .to("[data-spark]", { scale: 0, duration: 0.4, ease: "power2.in", stagger: 0.05 }, 0.55)
        // Out of the drawing comes the can, and up from below the slice with all the others
        .fromTo(pose, { whirl: -Math.PI * 1.5 }, { whirl: 0, duration: 1.7, ease: "glide" }, 0.24)
        .fromTo(pose, { size: 0.94, y: 0.35 }, { size, y, duration: 0.9, ease: "pop" }, 0.24)
        .fromTo(pose, { crown: 0 }, { crown: 1, duration: 0.42, ease: "power2.out" }, 0.24)
        .to(pose, { crown: 2, duration: 0.75, ease: "power1.in" }, 0.66)
        .fromTo(pose, { risen: 0 }, { risen: 1, duration: 1.6, ease: "glide", immediateRender: false }, 0.34)
        .fromTo(pose, { open: 0, slice: -2.2 }, { open: 1, slice: 0, duration: 1.9, ease: "glide", immediateRender: false }, 0.34)
        .call(() => set({ opened: true }), null, 1.9);
    })();
  }, [full, set, contextSafe]);

  if (gone) return null;
  return (
    <div ref={root} className="pointer-events-none fixed inset-x-0 top-0 z-60 h-lvh overflow-hidden text-dark">
      <p role="status" className="sr-only">{`${BRAND.name} is ${full ? "ready" : "loading"}`}</p>
      <div data-paper className="absolute inset-0 bg-tint" />
      {/* Where the header will have it */}
      <svg data-held viewBox="0 0 736 246" aria-hidden="true" className="invisible absolute top-[1.375rem] left-1/2 h-8 w-auto -translate-x-1/2 overflow-visible fill-current stroke-current md:top-[1.4375rem] md:h-9.5 squat:top-[1.25rem] squat:h-7" strokeWidth="5">
        {WORDMARK.map((d) => (
          <path key={d} data-glyph pathLength="100" d={d} fillRule="evenodd" />
        ))}
      </svg>
      <div className="absolute left-1/2 h-[calc(var(--u)*1.47)] -translate-x-1/2 -translate-y-1/2" style={{ top: "calc(50% - var(--u) * 0.35)" }}>
        <svg data-held viewBox="-300 -735 600 1470" aria-hidden="true" className="invisible h-full overflow-visible fill-none stroke-current" strokeWidth="5">
          <clipPath id="can-inside">
            <path d={CAN} />
          </clipPath>
          <line data-axis y1="-900" y2="900" strokeDasharray="26 12 5 12" strokeWidth="3" className="opacity-40" />
          <g data-can style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>
            <g clipPath="url(#can-inside)" stroke="none">
              <g data-juice transform={`translate(0 ${EMPTY})`} className="fill-top">
                <path data-wave="back" d={surface(1800, { waves: 3, height: 44, depth: 1600, top: -14 })} transform="translate(-300)" />
              </g>
              <g data-juice transform={`translate(0 ${EMPTY})`} className="fill-juice">
                <path data-wave="front" d={surface(1800, { waves: 3, height: 34, depth: 1600, top: 6 })} transform="translate(-300)" />
              </g>
            </g>
            <path data-stroke pathLength="100" d={CAN} strokeWidth="8" />
            <path data-stroke pathLength="100" d="M-263-700Q0-668 263-700M-281-636Q0-596 281-636M-274 664Q0 704 274 664" />
            <path data-stroke pathLength="100" d="M-70-716Q0-744 70-716Q0-690-70-716" />
          </g>
          <g data-measure fontFamily="var(--font-mono)" fontSize="42" stroke="none" className="fill-current">
            <text x="-430" y="12" textAnchor="middle" transform="rotate(-90 -430 0)">145 mm</text>
            <text x="0" y="850" textAnchor="middle" className="stroke-tint" strokeWidth="26" paintOrder="stroke">Ø 58 mm</text>
          </g>
          <path data-measure d="M-380-725V725M-405-725h50M-405 725h50M-290 790H290M-290 770v40M290 770v40" strokeWidth="3" className="opacity-60" />
          <g data-meter style={{ visibility: "hidden", opacity: 0 }}>
            <g data-level transform={`translate(0 ${EMPTY})`}>
              <path d="M312 0h64" strokeWidth="6" />
              <text x="396" y="44" stroke="none" fontSize="150" fontWeight="900" letterSpacing="-6" className="fill-current">
                <tspan data-count>0</tspan>
                <tspan fontSize="64" dx="8">%</tspan>
              </text>
              <text x="402" y="104" stroke="none" fontFamily="var(--font-mono)" fontSize="42" data-words className="fill-current" />
            </g>
          </g>
          {[[-390, -760, 5], [360, -830, 7], [440, -560, 4]].map(([x, y, scale]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${scale})`} stroke="none" className="fill-juice">
              <path data-spark d="M12 0Q13 11 24 12 13 13 12 24 11 13 0 12 11 11 12 0Z" style={{ transformBox: "fill-box", transformOrigin: "50% 50%", scale: 0 }} />
            </g>
          ))}
        </svg>
      </div>
      <Gate onChoose={() => setChosen(true)} />
    </div>
  );
}
