"use client";

import { useRef } from "react";
import { JUICES } from "@/data/juices";
import { fillScreen, useFullscreen } from "@/lib/fullscreen";
import { gsap, prefersStill, useGSAP } from "@/lib/gsap";
import { stage } from "@/three/stage";
import Emblem from "./Emblem";
import { Corners } from "./FillScreen";
import { Words } from "./film/words";
import Roll from "./Roll";

const PILL = "group pointer-events-auto inline-flex h-13 items-center gap-3 rounded-full text-[0.95rem] font-extrabold whitespace-nowrap squat:h-11";
const SETTLE = 400; // until a page that has just filled the screen is laid out anew, in milliseconds
export const DROP = { each: 0.12, rise: 0.4, fall: 0.22 }; // the fruit is lobbed into the can one after the other, in seconds

/** Where each fruit hangs around the can, in cans from its middle: how far out on wide screens and on tall ones, and how high. */
const PLACES = [[-0.98, -0.67, -0.52], [0.98, 0.67, -0.52], [-1.32, -0.7, 0.03], [1.32, 0.7, 0.03], [-0.98, -0.67, 0.56], [0.98, 0.67, 0.56]];
const RIM = { x: 0.4, y: -0.9 }, MOUTH = -0.7; // over the edge of the can, and down into it

const wait = (time) => new Promise((done) => setTimeout(done, time));

/**
 * The question before anything begins: on the whole screen, or as it is? A
 * browser fills the screen only on a click, so it has to be asked; where it
 * never does, one button is enough. The answer sends the fruit into the can.
 */
export default function Gate({ onChoose }) {
  const root = useRef(null);
  const answered = useRef(false);
  const alone = useFullscreen().possible === false;

  const { contextSafe } = useGSAP(
    () => {
      gsap.set("[data-shy]", { visibility: "visible" });
      if (prefersStill()) return;
      gsap.from("[data-choice]", { scale: 0, duration: 0.9, ease: "pop", stagger: 0.1, delay: 0.8, clearProps: "transform" });
      gsap.from("[data-fruit]", { scale: 0, rotate: -160, duration: 1.1, ease: "pop", stagger: 0.07, delay: 0.55 });
      gsap.utils.toArray("[data-sway]").forEach((one, i) => gsap.fromTo(one, { y: "-=5", rotate: -7 }, { y: 6, rotate: 7, duration: 1.7 + (i % 3) * 0.35, ease: "sine.inOut", yoyo: true, repeat: -1, delay: -i }));
    },
    { scope: root },
  );

  const choose = contextSafe(async (whole) => {
    if (answered.current) return;
    answered.current = true;
    const filled = whole && fillScreen(true);
    gsap.to("[data-ask] > *", { y: 34, autoAlpha: 0, duration: 0.3, stagger: 0.05, ease: "power2.in" });
    await filled;
    await wait(whole ? SETTLE : 200);
    onChoose();
    contextSafe(() => {
      const { px, wide } = stage.view;
      if (prefersStill()) return void gsap.set("[data-fruit]", { autoAlpha: 0 });
      const from = (i) => ({ x: PLACES[i][wide ? 0 : 1], y: PLACES[i][2] });
      const { each: stagger, rise, fall } = DROP;
      gsap
        .timeline({ defaults: { duration: rise, stagger } })
        .to("[data-fruit]", { x: (i) => (Math.sign(from(i).x) * RIM.x - from(i).x) * px, ease: "sine.in" }, 0)
        .to("[data-fruit]", { y: (i) => (RIM.y - from(i).y) * px, scale: 0.66, rotate: 150, ease: "power2.out" }, 0)
        .to("[data-fruit]", { x: (i) => -from(i).x * px, duration: fall, ease: "none" }, rise)
        .to("[data-fruit]", { y: (i) => (MOUTH - from(i).y) * px, scale: 0.3, rotate: 230, duration: fall, ease: "power2.in" }, rise)
        .set("[data-fruit]", { autoAlpha: 0, stagger }, rise + fall);
    })();
  });

  return (
    <div ref={root}>
      <div aria-hidden="true">
        {JUICES.map(({ id }, i) => {
          const [far, near, y] = PLACES[i];
          return (
            <span key={id} data-shy className="invisible absolute top-[calc(50%+var(--u)*(var(--y)-0.35))] left-[calc(50%+var(--u)*var(--far))] size-[calc(var(--u)*0.34)] -translate-1/2 stacked:left-[calc(50%+var(--u)*var(--near))] stacked:size-[calc(var(--u)*0.28)]" style={{ "--far": far, "--near": near, "--y": y }}>
              <span data-fruit className="block size-full will-change-transform">
                <span data-sway className="block size-full">
                  <Emblem id={id} className="size-full" />
                </span>
              </span>
            </span>
          );
        })}
      </div>
      <div data-ask role="group" aria-label="How to see the site" className="absolute inset-x-gutter top-[calc(50%+var(--u)*0.6)] flex flex-col items-center gap-4 text-center squat:gap-2">
        <p className="loud text-[clamp(1.1rem,min(2.2vw,4.4svh),2.1rem)] short:sr-only">
          <Words rise={0.7}>{alone ? "Ready when you are" : "Best enjoyed in full screen"}</Words>
        </p>
        <div data-shy className="invisible flex flex-wrap items-center justify-center gap-2.5">
          {!alone && (
            <button type="button" data-choice onClick={() => choose(true)} className={`${PILL} bg-dark pr-7 pl-2 text-cream`}>
              <span className="grid size-9.5 place-items-center rounded-full bg-top text-dark transition-[scale] duration-500 ease-pop group-hover:scale-112 squat:size-8">
                <Corners />
              </span>
              <Roll>Enter full screen</Roll>
            </button>
          )}
          <button type="button" data-choice data-plain onClick={() => choose(false)} className={`${PILL} px-7 ${alone ? "bg-dark text-cream" : "border-2 border-ink/35 transition-[border-color] duration-300 hover:border-ink"}`}>
            <Roll>{alone ? "Continue" : "Continue normally"}</Roll>
          </button>
        </div>
      </div>
    </div>
  );
}
