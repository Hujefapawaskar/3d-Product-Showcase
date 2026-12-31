"use client";

import { pose, stage } from "@/three/stage";
import { during, flow, speak, Tide, Words } from "../film/words";

const LENGTH = 1.75, OF = 5;
const METERS = [["sweet", "Sweet"], ["sharp", "Sharp"], ["fizz", "Fizz"]];
const DROP = "M12 1.5C12 1.5 3 12 3 18.5a9 9 0 0 0 18 0C21 12 12 1.5 12 1.5Z";

const Behind = () => (
  <>
    <Tide name="taste" colour="bg-tint text-tint" waves={2} height={66} />
    {/* A sun for the can to stand in */}
    <div data-sun className="invisible absolute top-1/2 left-[75.5%] size-[calc(var(--u)*2.15)] -translate-1/2 overflow-hidden rounded-full bg-top stacked:top-[calc(50%-var(--u)*0.8)] stacked:left-1/2 stacked:size-[calc(var(--u)*1.55)]">
      <div className="halftone absolute inset-0 text-juice opacity-70" />
    </div>
  </>
);

/** How sweet, sharp and fizzy it is, in drops out of five. */
const Meters = ({ taste }) => (
  <dl className="mt-[clamp(1.2rem,4svh,2.6rem)] grid w-fit grid-cols-[auto_auto] items-center gap-x-7 gap-y-2.5 squat:mt-3 squat:gap-y-1">
    {METERS.map(([key, label]) => (
      <div key={key} data-meter className="contents">
        <dt className="text-lead font-black tracking-tight">
          <Words>{label}</Words>
        </dt>
        <dd className="flex gap-1.5">
          <span className="sr-only">{`${taste[key]} out of ${OF}`}</span>
          {Array.from({ length: OF }, (_, i) => (
            <svg key={i} viewBox="0 0 24 29" aria-hidden="true" className="h-7 w-auto overflow-visible squat:h-5">
              <path d={DROP} className="fill-dark/10" />
              {i < taste[key] && <path data-drop d={DROP} className="fill-juice stroke-dark [transform-box:fill-box] [transform-origin:50%_100%]" strokeWidth="2.2" />}
            </svg>
          ))}
        </dd>
      </div>
    ))}
  </dl>
);

const Front = ({ juice }) => (
  <div data-taste className="away absolute inset-0 text-dark">
    <div className="safe">
      <div className="absolute top-[54%] left-gutter w-[min(46vw,46rem)] -translate-y-1/2 stacked:inset-x-gutter stacked:top-auto stacked:bottom-6 stacked:w-auto stacked:translate-y-0">
        <h2 className="loud text-headline stacked:text-[clamp(1.9rem,9vw,4rem)] squat:text-[clamp(1.6rem,10svh,2.6rem)]">
          <Words>{juice.line}</Words>
        </h2>
        <p className="mt-[clamp(0.8rem,2.6svh,1.7rem)] max-w-[36rem] text-lead leading-[1.38] font-semibold squat:mt-2 squat:text-[0.86rem]">
          <Words>{juice.story}</Words>
        </p>
        <Meters taste={juice.taste} />
      </div>
    </div>
  </div>
);

/** What it tastes like: its fruit flies out from behind the can, and its juice winds up around it. */
function play({ film, at, find, wide }) {
  flow(film, find('[data-tide="taste"]'), true, at - 0.62, 0.62);
  const { w } = stage.view;
  film
    .set(pose, { across: wide ? 0.44 : 1, along: wide ? 0.95 : 0.5, bulk: 0.82 }, at - 0.3)
    .to(pose, { x: wide ? w * 0.255 : 0, y: wide ? 0 : 0.8, size: wide ? 1.12 : 0.86, duration: 0.7, ease: "power2.inOut" }, at - 0.6)
    .to(pose, { yaw: Math.PI * 2, duration: 1.5, ease: "power2.inOut" }, at - 0.6)
    .to(pose, { roll: -0.16, duration: 0.7, ease: "power1.inOut" }, at - 0.5)
    .to(pose, { roll: 0.12, duration: 0.9, ease: "power1.inOut" }, at + 0.35)
    .to(pose, { swirl: 1, duration: 0.85, ease: "power1.inOut" }, at - 0.1)
    .to(pose, { burst: 1, duration: 0.75 }, at - 0.18)
    .to(pose, { fizz: 0.6, duration: 0.3 }, at)
    .to(pose, { unwind: 1, duration: 0.5, ease: "power1.in" }, at + LENGTH - 0.6)
    .to(pose, { gone: 1, duration: 0.55, ease: "power1.in" }, at + LENGTH - 0.6);

  const sun = find("[data-sun]");
  during(film, sun, at - 0.35, at + LENGTH);
  film.fromTo(sun, { scale: 0 }, { scale: 1, duration: 0.5, ease: "back.out(1.5)" }, at - 0.32);
  film.to(sun, { scale: 0, duration: 0.35, ease: "power2.in" }, at + LENGTH - 0.45);

  const end = at + LENGTH - 0.5;
  during(film, find("[data-taste]"), at - 0.2, at + LENGTH - 0.1);
  speak(film, find("[data-taste] h2 [data-word]"), at + 0.02, end, { stagger: 0.04 });
  speak(film, find("[data-taste] p [data-word]"), at + 0.18, end, { stagger: 0.007, lead: 0.2 });
  speak(film, find("[data-taste] dt [data-word]"), at + 0.42, end, { stagger: 0.05 });
  film.fromTo(find("[data-taste] dd > svg"), { scale: 0 }, { scale: 1, duration: 0.14, stagger: 0.012, ease: "back.out(2)" }, at + 0.4);
  film.fromTo(find("[data-drop]"), { scale: 0 }, { scale: 1, duration: 0.16, stagger: 0.028, ease: "back.out(2.4)" }, at + 0.56);
  film.to(find("[data-taste] dd > svg"), { scale: 0, duration: 0.12, stagger: 0.006 }, end);
}

export const taste = { id: "taste", name: "The taste", length: LENGTH, best: 1, Behind, Front, play };
