"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, prefersStill, SQUEEZE, useGSAP } from "@/lib/gsap";
import { useHere } from "@/lib/here";
import { cue } from "@/lib/opening";
import { put } from "@/lib/store";
import { pose, setPose, stage } from "@/three/stage";
import Picker from "./Picker";
import { Words } from "./film/words";
import Pressed from "./juice/Pressed";

const NUMBER = { halves: ["40", "4"] };

/** An address that leads nowhere: a can somebody has emptied already. */
export default function Lost() {
  const root = useRef(null);
  const here = useHere();

  useLayoutEffect(() => {
    Object.assign(stage, { place: "juice", star: 0 });
    put("flavour", 0);
    setPose({ y: 0.1, size: 1.1, roll: -2.05, dew: 0.2 });
  }, []);

  useGSAP(
    () => {
      if (!here || prefersStill()) return;
      gsap.from("[data-letter]", { ...SQUEEZE, duration: 0.9, ease: "pop", stagger: 0.05, delay: cue("name", 0.1) });
      gsap.from("[data-word]", { ...SQUEEZE, duration: 0.7, ease: "pop", stagger: 0.03, delay: cue("words", 0.4) });
      gsap.fromTo(pose, { whirl: -4 }, { whirl: 0, duration: 2, ease: "power3.out" });
      // It rocks where it lies
      gsap.to(pose, { roll: -1.85, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
    },
    { scope: root, dependencies: [here] },
  );

  return (
    <div ref={root} className={here ? "" : "invisible"}>
      <div className="layer z-0 overflow-hidden bg-top">
        <div className="halftone absolute inset-0 text-juice opacity-55" />
        <Pressed name="lost" juice={NUMBER} className="text-deep" />
      </div>
      <section data-section className="relative z-20 flex h-svh flex-col items-start justify-end gap-5 px-gutter pb-8 text-dark stacked:items-center stacked:text-center">
        <h1 className="loud text-title">
          <Words>This one is empty</Words>
        </h1>
        <p className="max-w-sm text-lead leading-snug font-semibold">
          <Words>Whatever was at this address has been drunk, or was never poured.</Words>
        </p>
        <Picker label="Go to a juice" />
      </section>
    </div>
  );
}
