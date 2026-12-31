"use client";

import { JUICES } from "@/data/juices";
import { coloursOf } from "@/lib/dress";
import { says } from "@/lib/store";
import { pose, stage } from "@/three/stage";
import Discover from "../Discover";
import Go from "../Go";
import { during, flow, speak, Tide, Words } from "../film/words";
import Pressed from "./Pressed";

const LENGTH = 1.25;

const Behind = ({ next }) => (
  <div className="absolute inset-0" style={coloursOf(next)}>
    <Tide name="next" colour="bg-top text-top" waves={2} height={70} reverse />
    <Pressed name="next" juice={next} className="invisible text-deep" />
  </div>
);

/** The can that comes next stands ready. Everything here leads to it. */
const Front = ({ next }) => {
  const over = (on) => () => (stage.hover = on ? JUICES.indexOf(next) : -1);
  const hint = says("Pour the next one");
  return (
    <div data-next className="away absolute inset-0 text-dark" style={coloursOf(next)}>
      <Go
        href={`/juice/${next.id}`}
        data-hinted
        aria-hidden="true"
        tabIndex={-1}
        onPointerEnter={(event) => (hint.onPointerEnter(event), over(true)())}
        onPointerLeave={() => (hint.onPointerLeave(), over(false)())}
        className="absolute inset-x-[12%] top-[22%] bottom-0"
      />
      <div className="safe pointer-events-none">
        <div className="absolute bottom-7 left-gutter max-w-[min(30vw,24rem)] stacked:inset-x-gutter stacked:top-[5.4rem] stacked:bottom-auto stacked:max-w-none stacked:text-center squat:bottom-4">
          <p className="text-lead font-black tracking-tight short:sr-only">
            <Words>Next on the wheel</Words>
          </p>
          <h2 className="loud mt-1.5 text-title stacked:sr-only">
            <Words>{next.tag}</Words>
          </h2>
        </div>
        <div className="absolute right-gutter bottom-7 mouse:right-[calc(var(--spacing-gutter)+1.4rem)] stacked:inset-x-0 stacked:bottom-6 stacked:text-center squat:bottom-4">
          <Discover data-go href={`/juice/${next.id}`}>{`Discover ${next.name}`}</Discover>
        </div>
      </div>
    </div>
  );
};

/** The next juice rises over this one, and its can out of it. */
function play({ film, at, find }) {
  flow(film, find('[data-tide="next"]'), true, at - 0.12, 0.5);
  film.to(pose, { fizz: 0.4, duration: 0.3 }, at);
  film.fromTo(pose, { next: 0 }, { next: 1, duration: 0.75, ease: "power2.out", immediateRender: false }, at + 0.16);
  const name = find('[data-pressed="next"]');
  during(film, name, at + 0.15);
  film.fromTo(name, { yPercent: 9 }, { yPercent: 0, duration: 0.7, ease: "power2.out" }, at + 0.18);
  speak(film, find('[data-pressed="next"] [data-letter]'), at + 0.24, undefined, { stagger: 0.025, lead: 0.34 });
  during(film, find("[data-next]"), at + 0.3);
  speak(film, find("[data-next] .safe [data-word]"), at + 0.55, undefined, { stagger: 0.04 });
  film.fromTo(find("[data-go]"), { scale: 0 }, { scale: 1, duration: 0.24, ease: "back.out(2)", clearProps: "scale" }, at + 0.7);
}

export const next = { id: "next", name: "Next", length: LENGTH, best: LENGTH, Behind, Front, play };
