"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { JUICES } from "@/data/juices";
import { gsap, prefersStill, SQUEEZE } from "@/lib/gsap";
import { coloursOf } from "@/lib/dress";
import { setPour } from "@/lib/pour";
import { surface } from "@/lib/shapes";
import { cover } from "@/three/stage";
import Emblem from "./Emblem";
import Letters from "./Letters";

/** The juice comes up in three layers, the lightest ahead. Each has its own swell, and runs its own way. */
const LAYERS = [
  { colour: "bg-light text-light", waves: 3, height: 74, run: -50, pace: 5.2 },
  { colour: "bg-top text-top", waves: 2, height: 96, run: 50, pace: 6.4 },
  { colour: "bg-juice text-juice", waves: 3, height: 58, run: -50, pace: 4.1 },
];
const BUBBLES = [[8, 34], [17, 14], [26, 52], [35, 20], [44, 12], [53, 40], [61, 18], [70, 60], [79, 16], [87, 30], [94, 13]];

/**
 * Between two pages the screen fills with juice from the bottom to the brim,
 * the page is changed behind it, and it drains away again. Everything here only
 * ever moves as a whole, so the browser has nothing to repaint while it does.
 */
export default function Pour() {
  const root = useRef(null);
  const [juice, setJuice] = useState(JUICES[0]);

  useEffect(() => {
    const element = root.current;
    const all = gsap.utils.selector(element);
    const layers = all("[data-layer]");
    // The crests run for as long as there is juice on the screen
    const crests = all("[data-crest]").map((crest, i) => {
      const { run, pace } = LAYERS[i];
      return gsap.fromTo(crest, { xPercent: run < 0 ? 0 : -50 }, { xPercent: run < 0 ? -50 : 0, duration: pace, ease: "none", repeat: -1, paused: true });
    });
    const running = (on) => crests.forEach((crest) => (on ? crest.play() : crest.pause()));
    const pace = () => (prefersStill() ? 30 : 1);
    let timeline = null;

    const bring = (next) => {
      flushSync(() => setJuice(next));
      timeline?.kill();
      element.style.visibility = "visible";
      running(true);
    };
    const words = () => [all("[data-letter]"), all("[data-emblem]")];

    setPour({
      fill(next) {
        bring(next);
        const [letters, emblem] = words();
        return new Promise((done) => {
          timeline = gsap
            .timeline()
            .timeScale(pace())
            .fromTo(layers, { yPercent: 118 }, { yPercent: 0, duration: 0.85, ease: "pour", stagger: 0.1 }, 0)
            .fromTo(all("[data-bubble]"), { y: "10vh", scale: 0.4 }, { y: "-125vh", scale: 1, duration: 1.5, ease: "power1.in", stagger: { each: 0.05, from: "random" } }, 0.1)
            .fromTo(emblem, { scale: 0, rotate: -200 }, { scale: 1, rotate: 0, duration: 0.8, ease: "pop" }, 0.5)
            .fromTo(letters, { ...SQUEEZE }, { yPercent: 0, scaleX: 1, scaleY: 1, duration: 0.6, ease: "pop", stagger: 0.022 }, 0.58)
            .call(() => {
              cover("pour", true);
              done();
            }, null, 1.08);
        });
      },
      shut(next) {
        bring(next);
        const [letters, emblem] = words();
        gsap.set(layers, { yPercent: 0 });
        gsap.set(letters, { yPercent: 0, scaleX: 1, scaleY: 1 });
        gsap.set(emblem, { scale: 1, rotate: 0 });
      },
      drain() {
        if (element.style.visibility !== "visible") return Promise.resolve();
        cover("pour", false);
        const [letters, emblem] = words();
        return new Promise((done) => {
          timeline?.kill();
          timeline = gsap
            .timeline({
              onComplete() {
                element.style.visibility = "hidden";
                running(false);
              },
            })
            .timeScale(pace())
            .to(letters, { yPercent: 118, scaleY: 0.5, duration: 0.36, ease: "power3.in", stagger: 0.01 }, 0)
            .to(emblem, { scale: 0, rotate: 160, duration: 0.4, ease: "power3.in" }, 0)
            .to([...layers].reverse(), { yPercent: 118, duration: 1, ease: "pour", stagger: 0.09 }, 0.2)
            .call(done, null, 0.55); // from here on the page may come in
        });
      },
    });
    return () => {
      setPour(null);
      timeline?.kill();
      crests.forEach((crest) => crest.kill());
    };
  }, []);

  return (
    <div ref={root} aria-hidden="true" className="fixed inset-x-0 top-0 z-70 h-lvh overflow-hidden" style={{ visibility: "hidden", ...coloursOf(juice) }}>
      {LAYERS.map(({ colour, waves, height }, i) => (
        <div key={colour} data-layer className={`absolute inset-0 will-change-transform ${colour}`}>
          <svg data-crest viewBox="0 0 2880 160" preserveAspectRatio="none" className="absolute bottom-[calc(100%-2px)] left-0 h-[13vh] w-[200%] fill-current will-change-transform stacked:h-[8.5vh]">
            <path d={surface(2880, { waves: waves * 2, height, depth: 100, top: 90 })} />
          </svg>
          {i === 2 && (
            <>
              {BUBBLES.map(([x, size]) => (
                <span key={x} data-bubble className="absolute top-full rounded-full border-2 border-cream/70 will-change-transform" style={{ left: `${x}%`, width: size, height: size }} />
              ))}
              <div className="absolute inset-0 grid place-content-center justify-items-center gap-5 text-dark">
                <span data-emblem className="block size-[min(22vw,24vh)] will-change-transform">
                  <Emblem id={juice.id} className="size-full" />
                </span>
                <p className="loud text-headline">
                  <Letters>{juice.name}</Letters>
                </p>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
