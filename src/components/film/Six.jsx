"use client";

import { useEffect, useRef, useState } from "react";
import { COUNT, indexOf, JUICES } from "@/data/juices";
import { gsap, prefersStill, useGSAP } from "@/lib/gsap";
import { BESIDE, watchMedia } from "@/lib/screen";
import { usePick } from "@/lib/store";
import { pins, pose, rowPlace, stage } from "@/three/stage";
import Emblem from "../Emblem";
import Go from "../Go";
import Roll from "../Roll";
import { during, flow, speak, Tide, Words } from "./words";

const LENGTH = 1.35;

const Behind = () => <Tide name="six" colour="bg-[#ffe478] text-[#ffe478]" waves={2} height={70} />;

/** One can of the row: its name leads to its page, the button below puts one into the box. */
function Can({ index, full, onPick }) {
  const { id, name, juice, dark } = JUICES[index];
  const over = (on) => () => (stage.hover = on ? index : -1);
  return (
    <li data-can onPointerEnter={over(true)} onPointerLeave={over(false)} className="absolute top-0 left-0 will-change-transform">
      <div className="flex w-(--wide) -translate-x-1/2 flex-col items-center text-dark">
      <Go href={`/juice/${id}`} aria-label={`Discover ${name}`} className="absolute bottom-full h-(--tall) w-full" />
      <span className="mask mt-2 block">
        <span data-word className="block text-[0.95rem] leading-tight font-black tracking-tight stacked:text-[0.8rem]">{name}</span>
      </span>
      <button
        type="button"
        data-pick
        disabled={full}
        aria-label={`Add ${name} to your six`}
        onClick={() => onPick(id)}
        className="group mt-2 grid size-11 place-items-center rounded-full transition-[scale,opacity] duration-400 ease-pop hover:scale-112 active:scale-90 disabled:pointer-events-none disabled:opacity-35 stacked:mt-0.5 stacked:size-9.5 squat:mt-1 squat:size-8"
        style={{ background: juice, color: dark }}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-none stroke-current transition-[rotate] duration-500 ease-pop group-hover:rotate-90" strokeWidth="3" strokeLinecap="round">
          <path d="M8 2v12M2 8h12" />
        </svg>
      </button>
     </div>
    </li>
  );
}

