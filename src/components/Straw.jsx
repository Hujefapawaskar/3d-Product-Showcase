"use client";

import { useEffect, useRef, useState } from "react";
import { JUICES } from "@/data/juices";
import { gsap, prefersStill, useGSAP } from "@/lib/gsap";
import { cue } from "@/lib/opening";
import { filmMarks, followTo, momentAt, scrollTo } from "@/lib/scroll";
import { usePick, useStore } from "@/lib/store";
import Emblem from "./Emblem";

const WHEEL = 13; // radius of the slice that rolls down the straw, in pixels

/** What stands where along the page: the chapters of the film, then each named section. */
function readPlaces(limit) {
  const film = filmMarks().filter(({ name }) => name).map(({ name, at }) => ({ name, y: momentAt(at) }));
  const sections = [...document.querySelectorAll("[data-place]")].map((element) => ({ name: element.dataset.place, y: element.getBoundingClientRect().top + window.scrollY }));
  return [...film, ...sections].map(({ name, y }) => ({ name, at: Math.min(1, Math.max(0, y / limit)) }));
}

/**
 * The scrollbar: a straw the juice runs down as the page goes by, with a slice
 * rolling along on it. Click to travel, drag to scrub. It sits beside the
 * native scroll, so the wheel, the keyboard and screen readers never notice it.
 */
export default function Straw() {
  const root = useRef(null);
  const api = useRef(null);
  const [places, setPlaces] = useState([]);
  const [label, setLabel] = useState("");
  const [held, setHeld] = useState(false);
  const { entered, menu, flavour } = usePick("entered", "menu", "flavour");
  const tone = useStore((s) => s.band ?? s.tone);

  useEffect(() => {
    const element = root.current;
    const [track, fill, wheel, slice, tag] = ["track", "fill", "wheel", "slice", "tag"].map((name) => element.querySelector(`[data-${name}]`));
    let limit = 0, length = 0, top = 0, list = [], grip = null;

    const nameAt = (at) => list.findLast((place) => at >= place.at - 0.002)?.name ?? `${Math.round(at * 100)}%`;
    const draw = (at) => {
      const y = at * length;
      fill.style.transform = `scaleY(${at})`;
      wheel.style.transform = `translate3d(0, ${y}px, 0)`;
      slice.style.transform = `rotate(${y / WHEEL}rad)`; // it rolls without slipping
    };
    const point = (y, at) => {
      tag.style.transform = `translate3d(0, ${y}px, 0)`;
      setLabel(nameAt(at));
    };
    const measure = () => {
      limit = document.documentElement.scrollHeight - window.innerHeight;
      ({ height: length, top } = track.getBoundingClientRect());
      const idle = limit < 8;
      element.style.visibility = idle ? "hidden" : "";
      if (idle) return;
      list = readPlaces(limit);
      setPlaces((before) => (JSON.stringify(before) === JSON.stringify(list) ? before : list));
      draw(Math.min(1, window.scrollY / limit));
    };
    const onScroll = () => {
      if (limit < 8 || grip?.dragging) return;
      const at = gsap.utils.clamp(0, 1, window.scrollY / limit);
      draw(at);
      if (grip) point(at * length, at);
    };
    const share = (event) => gsap.utils.clamp(0, 1, (event.clientY - top) / length);

    api.current = {
      onPointerDown(event) {
        if (event.button) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        const at = share(event), now = window.scrollY / limit;
        const grabbed = Math.abs(at - now) * length < 18;
        grip = { from: event.clientY, off: grabbed ? at - now : 0, dragging: false };
        setHeld(true);
        if (grabbed) return;
        // A click close to a named mark goes to exactly there
        const near = list.find((mark) => Math.abs(mark.at - at) * length < 9);
        const target = (near?.at ?? at) * limit;
        scrollTo(target, { duration: Math.min(4, 1.2 + (Math.abs(target - window.scrollY) / window.innerHeight) * 0.25) });
      },
      onPointerMove(event) {
        const at = share(event);
        if (grip && Math.abs(event.clientY - grip.from) > 3) grip.dragging = true;
        if (!grip?.dragging) return void (grip || point(at * length, at));
        const to = gsap.utils.clamp(0, 1, at - grip.off);
        draw(to);
        point(to * length, to);
        followTo(to * limit);
      },
      onPointerUp() {
        grip = null;
        setHeld(false);
      },
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(track);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useGSAP(
    () => {
      if (!entered || prefersStill()) return;
      gsap.from("[data-track]", { yPercent: -112, duration: 1.3, ease: "glide", delay: cue("straw"), clearProps: "transform" });
    },
    { scope: root, dependencies: [entered] },
  );
  const relay = (name) => (event) => api.current?.[name](event);

  return (
    <div
      ref={root}
      aria-hidden="true"
      data-tone={tone}
      data-hinted
      onPointerDown={relay("onPointerDown")}
      onPointerMove={relay("onPointerMove")}
      onPointerUp={relay("onPointerUp")}
      onPointerCancel={relay("onPointerUp")}
      className={`group fixed inset-y-0 right-0 z-40 hidden w-9 touch-none transition-opacity duration-500 select-none mouse:block ${entered && !menu ? "" : "pointer-events-none opacity-0"}`}
    >
      <div data-track className="absolute inset-y-5 right-3.5 w-2.5">
        <span className="absolute inset-0 rounded-full border-2 border-ink/35 bg-white/40" />
        <span className="absolute inset-[3px] overflow-hidden rounded-full">
          <span data-fill className="dress absolute inset-0 origin-top bg-juice" style={{ transform: "scaleY(0)" }} />
        </span>
        {places.map(({ name, at }) => (
          <span key={name + at} className="absolute right-full mr-1 h-0.5 w-1.5 rounded-full bg-ink/45" style={{ top: `${at * 100}%` }} />
        ))}
        <span data-wheel className="absolute top-0 left-1/2 will-change-transform">
          <span className="block transition-[scale] duration-400 ease-pop group-hover:scale-125">
            <span data-slice className="absolute rounded-full bg-cream shadow-[0_2px_8px_rgb(0_0_0/0.25)] will-change-transform" style={{ width: WHEEL * 2, height: WHEEL * 2, left: -WHEEL, top: -WHEEL }}>
              <Emblem id={JUICES[flavour].id} className="size-full p-0.5" />
            </span>
          </span>
        </span>
        <span data-tag className="absolute top-0 right-full">
          <span className={`absolute right-3.5 -translate-y-1/2 rounded-full bg-dark px-4 py-2 text-[0.78rem] font-extrabold whitespace-nowrap text-cream transition-[opacity,translate] duration-300 ease-glide ${held ? "" : "translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"}`}>{label}</span>
        </span>
      </div>
    </div>
  );
}
