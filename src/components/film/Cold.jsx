"use client";

import { pose } from "@/three/stage";
import { during, speak, Words } from "./words";

const LENGTH = 2.05, WARM = 24, COLD = 4;

const Behind = () => (
  <>
    <div data-sky className="absolute inset-0 bg-linear-to-b from-[#4fb0ee] via-[#86cdf7] to-[#c9edff] opacity-0" />
    {/* The can stands between the number and its sign */}
    <div data-degrees aria-hidden="true" className="giant invisible absolute inset-x-0 top-[41%] text-[min(58svh,33vw)] text-white tabular-nums stacked:top-[calc(50%-var(--u)*0.98)] stacked:text-[min(56vw,24svh)] font-stretch-[88%] stacked:font-stretch-condensed">
      {[String(WARM), "°"].map((sign, i) => (
        <span key={sign} className={`mask absolute top-0 -translate-y-1/2 py-[0.12em] ${i ? "left-[calc(50%+var(--u)*0.42)] stacked:left-[66%]" : "right-[calc(50%+var(--u)*0.42)] stacked:right-[34%]"}`}>
          <span data-number className="inline-block">
            {sign}
          </span>
        </span>
      ))}
    </div>
  </>
);

const Front = () => (
  <div data-cold className="away absolute inset-0 text-[#0b3a63]">
    <div className="safe">
      <div className="absolute inset-x-gutter bottom-[12%] flex items-end justify-between mouse:right-[calc(var(--spacing-gutter)+1.4rem)] stacked:bottom-6 stacked:flex-col stacked:items-center stacked:gap-3 stacked:text-center">
        <h2 className="loud w-[min(30vw,32rem)] text-headline stacked:w-auto stacked:max-w-[11em] stacked:text-[clamp(1.7rem,8.4vw,3.6rem)]">
          <Words>Best at four degrees</Words>
        </h2>
        <p className="w-[min(22vw,20rem)] text-lead leading-snug font-bold stacked:w-auto stacked:max-w-xs">
          <Words>An hour in the fridge will do it. So will ten minutes up to the neck in ice.</Words>
        </p>
      </div>
    </div>
  </div>
);

/** From room temperature to four degrees, with a can dropped into ice. */
function play({ film, at, find, wide }) {
  const size = wide ? 1.2 : 1.02, rest = wide ? 0.02 : 0.06;
  film
    .fromTo(find("[data-sky]"), { opacity: 0 }, { opacity: 1, duration: 0.45 }, at - 0.18)
    .set(pose, { shown: 1, y: 3, size, roll: 0.5, yaw: Math.PI * 2 - 1.2, dew: 1 }, at)
    .to(pose, { y: rest, duration: 0.42, ease: "power2.in" }, at + 0.08)
    .to(pose, { roll: 0.07, yaw: Math.PI * 2 + 0.12, duration: 0.7, ease: "power2.out" }, at + 0.1)
    .to(pose, { y: rest + 0.07, duration: 0.08, ease: "power1.out" }, at + 0.5)
    .to(pose, { y: rest, duration: 0.09, ease: "power1.in" }, at + 0.58)
    .to(pose, { ice: 1, duration: 0.95 }, at + 0.26)
    .to(pose, { frost: 1, duration: 0.8 }, at + 0.62)
    .to(pose, { fizz: 0.5, duration: 0.3 }, at + 0.1)
    // And out of the picture, all together
    .to(pose, { melt: 1, duration: 0.42, ease: "power1.in" }, at + LENGTH - 0.42)
    .to(pose, { y: -2.8, roll: -0.35, duration: 0.42, ease: "power1.in" }, at + LENGTH - 0.4)
    .to(pose, { fizz: 0, duration: 0.25 }, at + LENGTH - 0.35)
    .set(pose, { shown: 0 }, at + LENGTH);

  const degrees = find("[data-degrees]"), [number] = find("[data-number]");
  during(film, degrees, at, at + LENGTH);
  speak(film, find("[data-number]"), at + 0.12, at + LENGTH - 0.38, { lead: 0.35, stagger: 0.05 });
  const reading = { value: WARM };
  film.to(reading, { value: COLD, duration: 0.95, ease: "power1.inOut", onUpdate: () => (number.textContent = Math.round(reading.value)) }, at + 0.4);
  during(film, find("[data-cold]"), at + 0.3, at + LENGTH);
  speak(film, find("[data-cold] h2 [data-word]"), at + 0.72, at + LENGTH - 0.42, { stagger: 0.035 });
  speak(film, find("[data-cold] p [data-word]"), at + 0.95, at + LENGTH - 0.42, { stagger: 0.01 });
}

export const cold = { id: "cold", name: "Ice cold", length: LENGTH, best: 1.5, Behind, Front, play };
