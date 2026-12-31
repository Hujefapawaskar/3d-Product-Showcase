import Lenis from "lenis";
import { gsap, prefersStill, ScrollTrigger } from "./gsap";
import { stage } from "@/three/stage";

let lenis = null, guard = null;

/**
 * Keeps the page and its scroll animations together when the window changes size.
 *
 * ScrollTrigger ignores every resize in full screen, taking it for a video, so
 * its positions would stay those of the smaller window. And as the film is as
 * many screens long as it is, the same offset would land somewhere else. This
 * remembers which section one is in and how far through it, and returns there.
 */
function keepPlace() {
  let sections = [], width = 0, height = 0, view = 0, y = window.scrollY;
  const note = () => (y = window.scrollY);
  const measure = () => {
    sections = [...document.querySelectorAll("[data-section]")].map((element) => ({ element, top: element.offsetTop, height: element.offsetHeight }));
    width = window.innerWidth;
    view = window.innerHeight;
    height = document.documentElement.scrollHeight;
  };
  const restore = () => {
    // A phone's address bar coming and going resizes the window but not the page
    if (window.innerWidth === width && document.documentElement.scrollHeight === height) return;
    // By now the browser has cut the offset to fit the new page, so the last one noted is what counts
    const here = sections.findLast(({ element, top }) => element.isConnected && y >= top);
    const atEnd = y > 0 && y + view >= height - 2;
    lenis.resize();
    stage.move = null;
    if (here?.height) lenis.scrollTo(atEnd ? "end" : here.element.offsetTop + ((y - here.top) / here.height) * here.element.offsetHeight, { immediate: true, force: true });
    note();
    ScrollTrigger.refresh();
  };
  ScrollTrigger.addEventListener("refresh", measure);
  const events = ["resize", "fullscreenchange", "webkitfullscreenchange"];
  events.forEach((name) => window.addEventListener(name, restore));
  window.addEventListener("scroll", note, { passive: true });
  measure();
  return () => {
    window.removeEventListener("scroll", note);
    ScrollTrigger.removeEventListener("refresh", measure);
    events.forEach((name) => window.removeEventListener(name, restore));
  };
}

/** Lenis smooths the wheel; ScrollTrigger, GSAP and the 3D scene share its clock. */
export function startScroll() {
  const virtualScroll = (push) => lenis.isStopped || push.event.ctrlKey || !guard?.(push);
  lenis = new Lenis({ lerp: prefersStill() ? 1 : 0.08, wheelMultiplier: 0.9, autoRaf: false, virtualScroll });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick, false, true); // before everything else that listens to the clock
  gsap.ticker.lagSmoothing(0);
  const leave = keepPlace();
  if (process.env.NODE_ENV !== "production") window.__lenis = lenis;
  return () => {
    leave();
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

export const holdScroll = (held) => (held ? lenis?.stop() : lenis?.start());

/** Lets one part of a page answer the wheel and the fingers itself. It hears of every push first, and returns true for those it has dealt with. */
export function setGuard(next) {
  guard = next;
  return () => {
    if (guard === next) guard = null;
  };
}

/** Which way the page last went: 1 down, -1 up. */
export const scrollWay = () => lenis?.direction ?? 0;

const both = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Travels to an offset in the page. */
export function scrollTo(to, { instant = false, duration = 1.6, easing = both } = {}) {
  const cut = instant || prefersStill();
  // The menu may be about to let go of the page, and starting Lenis then would end the journey
  if (!cut) holdScroll(false);
  stage.move = null; // whatever the wheel was up to, this takes over
  lenis?.resize();
  lenis?.scrollTo(to, { force: true, immediate: cut, duration, easing });
}

/** Keeps up with something being dragged. */
export function followTo(y) {
  stage.move = null;
  lenis?.scrollTo(y, { force: true, immediate: prefersStill(), lerp: 0.14 });
}

/**
 * The film of the open page: where it begins, how long it is in pixels and in
 * screens, and the marks along it, from 0 to 1. Links, the straw and the wheel
 * find their way by it.
 */
let film = null;
export function setFilm(next) {
  film = next;
  return () => {
    if (film === next) film = null;
  };
}
export const filmMarks = () => film?.marks ?? [];
/** Where in the page a moment of the film lies, or null when the page has none. */
export function momentAt(progress) {
  if (!film) return null;
  const { start, length } = film.range();
  return start + length * progress;
}
/** So many screens into the film, as an offset in the page. */
export const toOffset = (screens) => momentAt(film ? screens / film.screens : 0);
/** Where the page is, and where it will come to rest, in screens from the beginning of the film. */
export function toScreens() {
  if (!film) return { now: Infinity, bound: Infinity };
  const { start, length } = film.range();
  const from = (y) => ((y - start) / length) * film.screens;
  return { now: from(lenis?.animatedScroll ?? window.scrollY), bound: from(lenis?.targetScroll ?? window.scrollY) };
}
/** Where a named place begins: a mark of the film, or a section by its id. */
export function placeOf(hash) {
  if (!hash || hash === "#") return 0;
  const name = hash.slice(1);
  const mark = filmMarks().find(({ id }) => id === name);
  if (mark) return momentAt(mark.at);
  const section = document.getElementById(name);
  return section && section.getBoundingClientRect().top + window.scrollY;
}
export function goToSection(hash, options) {
  const place = placeOf(hash);
  if (place !== null) scrollTo(place, options);
}
