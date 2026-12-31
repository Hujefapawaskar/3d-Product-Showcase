"use client";

import { useEffect } from "react";
import { measurePage } from "./dress";
import { BESIDE, fits } from "./screen";

const CAP = 0.734; // how tall the capitals of Mona Sans are, in ems
const WIDTHS = [75, 100, 125]; // what its width axis offers, in per cent

/**
 * Sets a line of type across `room` pixels. It is made as narrow or as broad as
 * it takes for its capitals to stand `height` tall, as far as the font goes.
 * Returns how tall they have come out.
 */
export function setAcross(line, { room, height, widthOf = () => line.offsetWidth }) {
  line.style.fontSize = "100px";
  const at = (stretch) => {
    line.style.fontStretch = `${stretch}%`;
    return widthOf() / 100;
  };
  const [narrow, normal, broad] = WIDTHS.map(at), wanted = (room * CAP) / height;
  const share = wanted < normal ? (wanted - narrow) / (normal - narrow) - 1 : (wanted - normal) / (broad - normal);
  const width = at(100 + Math.min(1, Math.max(-1, share)) * 25);
  const size = Math.min(room / width, (height / CAP) * 1.02);
  line.style.fontSize = `${size.toFixed(1)}px`;
  return size * CAP;
}

/** Fits an element's type once its font is there, and again with every change of the window. */
export function useFit(root, fit) {
  useEffect(() => {
    const run = () => root.current && fit(root.current, { u: measurePage(), wide: fits(BESIDE) });
    run();
    document.fonts.ready.then(run);
    window.addEventListener("resize", run);
    return () => window.removeEventListener("resize", run);
  }, [root, fit]);
}
