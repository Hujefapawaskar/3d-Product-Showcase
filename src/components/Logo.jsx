"use client";

import { useRef } from "react";
import { BRAND } from "@/data/brand";
import { gsap, prefersStill, useGSAP } from "@/lib/gsap";
import Go from "./Go";

/** The cut-out letters from the can, one path each, and the middle of each for it to turn about. */
export const WORDMARK = [
  "M22.27 238.59Q37.63 137.2 44.84 19.31 100.55 7.45 131.2 14.81C188.54 28.75 175.2 130.03 127.85 154.41Q106.24 165.5 87.21 165.49L81.62 233.5ZM96.86 58.43L91.53 121.45C123.51 122.77 131.26 51.66 96.86 58.43Z",
  "M191.5 10.07L248.39 11.06 226.38 157.97Q222.2 183.95 238.17 184.23 252.14 184.47 257.44 157.51L279.33 11.61 335.22 12.58 311.84 162.47Q299.91 235.41 228.05 234.15 157.19 232.91 169.5 156.98Z",
  "M350.57 10.89L409.67 9.86 392.03 176.89 450.3 173.88 441.74 225.94 325.37 229.97Z",
  "M449.37 229.93Q468.24 128.77 479.58 10.77 535.46 0.81 565.73 9.27C622.34 25.26 605.47 126.38 557.47 149.18Q535.55 159.55 516.61 158.88L508.65 226.9ZM529.99 51.82L522.47 114.85C554.26 117.29 564.49 46.23 529.99 51.82Z",
  "M552.4 224.7L640.16 10.82 713.96 12.69 708.32 232.91 651.71 229.93 655.54 192.88 625.75 191.31 612.98 227.89ZM638.31 149.68L660.16 150.83 669.25 67.73Z",
];

/**
 * The name in the middle of the header. The opening screen draws it there, so
 * by the time the page arrives it is simply already in place. Pointed at, its
 * letters are shaken like a can.
 */
export default function Logo({ className = "" }) {
  const root = useRef(null);
  const { contextSafe } = useGSAP({ scope: root });
  const shake = contextSafe(() => {
    if (prefersStill()) return;
    gsap
      .timeline({ overwrite: true })
      .to("[data-glyph]", { y: -26, rotate: (i) => (i % 2 ? 7 : -7), scaleY: 1.1, duration: 0.22, ease: "power2.out", stagger: 0.035 })
      .to("[data-glyph]", { y: 0, rotate: 0, scaleY: 1, duration: 0.7, ease: "elastic.out(1.1,0.42)", stagger: 0.035 }, 0.2);
  });
  return (
    <div ref={root} className={className}>
      <Go href="/" aria-label={`${BRAND.name}, home`} onPointerEnter={shake} className="block h-full">
        <svg viewBox="0 0 736 246" aria-hidden="true" className="h-full w-auto overflow-visible fill-current">
          {WORDMARK.map((d) => (
            <path key={d} data-glyph d={d} fillRule="evenodd" className="[transform-box:fill-box] [transform-origin:50%_100%]" />
          ))}
        </svg>
      </Go>
    </div>
  );
}
