"use client";

import { useRef } from "react";
import { JUICES } from "@/data/juices";
import { useHere } from "@/lib/here";
import { cue } from "@/lib/opening";
import { usePick } from "@/lib/store";
import { setAcross, useFit } from "@/lib/type";
import { Words } from "./words";

/** Sets each name as large as the room beside the can, or above it, allows. */
function fitNames(root, { u, wide }) {
  const edge = parseFloat(getComputedStyle(root).paddingLeft);
  const room = wide ? window.innerWidth / 2 - edge - u * 0.37 : window.innerWidth - edge * 2;
  for (const name of root.querySelectorAll("[data-name]")) {
    const halves = [...name.querySelectorAll("[data-half]")];
    const widthOf = () => {
      const [left, right] = halves.map((half) => half.offsetWidth);
      return wide ? Math.max(left, right) : left + right;
    };
    setAcross(name, { room, height: u * (wide ? 0.63 : 0.46), widthOf });
  }
}

function Name({ juice, shown }) {
  const middle = (juice.name.length - 1) / 2;
  return (
    <p data-name data-shown={shown || undefined} className="giant name absolute inset-x-gutter top-0 flex -translate-y-1/2 justify-center" style={{ color: juice.juice, "--wait": `${shown ? cue("name", 0.1) : 0}s` }}>
      {juice.halves.map((half, side) => (
        <span key={side} className={`flex beside:w-1/2 ${side ? "justify-start beside:pl-[calc(var(--u)*0.37)]" : "justify-end beside:pr-[calc(var(--u)*0.37)]"}`}>
          <span data-half className="mask -my-[0.14em] py-[0.14em]">
            {[...half].map((letter, i) => (
              <span key={i} className="inline-block" style={{ "--off": Math.abs(i + side * juice.halves[0].length - middle) }}>
                {letter}
              </span>
            ))}
          </span>
        </span>
      ))}
    </p>
  );
}

/** Its number and its character, to either side of the can. */
function Captions({ here, flavour }) {
  const { id, no, tag } = JUICES[flavour];
  return (
    <div className={`text-dark stacked:hidden ${here ? "" : "invisible"}`}>
      {[["no", `Nº ${no} of 0${JUICES.length}`, "right-[calc(50%+var(--u)*0.42)]"], ["tag", tag, "left-[calc(50%+var(--u)*0.42)]"]].map(([key, words, place]) => (
        <p key={key + id} className={`label absolute top-[calc(50%-var(--u)*0.42)] text-[0.78rem]! ${place}`}>
          <Words rise={here ? cue("words", 0.12) : undefined}>{words}</Words>
        </p>
      ))}
    </div>
  );
}

/** The name of the juice on top of the wheel, parted by the can that stands in it. */
export default function Names() {
  const root = useRef(null);
  const { flavour } = usePick("flavour");
  const here = useHere();

  useFit(root, fitNames);

  return (
    <div ref={root} data-names aria-hidden="true" className="absolute inset-0 px-gutter">
      <div className="absolute inset-x-0 top-[calc(50%-var(--u)*0.8)] stacked:top-[calc(50%-var(--u)*1.29)]">
        {JUICES.map((juice, i) => (
          <Name key={juice.id} juice={juice} shown={here && i === flavour} />
        ))}
      </div>
      <Captions here={here} flavour={flavour} />
    </div>
  );
}
