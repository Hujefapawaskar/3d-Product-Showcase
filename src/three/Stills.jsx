"use client";

import { useEffect, useRef } from "react";
import { COUNT, JUICES } from "@/data/juices";
import { gsap } from "@/lib/gsap";
import { put } from "@/lib/store";
import { HUB, onTop, pins, pose, rowPlace, stage, STEP } from "./stage";

const AWAY = { x: 9, y: 9, size: 1, roll: 0 };

/** Where the can of a juice stands, in the terms of the scene. */
function placeOf(index) {
  const { place, star, view } = stage;
  const { turn, wheel, rolled, row, next } = pose;
  if (row > 0.001) {
    const { x, y, size } = rowPlace(index);
    return { x, y: y - (1 - row) * 3, size, roll: 0 };
  }
  if (place === "home" && wheel > 0.5) {
    const hub = view.wide ? HUB.wide : HUB.tall;
    const steps = ((((index - turn - rolled) % COUNT) + COUNT * 1.5) % COUNT) - COUNT / 2; // the shorter way round
    const angle = steps * STEP;
    const aside = Math.sign(steps) * Math.max(0, Math.abs(steps) - 1) * 2; // out of the corners, where the words are
    if (Math.abs(steps) < 2) return { x: Math.sin(angle) * hub + aside, y: 0.35 - hub + Math.cos(angle) * hub, size: 1, roll: -angle };
  } else if (index === star && pose.shown > 0.5) return { x: pose.x, y: pose.y + pose.lift, size: pose.size, roll: pose.roll };
  else if (place === "juice" && index === (star + 1) % COUNT && next > 0) return { x: 0, y: -view.h / 2 - 1.1 + 1.75 * next, size: 1.45, roll: 0 };
  return AWAY;
}

/**
 * Pictures of the cans, for browsers that cannot draw the scene. They stand
 * where the scene would have them, and everything pinned to it stays with them.
 */
export default function Stills() {
  const root = useRef(null);
  useEffect(() => {
    const cans = [...root.current.children];
    const tick = () => {
      if (stage.covered) return;
      const { w, h, px } = stage.view;
      cans.forEach((can, index) => {
        const { x, y, size, roll } = placeOf(index);
        can.style.height = `${1.45 * px}px`;
        can.style.transform = `translate(-50%, -50%) translate(${x * px}px, ${-y * px}px) rotate(${-roll}rad) scale(${size})`;
      });
      for (const { point, place } of pins.values()) {
        const { x, y } = point();
        place((w / 2 + x) * px, (h / 2 - y) * px);
      }
      if (stage.place === "home") put("flavour", onTop());
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);
  return (
    <div ref={root} className="absolute inset-0 overflow-hidden">
      {JUICES.map(({ id }) => (
        <img key={id} src={`/stills/${id}.webp`} alt="" className="absolute top-1/2 left-1/2 max-w-none" />
      ))}
    </div>
  );
}
