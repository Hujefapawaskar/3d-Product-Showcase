"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersStill } from "@/lib/gsap";
import { MOUSE } from "@/lib/screen";
import { useStore } from "@/lib/store";

const PRESS = "a, button, input, label, [data-press]";

/**
 * The pointer is a pip: a real cursor image, so it never lags behind the hand
 * (see globals.css). What follows it is a drop of the juice of the moment. It
 * stretches as it runs, opens into a ring around whatever can be pressed, and
 * over a can it becomes a label that says what a click will do. Where a button
 * fills with juice by itself, as those of the header do, it melts into that.
 */
export default function Cursor() {
  const root = useRef(null);
  const hint = useStore((s) => s.hint);
  const words = useRef("");
  if (hint) words.current = hint;

  useEffect(() => {
    if (!window.matchMedia(MOUSE).matches) return;
    const element = root.current;
    const drop = element.querySelector("[data-drop]"), tag = element.querySelector("[data-tag]");
    const still = prefersStill();
    const pointer = { x: 0, y: 0 }, now = { x: 0, y: 0, size: 1, stretch: 0, turn: 0 }, label = { x: 0, y: 0 };
    let seen = false, open = false, pressed = false;

    const onMove = (event) => {
      if (event.pointerType === "touch") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (seen) return;
      seen = true;
      Object.assign(now, pointer);
      Object.assign(label, pointer);
      element.style.opacity = 1;
    };
    const onOver = ({ target, pointerType }) => {
      if (pointerType === "touch") return;
      const found = target.closest?.(PRESS);
      open = Boolean(found && !found.disabled && !found.closest("[data-hinted]"));
      element.toggleAttribute("data-open", open);
      element.toggleAttribute("data-melted", Boolean(target.closest?.("[data-lean]")));
    };
    const onLeave = () => {
      seen = false;
      element.style.opacity = 0;
    };
    const onPress = (event) => (pressed = event.type === "pointerdown");

    const tick = (time, delta) => {
      if (!seen) return;
      const ease = (rate) => (still ? 1 : 1 - Math.exp((-Math.min(delta, 60) / 1000) * rate));
      const dx = pointer.x - now.x, dy = pointer.y - now.y, away = Math.hypot(dx, dy);
      now.x += dx * ease(13);
      now.y += dy * ease(13);
      now.size += ((open ? 1.75 : 1) * (pressed ? 0.75 : 1) - now.size) * ease(12);
      now.stretch += (Math.min(away / 90, 0.75) - now.stretch) * ease(16);
      if (away > 1) now.turn = Math.atan2(dy, dx);
      label.x += (pointer.x - label.x) * ease(9);
      label.y += (pointer.y - label.y) * ease(9);
      drop.style.transform = `translate3d(${now.x}px, ${now.y}px, 0) rotate(${now.turn}rad) scale(${now.size * (1 + now.stretch)}, ${now.size * (1 - now.stretch * 0.55)})`;
      tag.style.transform = `translate3d(${label.x}px, ${label.y}px, 0)`;
    };

    const events = [[window, "pointermove", onMove], [document, "pointerover", onOver], [window, "pointerdown", onPress], [window, "pointerup", onPress], [document.documentElement, "pointerleave", onLeave]];
    for (const [on, type, listener] of events) on.addEventListener(type, listener, { passive: true });
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      for (const [on, type, listener] of events) on.removeEventListener(type, listener);
    };
  }, []);

  return (
    <div ref={root} aria-hidden="true" className="group/cursor pointer-events-none fixed inset-0 z-80 hidden overflow-hidden opacity-0 transition-opacity duration-300 mouse:block">
      <span data-drop className="absolute top-0 left-0 will-change-transform">
        <span className={`absolute -top-3.5 -left-3.5 size-7 rounded-full border-2 border-dark bg-juice/85 transition-[background-color,border-color,scale,opacity] duration-300 group-data-open/cursor:bg-juice/20 group-data-melted/cursor:scale-0 ${hint ? "scale-0 opacity-0" : ""}`} />
      </span>
      <span data-tag className="absolute top-0 left-0 will-change-transform">
        <span className={`absolute top-4 left-4 flex origin-top-left items-center gap-2.5 rounded-full bg-dark px-5 py-3 text-[0.82rem] font-extrabold whitespace-nowrap text-cream transition-[background-color,scale,opacity] duration-400 ease-pop ${hint ? "" : "scale-0 opacity-0"}`}>
          <span className="dress size-2 rounded-full bg-top" />
          {words.current}
        </span>
      </span>
    </div>
  );
}