/** Fill a box: six places, any mix. What has been chosen stays for the visit and shows in the header. */
function Front() {
  const root = useRef(null);
  const { box, set } = usePick("box", "set");
  const [done, setDone] = useState(false);
  const [roomy, setRoomy] = useState(true);
  useEffect(() => watchMedia(BESIDE, setRoomy), []);
  const full = box.length === COUNT;

  // Everything about a can stands at its foot, wherever the scene puts that
  useEffect(() => {
    root.current.querySelectorAll("[data-can]").forEach((element, index) => {
      pins.set(`can-${index}`, {
        point() {
          const { x, y, size } = rowPlace(index);
          return { x, y: y - 0.74 * size, z: 0 };
        },
        place(x, y) {
          if (!pose.row) return;
          const length = rowPlace(index).size * stage.view.px;
          element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          element.style.setProperty("--wide", `${(length * 0.62).toFixed(1)}px`);
          element.style.setProperty("--tall", `${(length * 1.45).toFixed(1)}px`);
        },
      });
    });
    return () => JUICES.forEach((_, index) => pins.delete(`can-${index}`));
  }, []);

  const { contextSafe } = useGSAP({ scope: root });
  const pick = contextSafe((id) => {
    if (full) return;
    set({ box: [...box, id] });
    const index = indexOf(id);
    if (!prefersStill()) gsap.fromTo(stage.hop, { [index]: 0 }, { keyframes: { [index]: [0, 1, 0] }, duration: 0.7, ease: "power1.inOut", overwrite: "auto" });
  });
  useGSAP(
    () => {
      if (box.length && !prefersStill()) gsap.fromTo(`[data-slot="${box.length - 1}"] img`, { scale: 0, y: -60, rotate: -90 }, { scale: 1, y: 0, rotate: 0, duration: 0.7, ease: "pop" });
    },
    { scope: root, dependencies: [box.length] },
  );
  // A wave runs through all six
  const cheer = contextSafe(() => {
    setDone(true);
    if (prefersStill()) return;
    JUICES.forEach((_, index) => gsap.fromTo(stage.hop, { [index]: 0 }, { keyframes: { [index]: [0, 1.15, 0] }, duration: 0.8, delay: index * 0.09, ease: "power1.inOut", overwrite: "auto" }));
  });
  const drop = (at) => {
    setDone(false);
    set({ box: box.filter((_, i) => i !== at) });
  };

  const says = done ? "Lovely choice. This shop is only a dream, though." : full ? "That is a full box." : box.length ? `${COUNT - box.length} more to go` : "Any mix you like";
  return (
    <div ref={root} data-six className="away absolute inset-0 text-dark">
      <div className="safe">
        <h2 className="loud absolute inset-x-gutter top-[12.5%] text-center text-headline stacked:top-[4.9rem] stacked:text-[clamp(1.4rem,7.7vw,3.4rem)] squat:top-[13%]">
          <Words>Fill your own six</Words>
        </h2>
        <p aria-live="polite" className="absolute inset-x-gutter top-[calc(5.2rem+clamp(1.4rem,7.7vw,3.4rem))] text-center text-[0.95rem] leading-tight font-bold beside:hidden">
          {says}
        </p>
      </div>
      <ul data-row>
        {JUICES.map(({ id }, index) => (
          <Can key={id} index={index} full={full} onPick={pick} />
        ))}
      </ul>
      <div className="safe pointer-events-none">
        <div data-box className="absolute inset-x-gutter bottom-6 mx-auto flex w-fit max-w-full items-center gap-4 rounded-[1.8rem] bg-dark p-3 pr-4 text-cream stacked:bottom-3.5 stacked:w-auto stacked:max-w-[28rem] stacked:gap-2 stacked:rounded-full stacked:p-2 squat:bottom-2 squat:p-2 squat:pr-3">
          <ol aria-label="Your six" className="flex gap-1.5 stacked:flex-1 stacked:gap-1">
            {Array.from({ length: COUNT }, (_, i) => (
              <li key={i} data-slot={i} className="grid size-12 place-items-center overflow-hidden rounded-full border-2 border-dashed border-cream/35 stacked:aspect-square stacked:size-auto stacked:flex-1 squat:size-9">
                {box[i] && (
                  <button type="button" aria-label={`Take ${JUICES[indexOf(box[i])].name} out`} title="Take it out" onClick={() => drop(i)}>
                    <Emblem id={box[i]} className="size-10.5 stacked:size-full squat:size-7.5" />
                  </button>
                )}
              </li>
            ))}
          </ol>
          <p aria-live="polite" className="min-w-44 text-[0.9rem] leading-snug font-bold stacked:hidden">
            {says}
          </p>
          <button
            type="button"
            disabled={!full}
            onClick={cheer}
            className={`group h-11 rounded-full bg-top px-6 text-[0.86rem] font-extrabold text-dark transition-[opacity,scale] duration-400 ease-pop disabled:pointer-events-none stacked:px-[clamp(0.8rem,4vw,1.5rem)] ${full && !done ? "" : "scale-90 opacity-30"}`}
          >
            <Roll>{"Take it" + (roomy ? " home" : "")}</Roll>
          </button>
        </div>
      </div>
    </div>
  );
}

/** All six come up side by side. */
function play({ film, at, find }) {
  flow(film, find('[data-tide="six"]'), true, at - 0.3, 0.5);
  film.to(pose, { row: 1, duration: 0.85 }, at - 0.12);
  during(film, find("[data-six]"), at + 0.05);
  speak(film, find("[data-six] h2 [data-word]"), at + 0.12, undefined, { stagger: 0.04 });
  speak(film, find("[data-six] [data-can] [data-word]"), at + 0.5, undefined, { stagger: 0.03 });
  film.fromTo(find("[data-pick]"), { scale: 0 }, { scale: 1, duration: 0.2, stagger: 0.03, ease: "back.out(2.4)", clearProps: "scale" }, at + 0.6);
  film.fromTo(find("[data-box]"), { yPercent: 180 }, { yPercent: 0, duration: 0.35, ease: "power2.out" }, at + 0.55);
}

export const six = { id: "box", name: "Your six", length: LENGTH, best: LENGTH, Behind, Front, play };
