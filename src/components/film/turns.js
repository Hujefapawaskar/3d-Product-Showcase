import { useEffect } from "react";
import { COUNT } from "@/data/juices";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { createPushes, createSwipes } from "@/lib/push";
import { scrollTo, scrollWay, setGuard, toOffset, toScreens } from "@/lib/scroll";
import { getStore } from "@/lib/store";
import { comingUp, made, stage } from "@/three/stage";

/**
 * How the wheel turns. The scroll moves it, but never leaves it between two cans:
 * one push of the page, with a mouse, a trackpad, a finger or a key, brings
 * exactly one can to the top, in a single move.
 */
const PACE = 0.5; //    screens of scrolling from one can to the next
export const LENGTH = COUNT * PACE;
export const restAt = (turn) => turn * PACE;

const TIME = 1.15; //   seconds for one turn,
const MORE = 0.12; //   and for each further can that is passed on the way
const SAME = 0.4; //    so far into it, whatever comes in is still the same push
const READY = 0.72; //  by then the can has all but landed, and the next may come

const landing = gsap.parseEase("turn");
const within = (turn) => Math.min(COUNT, Math.max(0, turn));
/** Where the wheel stands, and where it will once the page has come to rest. */
const standing = () => {
  const { now, bound } = toScreens();
  return { now: now / PACE, bound: bound / PACE };
};

let queued = null, starting = 0;

/**
 * Turns the wheel to one of its places, from wherever it is. The page dresses for
 * the new juice first, which takes the browser a long frame, and the can sets off
 * right after that one: then nothing holds it up on its way.
 */
export function turnTo(turn, time) {
  const { now } = standing(), to = within(turn), last = comingUp();
  const seconds = time ?? TIME + Math.max(0, Math.abs(to - now) - 1) * MORE;
  const note = () => (stage.move = { to, last, way: Math.sign(to - now), since: performance.now(), time: seconds * 1000 });
  const go = () => {
    scrollTo(toOffset(restAt(to)), { duration: seconds, easing: landing });
    note();
  };
  queued?.kill();
  cancelAnimationFrame(starting);
  note();
  starting = requestAnimationFrame(() => (starting = requestAnimationFrame(go)));
}

/** The first juice comes round again at the end of the wheel: the nearer of the two will do. */
export const turnToJuice = (index) => turnTo(index === 0 && standing().now > COUNT / 2 ? COUNT : index);

/** On to the next can, or back to the one before. Returns whether the wheel had any use for it: past its ends the page just scrolls. */
export function step(way) {
  const share = made(), { now } = standing();
  const slack = share < 1 ? 0 : 0.05; // at rest it stands on a whole pixel, so not quite on the spot
  const from = share < 1 && way === stage.move.way ? stage.move.to : way > 0 ? Math.floor(now + slack) : Math.ceil(now - slack);
  const to = from + way;
  if (to < 0 || to > COUNT) return share < 1;
  if (share > READY || way !== stage.move?.way) turnTo(to);
  else if (share > SAME) {
    queued?.kill();
    queued = gsap.delayedCall(((READY - share) * stage.move.time) / 1000, () => getStore().menu || turnTo(to));
  }
  return true;
}

/** Whatever else has left it between two cans: the drawn scrollbar, or a page thrown up from further down. */
function settle() {
  const { now } = standing();
  if (now >= COUNT || made() < 1 || Math.abs(now - Math.round(now)) < 0.004 || getStore().menu) return;
  turnTo(Math.round(now + scrollWay() * 0.3), 0.8);
}

const read = createPushes(), swipe = createSwipes();

/** Every push of the page comes by here first (lib/scroll.js). Returns whether the wheel has dealt with it. */
function hear({ deltaX, deltaY, event }) {
  const { bound } = standing();
  const further = made() === 1 && bound > COUNT + 0.01; // in the rest of the film, where the page scrolls as ever
  if (event.type.startsWith("touch")) {
    const place = Math.round(bound);
    return swipe(event, (way, sideways) => !further && (sideways || made() < 1 || within(place + way) !== place), step);
  }
  if (Math.abs(deltaX) > Math.abs(deltaY)) return false; // sideways is the browser's own back and forward
  if (further && toOffset(restAt(bound)) + deltaY > toOffset(LENGTH)) return false;
  event.preventDefault();
  const way = read(deltaY, event.timeStamp, made());
  if (further) turnTo(COUNT); // back up into the wheel, but no further than its last can
  else if (way) return step(way);
  return true;
}

const KEYS = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, " ": 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 };
function onKey(event) {
  const { key, target, shiftKey, altKey, ctrlKey, metaKey } = event;
  const busy = target.closest?.(key === " " ? "input, a, button, [role=dialog]" : "input, [role=dialog]");
  if (!KEYS[key] || busy || altKey || ctrlKey || metaKey || getStore().menu || !getStore().opened) return;
  if (made() === 1 && standing().bound > COUNT + 0.01) return;
  if (step(key === " " && shiftKey ? -1 : KEYS[key])) event.preventDefault();
}

/** Puts the wheel in charge of the scroll for as long as its page is open. */
export function useTurns() {
  useEffect(() => {
    const leave = setGuard(hear);
    ScrollTrigger.addEventListener("scrollEnd", settle);
    window.addEventListener("keydown", onKey);
    return () => {
      leave();
      queued?.kill();
      cancelAnimationFrame(starting);
      ScrollTrigger.removeEventListener("scrollEnd", settle);
      window.removeEventListener("keydown", onKey);
    };
  }, []);
}
