"use client";

import { useRef } from "react";
import { COUNT, JUICES } from "@/data/juices";
import { AWAY, gsap, LIFTED, prefersStill, SQUEEZE, useGSAP } from "@/lib/gsap";
import { useHere } from "@/lib/here";
import { cue, isOpening } from "@/lib/opening";
import { momentAt, scrollTo } from "@/lib/scroll";
import { put, says, usePick } from "@/lib/store";
import { pose, stage } from "@/three/stage";
import Cue from "../Cue";
import { Words } from "../film/words";
import Go from "../Go";
import Picker from "../Picker";
import Roll from "../Roll";
import Pressed from "./Pressed";

const LENGTH = 1.05;
const LANDS = 0.62; // seconds after the page has come into view, the can is down

/** A can to turn by hand. Let go, it swings on and comes to rest facing front (three/parts.js). */
function useSpin() {
  const hand = useRef(null);
  const letGo = ({ timeStamp }) => {
    if (!hand.current) return;
    if (timeStamp - hand.current.time > 90) stage.spin.speed = 0; // held still before it was let go
    hand.current = null;
    stage.spin.held = false;
  };
  return {
    onPointerDown(event) {
      if (event.button) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      hand.current = { x: event.clientX, time: event.timeStamp };
      Object.assign(stage.spin, { held: true, speed: 0 });
      put("hint", null);
    },
    onPointerMove({ clientX, timeStamp }) {
      if (!hand.current) return;
      const turned = (clientX - hand.current.x) * 0.0105, passed = Math.max(timeStamp - hand.current.time, 8) / 1000;
      stage.spin.yaw += turned;
      stage.spin.speed += (turned / passed - stage.spin.speed) * 0.5;
      hand.current = { x: clientX, time: timeStamp };
    },
    onPointerUp: letGo,
    onPointerCancel: letGo,
  };
}

const Behind = ({ juice }) => (
  <div className="absolute inset-0 overflow-hidden bg-top">
    <div className="halftone absolute inset-0 text-juice opacity-55" />
    <Pressed name="meet" juice={juice} className="text-deep" />
  </div>
);

/** Puts one into the visitor's six, and the can jumps for joy. */
function Add({ juice }) {
  const { box, begun, set } = usePick("box", "begun", "set");
  const { contextSafe } = useGSAP();
  const mine = box.filter((id) => id === juice.id).length, full = box.length === COUNT;
  const add = contextSafe(() => {
    set({ box: [...box, juice.id] });
    if (prefersStill()) return;
    gsap.timeline().to(pose, { lift: 0.3, duration: 0.24, ease: "power2.out" }).to(pose, { lift: 0, duration: 0.24, ease: "power2.in" });
    gsap.fromTo(pose, { whirl: -Math.PI * 2 }, { whirl: 0, duration: 1.1, ease: "power3.out" });
  });
  // On tall screens it takes the place of the scroll cue, once that has done its work
  const look = `group inline-flex h-11 items-center gap-3 rounded-full bg-dark pr-2 pl-5 text-[0.86rem] font-extrabold text-cream ${begun ? "" : "stacked:invisible"}`;
  const count = <span className="grid h-7 min-w-7 place-items-center rounded-full bg-top px-1.5 text-dark">{full ? "→" : mine || "+"}</span>;
  if (full)
    return (
      <Go href="/#box" data-side className={look}>
        <Roll>Your six is full</Roll>
        {count}
      </Go>
    );
  return (
    <button type="button" data-side onClick={add} className={look}>
      <Roll>{mine ? "One more for your six" : "Add to your six"}</Roll>
      {count}
    </button>
  );
}

