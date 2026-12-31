"use client";

import { JUICES } from "@/data/juices";
import { SPARK } from "@/lib/shapes";
import { pose } from "@/three/stage";
import { during, flow, speak, Tide, Words } from "./words";

const LENGTH = 2.15;
const [{ tag, note }] = JUICES; // the film's star is the first juice on the wheel

const Behind = () => (
  <>
    <Tide name="burst-1" colour="bg-top text-top" waves={3} height={76} reverse />
    <Tide name="burst-2" colour="bg-juice text-juice" waves={2} height={62} />
    <div data-burst-words aria-hidden="true" className="giant invisible absolute top-1/2 left-0 flex -translate-y-1/2 items-center gap-[0.22em] pl-[100vw] text-[min(46svh,46vw)] text-top font-stretch-[112%] stacked:text-[34svh] stacked:font-stretch-condensed">
      {[tag, tag].map((words, i) => (
        <span key={i} className="flex items-center gap-[0.22em]">
          {words}
          <svg viewBox="0 0 24 24" className="size-[0.42em] shrink-0 fill-light">
            <path d={SPARK} />
          </svg>
        </span>
      ))}
    </div>
  </>
);

const Front = () => (
  <div data-burst className="away absolute inset-0 text-dark">
    <div className="safe">
      <h2 className="loud absolute top-1/2 left-gutter w-[min(30vw,34rem)] -translate-y-1/2 text-headline stacked:inset-x-gutter stacked:top-24 stacked:w-auto stacked:translate-y-0 stacked:text-center">
        <Words>Orange, from every side</Words>
      </h2>
      <p className="absolute top-1/2 right-[calc(var(--spacing-gutter)+1.4rem)] w-[min(22vw,21rem)] -translate-y-1/2 text-title leading-[1.08] font-extrabold tracking-tight stacked:inset-x-gutter stacked:top-auto stacked:bottom-8 stacked:mx-auto stacked:w-auto stacked:max-w-md stacked:translate-y-0 stacked:text-center">
        <Words>{note}</Words>
      </p>
    </div>
  </div>
);

/** The juice comes up, the can comes forward, and everything it is made of flies out from behind it. */
function play({ film, at, find, wide }) {
  flow(film, find('[data-tide="burst-1"]'), true, at - 0.06);
  flow(film, find('[data-tide="burst-2"]'), true, at + 0.04);

  film
    .set(pose, { along: wide ? 1 : 0.62, bulk: wide ? 1 : 0.86 }, at)
    .to(pose, { y: 0, size: wide ? 1.24 : 1.06, duration: 0.75, ease: "power2.inOut" }, at + 0.02)
    .to(pose, { yaw: Math.PI * 2, duration: 1.35, ease: "power2.inOut" }, at + 0.1)
    .to(pose, { roll: -0.12, duration: 0.6, ease: "power1.inOut" }, at + 0.3)
    .to(pose, { roll: 0.08, duration: 0.8, ease: "power1.inOut" }, at + 0.9)
    .to(pose, { crown: 1, duration: 0.26, ease: "power2.out" }, at + 0.3)
    .to(pose, { crown: 2, duration: 0.42, ease: "power1.in" }, at + 0.56)
    .to(pose, { swirl: 1, duration: 0.9, ease: "power1.inOut" }, at + 0.36)
    .to(pose, { unwind: 1, duration: 0.55, ease: "power1.in" }, at + 1.5)
    .to(pose, { burst: 1, duration: 0.8, ease: "none" }, at + 0.42)
    .to(pose, { gone: 1, duration: 0.6, ease: "power1.in" }, at + 1.5)
    .to(pose, { fizz: 0.9, duration: 0.3 }, at + 0.25)
    .to(pose, { fizz: 0, duration: 0.3 }, at + 1.75);

  const words = find("[data-burst-words]");
  during(film, words, at + 0.2, at + LENGTH);
  film.fromTo(words, { x: 0 }, { x: () => -words[0].offsetWidth, duration: LENGTH - 0.25, immediateRender: false }, at + 0.22);

  during(film, find("[data-burst]"), at + 0.4, at + LENGTH - 0.2);
  speak(film, find("[data-burst] h2 [data-word]"), at + 0.62, at + 1.5, { stagger: 0.04 });
  speak(film, find("[data-burst] p [data-word]"), at + 0.85, at + 1.5, { stagger: 0.018 });
}

export const burst = { id: "fruit", name: "The fruit", length: LENGTH, best: 1.2, Behind, Front, play };
