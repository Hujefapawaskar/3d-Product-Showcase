"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { measurePage } from "@/lib/dress";
import { fits } from "@/lib/screen";
import { setFilm } from "@/lib/scroll";
import { put } from "@/lib/store";
import { stage } from "@/three/stage";

/** Where each chapter begins, in screens of scrolling, and how long they are together. */
export function schedule(chapters) {
  let at = 0;
  const list = chapters.map((chapter) => {
    const entry = { ...chapter, at };
    at += chapter.length;
    return entry;
  });
  return { list, length: at };
}

/**
 * The rough shape of the screen, or null until it is known. A phone's bars
 * coming and going leave it as it is.
 */
function useShape() {
  const [shape, setShape] = useState(null);
  // Before anything else that waits for the page to be there, such as the scroll on its way to a mark
  useLayoutEffect(() => {
    let timer;
    const read = () => {
      measurePage();
      const { w, h, wide } = stage.view;
      setShape(`${wide ? "wide" : "tall"} ${Math.round((w / h) * 16)}`);
    };
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(read, 160);
    };
    read();
    window.addEventListener("resize", later);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", later);
    };
  }, []);
  return shape;
}

/**
 * A page that stays put while the scroll plays it like a film. It has two
 * layers, one behind the 3D scene for the big type and one before it for
 * everything else, and one timeline that moves the words and the scene alike.
 * One second of that timeline is one screen of scrolling.
 *
 * A chapter is { id, name, length, best, Behind, Front, play }: `best` is the
 * moment of it that links lead to, `marks` are more such moments, and `play`
 * puts its moves on the timeline. Whatever is in `about` is handed to all of
 * these. The timeline is made anew when the screen changes its shape.
 */
export default function Film({ chapters, about, begin }) {
  const root = useRef(null);
  const shape = useShape();
  const [{ list, length }] = useState(() => schedule(chapters));

  useGSAP(
    () => {
      if (!shape) return;
      const { wide } = stage.view;
      const find = gsap.utils.selector(root);
      begin(wide);
      const film = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      for (const { play, at } of list) play({ film, at, find, wide, ...about });
      film.set({}, {}, length);

      const track = root.current.querySelector("[data-track]");
      // A finger moves the page without Lenis in between, so the film takes the edge off
      const trigger = ScrollTrigger.create({ animation: film, trigger: track, start: "top top", end: "bottom bottom", scrub: fits("(pointer: coarse)") ? 0.35 : true });
      const leave = setFilm({
        range: () => ({ start: trigger.start, length: trigger.end - trigger.start }),
        screens: length,
        marks: list.flatMap(({ id, name, at, best, marks = [] }) => [{ id, name, best }, ...marks].map((mark) => ({ ...mark, at: (at + mark.best) / length }))),
      });
      put("chapters", list.map(({ id, name, at, length }) => ({ id, name, at, length })));
      return () => {
        leave();
        put("chapters", []);
      };
    },
    { scope: root, dependencies: [shape], revertOnUpdate: true },
  );

  // Once the next section has slid over all of it there is nothing left to draw
  const layers = (part) => list.map(({ id, [part]: Part }) => Part && <Part key={id} {...about} />);
  return (
    <div ref={root}>
      <div className="layer z-0 overflow-hidden">{layers("Behind")}</div>
      <div className="layer z-20">{layers("Front")}</div>
      <section data-track data-section style={{ height: `${(length + 1) * 100}svh` }} />
    </div>
  );
}
