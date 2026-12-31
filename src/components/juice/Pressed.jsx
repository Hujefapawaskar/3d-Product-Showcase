"use client";

import { useRef } from "react";
import { setAcross, useFit } from "@/lib/type";

const TALLEST = 2.3; // letters can be drawn out this far and still look cut from one piece

/** Where the name stands: how far its middle is above that of the screen, and how tall it is, in cans. */
const WIDE = { y: 0.11, height: 1.68 };
const TALL = { y: 0.24, height: 0.98, gap: 0.08 };

/** One line across the screen on wide ones, two on tall ones. */
function press(root, { u, wide }) {
  const row = root.querySelector("[data-row]"), halves = [...root.querySelectorAll("[data-half]")];
  for (const line of [row, ...halves]) line.removeAttribute("style");
  const room = root.clientWidth - 2 * parseFloat(getComputedStyle(root).getPropertyValue("--edge"));
  const { y, height, gap = 0 } = wide ? WIDE : TALL;
  (wide ? [row] : halves).forEach((line, i) => {
    const capitals = setAcross(line, { room, height: height * u });
    const down = wide ? 0 : (i - 0.5) * (height + gap);
    Object.assign(line.style, { top: `calc(50% + ${((down - y) * u).toFixed(1)}px)`, translate: "0 -50%", scale: `1 ${Math.min(TALLEST, (height * u) / capitals).toFixed(3)}` });
  });
}

/** The name of a juice, pressed into the width of the screen whatever its length. It stands behind the can. */
export default function Pressed({ name, juice, className = "" }) {
  const root = useRef(null);
  useFit(root, press);
  return (
    <p ref={root} data-pressed={name} aria-hidden="true" className={`giant absolute inset-0 [--edge:14px] mouse:beside:[--edge:32px] ${className}`}>
      <span data-row className="absolute left-(--edge) flex stacked:contents">
        {juice.halves.map((half, i) => (
          <span key={i} data-half className="mask -my-[0.14em] py-[0.14em] stacked:absolute stacked:left-(--edge)">
            {[...half].map((letter, j) => (
              <span key={j} data-letter className="inline-block">
                {letter}
              </span>
            ))}
          </span>
        ))}
      </span>
    </p>
  );
}
