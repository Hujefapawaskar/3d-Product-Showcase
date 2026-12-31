"use client";

import { SHOWN } from "@/lib/gsap";
import { pose } from "@/three/stage";
import { during, speak, Tide, Words } from "../film/words";

const LENGTH = 1.95;
const TIP = (112 * Math.PI) / 180; // past the horizontal, so that it runs out by itself

const Behind = () => <Tide name="serve" colour="bg-juice text-juice" waves={3} height={58} />;

const Front = ({ juice }) => (
  <div data-serve className="away absolute inset-0 text-dark">
    <div className="safe">
      <div className="absolute top-[54%] left-gutter w-[min(43vw,46rem)] -translate-y-1/2 stacked:inset-x-gutter stacked:top-auto stacked:bottom-7 stacked:w-auto stacked:translate-y-0">
        <h2 className="text-lead font-black tracking-tight">
          <Words>At its best</Words>
        </h2>
        <ol className="mt-[clamp(0.6rem,2.4svh,1.6rem)] space-y-[clamp(0.7rem,2.6svh,1.7rem)]">
          {juice.serve.map((line) => (
            <li key={line} data-line className="loud text-[clamp(1.6rem,min(4.3vw,8svh),5rem)] stacked:text-[clamp(1.6rem,8.2vw,3.6rem)]">
              <Words>{line}</Words>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </div>
);

/** The can is tipped, and what runs out of it fills the screen. */
function play({ film, at, find, wide }) {
  // What stands on the page and where the stream meets it are one and the same number
  const tide = find('[data-tide="serve"]');
  const fill = (from, to, start, duration, ease = "none") =>
    film
      .fromTo(pose, { level: from }, { level: to, duration, ease, immediateRender: false }, start)
      .fromTo(tide, { yPercent: 118 * (1 - from) }, { yPercent: 118 * (1 - to), duration, ease, immediateRender: false }, start);

  const place = wide ? { x: 1.3, y: 0.95, size: 1.05 } : { x: 0.42, y: 1.2, size: 0.84 };
  const dry = at + LENGTH - 0.62; // the moment it runs dry
  const high = wide ? 0.55 : 0.62; //  as far as the juice comes while it is poured, just below the rim
  film
    .to(pose, { ...place, roll: TIP, duration: 0.6, ease: "power2.inOut" }, at - 0.4)
    .to(pose, { yaw: Math.PI * 4, duration: 0.8, ease: "power2.inOut" }, at - 0.4)
    .to(pose, { fizz: 0.9, duration: 0.4 }, at)
    .fromTo(pose, { pour: 0 }, { pour: 1, duration: 0.3, ease: "power1.in", immediateRender: false }, at + 0.02)
    .fromTo(pose, { crown: 0 }, { crown: 0.85, duration: 0.12, immediateRender: false }, at + 0.24)
    .fromTo(pose, { poured: 0 }, { poured: 1, duration: 0.24, ease: "power1.in", immediateRender: false }, dry)
    .to(pose, { crown: 2, duration: 0.3 }, dry + 0.1)
    // Empty, it is shaken once more and goes up and away
    .to(pose, { roll: TIP + 0.22, duration: 0.1, ease: "power1.inOut", yoyo: true, repeat: 1 }, dry + 0.06)
    .to(pose, { y: 3.4, roll: TIP + 0.9, duration: 0.42, ease: "power2.in" }, dry + 0.24);

  film.set(tide, { ...SHOWN, yPercent: 118 }, at + 0.18);
  fill(0, high - 0.12, at + 0.22, 0.4);
  fill(high - 0.12, high, at + 0.62, dry - at - 0.62);
  fill(high, 1, dry, 0.5, "power1.in");

  const end = at + LENGTH - 0.42;
  during(film, find("[data-serve]"), at - 0.1, at + LENGTH);
  speak(film, find("[data-serve] h2 [data-word]"), at + (wide ? 0 : 0.4), end);
  find("[data-serve] [data-line]").forEach((line, i) => speak(film, line.querySelectorAll("[data-word]"), at + (wide ? 0.1 : 0.46) + i * 0.17, end, { stagger: 0.03 }));
}

export const serve = { id: "pour", name: "The pour", length: LENGTH, best: 1.2, Behind, Front, play };
