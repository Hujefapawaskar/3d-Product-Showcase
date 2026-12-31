"use client";

import { pose } from "@/three/stage";
import { during } from "./words";

const LENGTH = 2.3;
const TEXT = "Juice was never meant to sit still. Ours floats, bumps into its neighbours and comes out another colour. Go on, give it a push.";

const Front = () => (
  <div data-afloat className="away absolute inset-0 text-dark">
    <div className="safe grid place-items-center px-gutter">
      <p className="max-w-[17em] text-center text-[clamp(1.9rem,min(4.9vw,8.6svh),5.4rem)] leading-[1.02] font-black tracking-[-0.035em] text-balance font-stretch-[104%]">
        <span className="sr-only">{TEXT}</span>
        <span aria-hidden="true">
          {TEXT.split(" ").map((word, i) => (
            <span key={i} data-ink>{`${word} `}</span>
          ))}
        </span>
      </p>
    </div>
  </div>
);

/** One juice fills the screen and falls apart into six, which float between the words and whoever reads them. */
function play({ film, at, find }) {
  // Behind the flood the can is put back together and out of the way
  film.set(pose, { shown: 0, apart: 0, words: 0, swirl: 0, unwind: 0, burst: 0, gone: 0, crown: 0, roll: 0, x: 0, y: 0, dew: 0.8, yaw: Math.PI * 2 }, at + 0.01);
  film
    .to(pose, { flood: 0, duration: 0.75, ease: "power2.out" }, at + 0.04)
    .to(pose, { pool: 1, duration: 0.85, ease: "power1.out" }, at + 0.04)
    .to(pose, { fizz: 0.7, duration: 0.3 }, at + 0.3)
    .to(pose, { pool: 0, duration: 0.5, ease: "power1.in" }, at + LENGTH - 0.42);

  during(film, find("[data-afloat]"), at + 0.04, at + LENGTH);
  film.fromTo(find("[data-ink]"), { opacity: 0.13 }, { opacity: 1, duration: 0.16, stagger: 0.95 / TEXT.split(" ").length }, at + 0.5);
  film.fromTo(find("[data-afloat] p"), { y: "12vh", autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, ease: "power2.out" }, at + 0.12);
  film.to(find("[data-afloat] p"), { y: "-14vh", autoAlpha: 0, duration: 0.3, ease: "power2.in" }, at + LENGTH - 0.4);
}

export const afloat = { id: "afloat", name: "Afloat", length: LENGTH, best: 1.55, Front, play };
