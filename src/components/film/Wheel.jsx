"use client";

import { useRef } from "react";
import { BRAND } from "@/data/brand";
import { COUNT, juiceAt, JUICES } from "@/data/juices";
import { AWAY, gsap, prefersStill, SQUEEZE, useGSAP } from "@/lib/gsap";
import { useHere } from "@/lib/here";
import { cue, isOpening } from "@/lib/opening";
import { followTo, toOffset } from "@/lib/scroll";
import { put, says, usePick } from "@/lib/store";
import { pose, stage } from "@/three/stage";
import Cue from "../Cue";
import Discover from "../Discover";
import Go from "../Go";
import Picker from "../Picker";
import Names from "./Names";
import { LENGTH, restAt, step, turnTo, turnToJuice, useTurns } from "./turns";
import { during, Words } from "./words";

/** Turning the wheel with a mouse: it goes with the hand, and takes the page along, so that hand and scroll always agree. Fingers swipe it (turns.js). */
function useHand() {
  const hand = useRef(null);
  return {
    dragged: () => hand.current?.moved > 6,
    onPointerDown(event) {
      if (event.button || event.pointerType === "touch") return;
      hand.current = { x: event.clientX, from: pose.turn, turn: pose.turn, moved: 0, id: event.pointerId };
    },
    onPointerMove(event) {
      const held = hand.current;
      if (!held || held.id !== event.pointerId || held.done) return;
      const dx = event.clientX - held.x;
      held.moved = Math.max(held.moved, Math.abs(dx));
      if (held.moved < 6) return;
      if (!held.caught) {
        held.caught = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        put("hint", null);
      }
      held.turn = Math.min(COUNT, Math.max(0, held.from - dx / (stage.view.px * 1.15))); // about as far as the cans travel
      followTo(toOffset(restAt(held.turn)));
    },
    onPointerUp() {
      const held = hand.current;
      if (!held) return;
      held.done = true;
      // A third of the way is enough to go on to the next
      if (held.moved > 6) turnTo(Math.round(held.turn + Math.sign(held.turn - held.from) * 0.2), 0.8);
      setTimeout(() => hand.current === held && (hand.current = null), 0); // the click comes after
    },
  };
}

function Cans() {
  const { flavour } = usePick("flavour");
  const { dragged, ...hand } = useHand();
  const { id, name } = JUICES[flavour];
  return (
    <div data-live data-hinted {...hand} onPointerCancel={hand.onPointerUp} className="absolute inset-0 touch-pan-y">
      <Go href={`/juice/${id}`} aria-label={`Discover ${name}`} onClick={(event) => dragged() && event.preventDefault()} {...says("Discover the juice")} className="absolute top-[calc(50%-var(--u)*0.35)] left-1/2 h-[calc(var(--u)*1.45)] w-[calc(var(--u)*0.6)] -translate-1/2" />
      {[-1, 1].map((side) => (
        <button
          key={side}
          type="button"
          aria-label={side < 0 ? "Previous juice" : "Next juice"}
          onClick={() => dragged() || step(side)}
          {...says(side < 0 ? "Turn it back" : `Turn to ${juiceAt(flavour + 1).name}`)}
          className={`absolute top-[calc(50%+var(--u)*0.04)] h-[calc(var(--u)*1.4)] w-[calc(var(--u)*0.6)] -translate-1/2 ${side < 0 ? "left-[calc(50%-var(--u)*1.28)] -rotate-34 stacked:left-[calc(50%-var(--u)*1.09)]" : "left-[calc(50%+var(--u)*1.28)] rotate-34 stacked:left-[calc(50%+var(--u)*1.09)]"}`}
        />
      ))}
    </div>
  );
}