function Front({ juice }) {
  const root = useRef(null);
  const here = useHere();
  const spin = useSpin();
  const index = JUICES.indexOf(juice);

  // Once the page is in view its can falls into it, and the name jumps as it lands
  useGSAP(
    () => {
      if (!here) return;
      const opening = isOpening(), letters = gsap.utils.toArray('[data-pressed="meet"] [data-letter]', document);
      if (prefersStill() || window.scrollY > window.innerHeight * 0.4) return void (pose.lift = 0);
      gsap.fromTo(letters, { ...SQUEEZE, ...LIFTED }, { yPercent: 0, scaleX: 1, scaleY: 1, duration: 0.9, ease: "pop", stagger: { each: 0.03, from: "center" }, delay: cue("name", LANDS - 0.02) });
      gsap.from("[data-word]", { ...SQUEEZE, duration: 0.7, ease: "pop", stagger: 0.025, delay: cue("words", LANDS + 0.15) });
      gsap.from("[data-side]", { scale: 0, duration: 0.7, ease: "pop", stagger: 0.08, delay: cue("words", LANDS + 0.15) + 0.2, clearProps: "transform" });
      if (opening) return; // the opening has a way of its own with the can (Loader.jsx)
      gsap
        .timeline()
        .fromTo(pose, { whirl: -5.4 }, { whirl: 0, duration: 1.9, ease: "power3.out" }, 0)
        .fromTo(pose, { lift: 2.9 }, { lift: 0, duration: LANDS, ease: "power2.in" }, 0)
        .to(pose, { lift: 0.09, duration: 0.13, ease: "power2.out" }, LANDS)
        .to(pose, { lift: 0, duration: 0.15, ease: "power2.in" }, LANDS + 0.13)
        .fromTo(pose, { crown: 0 }, { crown: 1, duration: 0.3, ease: "power2.out" }, LANDS - 0.02)
        .to(pose, { crown: 2, duration: 0.75, ease: "power1.in" }, LANDS + 0.28);
    },
    { scope: root, dependencies: [here] },
  );

  return (
    <div ref={root} data-meet className={`absolute inset-0 text-dark ${here ? "" : "invisible"}`}>
      <div data-live data-hinted {...spin} {...says("Drag to spin")} className="absolute top-[calc(50%-var(--u)*0.06)] left-1/2 h-[calc(var(--u)*1.85)] w-[calc(var(--u)*0.78)] -translate-1/2 touch-pan-y stacked:top-[calc(50%-var(--u)*0.24)] stacked:h-[calc(var(--u)*1.7)]" />
      <div className="safe pointer-events-none">
        <div className="absolute bottom-7 left-gutter max-w-[min(34vw,26rem)] stacked:inset-x-gutter stacked:bottom-[8.4rem] stacked:mx-auto stacked:max-w-md stacked:text-center squat:bottom-4">
          <h1 className="loud text-title beside:whitespace-nowrap stacked:text-[clamp(1.5rem,7vw,2.8rem)]">
            <span className="sr-only">{juice.name}: </span>
            <Words>{juice.tag}</Words>
          </h1>
          <p className="mt-3 text-lead leading-snug font-semibold squat:hidden short:hidden">
            <Words>{juice.note}</Words>
          </p>
        </div>
        <div className="absolute right-gutter bottom-7 flex flex-col items-end gap-4 mouse:right-[calc(var(--spacing-gutter)+1.4rem)] stacked:inset-x-0 stacked:bottom-[4.9rem] stacked:items-center squat:bottom-4 squat:gap-2">
          <p className="label text-right text-[0.78rem]! stacked:hidden">
            <Words>{`Nº ${juice.no} of 0${COUNT}, 330 mL`}</Words>
          </p>
          <Add juice={juice} />
        </div>
        <div className="absolute inset-x-0 bottom-6 flex flex-col items-center gap-3 stacked:bottom-5 squat:bottom-3 squat:gap-1.5">
          <Cue onGo={() => scrollTo(momentAt(0.42))} />
          <Picker label="Go to another juice" now={index} />
        </div>
      </div>
    </div>
  );
}

/** The name and the words give way, and the can moves over. */
function play({ film, at, find }) {
  film.to(find("[data-meet] .safe > div"), { y: 70, autoAlpha: 0, duration: 0.22, stagger: 0.02, ease: "power2.in" }, at + 0.3);
  film.set(find("[data-meet]"), { ...AWAY }, at + 0.62);
  film.to(find('[data-pressed="meet"]'), { yPercent: -14, scale: 1.08, duration: 0.9, ease: "power1.in" }, at + 0.2);
}

export const meet = { id: "can", name: "The can", length: LENGTH, best: 0, Behind, Front, play };
