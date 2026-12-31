"use client";

import { useEffect, useRef } from "react";
import { pins, pose, stage } from "@/three/stage";
import { during, flow, speak, Words } from "./words";

const LENGTH = 2.35;
const TILT = (-62 * Math.PI) / 180; // on wide screens the can comes apart from corner to corner
const MIDDLE = 0.63; //              of the stack once it is apart, above the middle of the can

/** What the can is made of, from the top: name, about, how far `up` the stack (`tall`: on tall screens) and which `side` of it. A `brief` one goes without its line on low screens. */
const PARTS = [
  { name: "Tab", about: "One pull, one psst.", up: 2.4, side: 1 },
  { name: "Lid", about: "Keeps the fizz in until you say so.", up: 2.12, side: -1, brief: true },
  { name: "Juice", about: "The loud part, bubbles included.", up: 1.2, tall: 1.5, side: 1 },
  { name: "Can", about: "330 mL of cold, light metal.", up: -0.62, side: -1 },
];

/** A point on the axis of the can, wherever that is now, and out from it to one side. */
const onAxis = ({ up: high, tall = high, side }) => () => {
  const { x, y, size, roll } = pose, out = side * 0.33, up = stage.view.wide ? high : tall;
  const sin = Math.sin(roll), cos = Math.cos(roll);
  return { x: x + (out * cos - up * sin) * size, y: y + (out * sin + up * cos) * size, z: 0.1 };
};

const Behind = () => (
  <p data-inside-title aria-hidden="true" className="giant invisible absolute top-[calc(54lvh-0.42em)] left-1/2 -translate-x-1/2 text-[min(27vw,46svh)] text-light font-stretch-expanded stacked:top-auto stacked:bottom-[4%] stacked:text-[44vw] stacked:font-stretch-condensed">
    {[..."Psst"].map((letter, i) => (
      <span key={i} className="mask -my-[0.1em] inline-block py-[0.1em]">
        <span data-letter className="inline-block">{letter}</span>
      </span>
    ))}
  </p>
);

function Front() {
  const root = useRef(null);
  useEffect(() => {
    root.current.querySelectorAll("[data-part]").forEach((element, i) => {
      pins.set(`part-${i}`, { point: onAxis(PARTS[i]), place: (x, y) => stage.view.w && (element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`) });
    });
    return () => PARTS.forEach((_, i) => pins.delete(`part-${i}`));
  }, []);
  return (
    <div ref={root} data-inside className="away absolute inset-0 text-dark">
      <div className="safe">
        <h2 className="loud absolute top-[17%] left-gutter w-[min(36vw,36rem)] text-headline stacked:inset-x-gutter stacked:top-20 stacked:w-auto stacked:text-[clamp(1.9rem,9.4vw,3.6rem)] squat:top-[20%]">
          <Words>What is inside</Words>
        </h2>
      </div>
      <ul>
        {PARTS.map(({ name, about, side, brief }) => (
          <li key={name} data-part className="absolute top-0 left-0 will-change-transform">
            <span data-dot className="absolute -top-1.5 -left-1.5 size-3 rounded-full border-[3px] border-dark bg-top" />
            {/* Across the axis of the can: up and left of it, or down and right */}
            <span className={`absolute origin-top-left stacked:rotate-0! ${side > 0 ? "beside:rotate-28" : "beside:-rotate-152 stacked:-scale-x-100"}`}>
              <span data-line className="absolute top-[-1px] left-1.5 block h-0.5 w-[7vw] origin-left bg-dark stacked:w-[5vw] beside:w-[min(6.5vw,9svh)]" />
            </span>
            <span className={`absolute block w-[min(13.5vw,12rem)] stacked:top-2.5 stacked:w-[29vw] ${side > 0 ? "beside:top-[min(3.6vw,5.2svh)] beside:left-[min(6.6vw,9svh)] stacked:left-[2.5vw]" : "text-right beside:right-[min(6.8vw,9.4svh)] beside:bottom-[min(1.2vw,1.8svh)] stacked:right-[2.5vw]"}`}>
              <strong className="loud block text-title stacked:text-[1.35rem]">
                <Words>{name}</Words>
              </strong>
              <span className={`mt-1.5 block text-[0.92rem] leading-snug font-semibold stacked:text-[0.78rem] ${brief ? "squat:hidden" : ""}`}>
                <Words>{about}</Words>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The juice behind runs off, and the can opens out along its own axis. */
function play({ film, at, find, wide }) {
  flow(film, find('[data-tide="burst-2"]'), false, at - 0.1);
  flow(film, find('[data-tide="burst-1"]'), false, at);

  // The whole stack has to fit, corner to corner on wide screens and upright on tall ones
  const { w, h } = stage.view, size = wide ? Math.min(0.92, w / (4.9 + Math.max(0, 1.6 - w / h) * 2.2)) : 0.7;
  const roll = wide ? TILT : -0.03;
  const aside = wide ? { x: -0.22, y: -0.2 } : { x: 0, y: -0.14 };
  film
    .to(pose, { roll, size, x: Math.sin(roll) * MIDDLE * size + aside.x, y: -Math.cos(roll) * MIDDLE * size + aside.y, duration: 0.85, ease: "power2.inOut" }, at)
    .to(pose, { yaw: Math.PI * 2 + 0.5, duration: 1.7 }, at + 0.1)
    .to(pose, { dew: 0, duration: 0.3 }, at + 0.1)
    .to(pose, { apart: 1, duration: 0.85, ease: "power1.inOut" }, at + 0.32)
    .to(pose, { words: 1, duration: 0.5, ease: "power1.inOut" }, at + 0.8)
    .to(pose, { words: 0, duration: 0.25, ease: "power1.in" }, at + 1.78)
    // Then the juice in the middle swells until it is all there is
    .to(pose, { flood: 1, duration: 0.5, ease: "power1.in" }, at + LENGTH - 0.5);

  const title = find("[data-inside-title]");
  during(film, title, at + 0.2, at + LENGTH);
  speak(film, find("[data-inside-title] [data-letter]"), at + 0.36, at + 1.85, { lead: 0.4, stagger: 0.05 });
  during(film, find("[data-inside]"), at + 0.2, at + LENGTH - 0.15);
  speak(film, find("[data-inside] h2 [data-word]"), at + 0.4, at + 1.72, { stagger: 0.04 });
  find("[data-part]").forEach((part, i) => {
    const from = at + 0.98 + i * 0.1, all = (name) => part.querySelectorAll(name);
    film
      .fromTo(all("[data-dot]"), { scale: 0 }, { scale: 1, duration: 0.16, ease: "back.out(3)" }, from)
      .fromTo(all("[data-line]"), { scaleX: 0 }, { scaleX: 1, duration: 0.2, ease: "power2.out" }, from + 0.04)
      .to(all("[data-dot], [data-line]"), { scale: 0, duration: 0.14 }, at + 1.76);
    speak(film, all("[data-word]"), from + 0.12, at + 1.72, { stagger: 0.012, lead: 0.2 });
  });
}

export const inside = { id: "inside", name: "Inside", length: LENGTH, best: 1.62, Behind, Front, play };