/** The words that belong to the juice on top. They change with it. */
function Notes() {
  const { flavour } = usePick("flavour");
  const here = useHere();
  const { note, name, id } = JUICES[flavour];
  return (
    <div className="safe">
      <div className="absolute right-gutter bottom-7 flex flex-col items-end text-right mouse:right-[calc(var(--spacing-gutter)+1.4rem)] stacked:hidden squat:bottom-4">
        <p key={id} className="mb-4 max-w-[clamp(10.5rem,34vw-11rem,19rem)] text-lead leading-snug font-semibold squat:hidden">
          <Words rise={here ? cue("words", 0.12) : undefined}>{note}</Words>
        </p>
        <Discover href={`/juice/${id}`} data-side>{`Discover ${name}`}</Discover>
      </div>
    </div>
  );
}

function Front() {
  const root = useRef(null);
  const { flavour } = usePick("flavour");
  const here = useHere();
  const { id, name, tag } = JUICES[flavour];

  useGSAP(
    () => {
      if (!here || prefersStill()) return;
      // Back from another page, the wheel rolls in (the opening has its own way of doing it)
      if (!isOpening()) {
        stage.stood = -2; // from below, for the cans to spin as they come and not as they go
        gsap.fromTo(pose, { rolled: -1.6 }, { rolled: 0, duration: 1.8, ease: "glide" });
      }
      gsap.from("[data-claim] [data-word]", { ...SQUEEZE, duration: 0.8, ease: "pop", stagger: 0.05, delay: cue("words", 0.3) });
      gsap.from("[data-side]", { scale: 0, duration: 0.7, ease: "pop", stagger: 0.08, delay: cue("words", 0.3) + 0.2, clearProps: "transform" });
    },
    { scope: root, dependencies: [here] },
  );
  useTurns();

  return (
    <div ref={root} data-wheel className="absolute inset-0 text-dark">
      <Cans />
      <Notes />
      <div className="safe pointer-events-none">
        <div data-claim className="absolute bottom-7 left-gutter stacked:inset-x-gutter stacked:bottom-[12.6rem] stacked:text-center squat:bottom-4 short:sr-only">
          <h1 className="loud sticker text-[clamp(1.15rem,min(3.1vw-0.75rem,4.6svh),2.6rem)] stacked:text-[clamp(1.4rem,6.4vw,2.8rem)] squat:text-[1.35rem]">
            {BRAND.claim.map((line) => (
              <span key={line} className="block">
                <Words>{line}</Words>
              </span>
            ))}
          </h1>
          <p className="mt-3 max-w-[clamp(9rem,26vw-7.5rem,15rem)] text-[0.92rem] leading-snug font-semibold stacked:hidden squat:hidden">
            <Words>{BRAND.about}</Words>
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-6 flex flex-col items-center gap-3 stacked:bottom-5 squat:bottom-3 squat:gap-1.5">
          <Cue onGo={() => step(1)} />
          <Picker label="Turn the wheel to" now={flavour} onPick={turnToJuice} />
          <div className="beside:hidden">
            <Discover href={`/juice/${id}`} data-side>{`Discover ${name}`}</Discover>
            <span className="sr-only">{tag}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function play({ film, at, find }) {
  film.fromTo(pose, { turn: 0 }, { turn: COUNT, duration: LENGTH, immediateRender: false }, at);
  const end = at + LENGTH;
  during(film, find("[data-wheel]"), at, end + 0.25);
  film.to(find("[data-claim], [data-side], [data-wheel] .safe > div"), { y: 70, autoAlpha: 0, duration: 0.2, stagger: 0.015, ease: "power2.in" }, end);
  // The can pushes the two halves of its name out of the picture
  film.to(find("[data-names]"), { scaleX: 2.4, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, end).set(find("[data-names]"), { ...AWAY }, end + 0.46);
  film.to(pose, { wheel: 0, duration: 0.5, ease: "power2.in" }, end);
}

/** Each juice on top of the wheel is a place of its own: /#kiwi */
const marks = JUICES.map(({ id }, i) => ({ id, best: restAt(i) }));

export const wheel = { id: "wheel", name: "The six", length: LENGTH, best: 0, marks, Behind: Names, Front, play };
