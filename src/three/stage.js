import { COUNT } from "@/data/juices";

/**
 * The mutable heart of the scene. Timelines, scroll and gestures write into
 * `pose`; the render loop reads it once a frame. Nothing here re-renders React.
 * Lengths are in cans, of which one stands 1.45 tall; angles are in radians.
 */
export const REST = Object.freeze({
  // The star: the one can shown in full detail
  x: 0, y: 0.35, z: 0, size: 1, yaw: 0, pitch: 0, roll: 0,
  apart: 0, //    0 whole, 1 taken to pieces
  dew: 0.8, //    drops on its skin
  frost: 0, //    ice on its skin
  shown: 1,
  lift: 0, //     added to its height and its turn by whoever brings it in, so that
  whirl: 0, //    no entrance ever gets in the way of the film
  // The wheel of cans over the giant slice
  turn: 0, //     which can is on top, counted from the first
  open: 1, //     0 all of them out of sight, 1 in their places
  wheel: 1, //    0 sunk below the screen, 1 in place
  risen: 1, //    the same again, for the opening to bring it up
  rolled: 0, //   an extra turn on top of the others, for the wheel to roll in with
  slice: 0, //    and one for the slice alone
  // Juice
  swirl: 0, //    how far the ribbon has wound itself up the can
  unwind: 0, //   and how far its tail has followed
  crown: 0, //    the splash around the foot: 0 to 1 it rises, 1 to 2 it falls
  fizz: 0, //     bubbles in the air
  flood: 0, //    one juice swelling until it fills the screen
  pool: 0, //     all six of them afloat
  // What flies about
  burst: 0, //    fruit: 0 hidden behind the can, 1 spread around it
  gone: 0, //     and 1 dropped out of the picture
  across: 1, //   how far that is to the sides, and how far up and down,
  along: 1, //    in shares of the screen
  bulk: 1, //     its size
  ice: 0, //      cubes: 0 above the screen, 1 landed
  melt: 0,
  row: 0, //      the six side by side: 0 below the screen, 1 standing
  pour: 0, //     juice running out of the tipped can: 0 to 1 it falls
  poured: 0, //   and 0 to 1 it runs dry
  level: 0, //    how high it stands on the screen by then
  next: 0, //     the can of the next juice, coming up from below
  words: 0, //    the ring of words
  zoom: 1,
});

export const pose = { ...REST };

export const stage = {
  star: 0, //              the juice of the star, an index into JUICES
  place: "home",
  view: { w: 5, h: 2.8, wide: true, px: 290 }, // what the camera sees at the star's depth, and pixels per can
  safe: 0, //              pixels from the top that no bar of a phone's browser ever covers
  lean: { x: 0, y: 0 }, // the pointer, -1 to 1, smoothed
  pointer: { x: 9, y: 9, vx: 0, vy: 0, live: false }, // the pointer in the scene
  spin: { yaw: 0, held: false, speed: 0 }, // the hand on the star
  hop: [0, 0, 0, 0, 0, 0], // each can of the row, jumping as it is picked
  hover: -1, //            the can of the row under the pointer
  flavour: 0, //           on top of the wheel
  stood: 0, //             the place at which the wheel last stood
  move: null, //           its last move to one of its places: { to, last, way, since, time }, see film/turns.js
  prepare: async () => {}, // fetches and warms up what a juice needs, by its index
  covered: false, //       something opaque hides the canvas, so skip rendering
  warmed: false, //        everything there is has been drawn once
};

/** Puts the scene where a page wants it to begin. */
export const setPose = (values) => Object.assign(pose, REST, values);

const covers = new Set();
/** Anything opaque that hides the whole canvas says so here, and rendering rests. */
export function cover(name, on) {
  if (on) covers.add(name);
  else covers.delete(name);
  stage.covered = covers.size > 0;
}

/** Page elements pinned to points of the scene. They register; World projects. */
export const pins = new Map(); // name -> { point: () => ({ x, y, z }), place(x, y) }

/** How much of the last move of the wheel has been made, from 0 to 1. */
export const made = () => (stage.move ? Math.min(1, (performance.now() - stage.move.since) / stage.move.time) : 1);

/**
 * The can on its way to the top: the one across the gap from where the wheel last
 * stood, whichever way it is turned. Of those that are only passed on the way to
 * another there is none.
 */
export function comingUp() {
  const now = pose.turn + pose.rolled, near = Math.round(now), low = Math.floor(now), high = Math.ceil(now);
  stage.stood = Math.abs(now - near) < 0.004 ? near : Math.min(high, Math.max(low, stage.stood));
  const next = low + high - stage.stood;
  return made() === 1 || next === stage.move.to || next === stage.move.last ? next : null;
}

/** The juice on top, or the one that is being turned to: the page dresses for it before the can sets off, not while it spins. */
export function onTop() {
  const place = made() < 1 ? stage.move.to : Math.round(pose.turn);
  return ((place % COUNT) + COUNT) % COUNT;
}

/** Distance between two cans on the wheel, and how far its hub is from them. */
export const STEP = (34 * Math.PI) / 180;
export const HUB = { wide: 2.3, tall: 1.95 };
export const SLICE = { wide: 1.44, tall: 1.12 };

/** Whether there is room beside the can. The stylesheet draws the line at the same shape (`beside`). */
export const isWide = (aspect) => aspect >= 1.1;

/** How much of the scene is in view, from top to bottom, in cans. */
export function viewHeight(aspect) {
  if (isWide(aspect)) return 2.8;
  return 3 + Math.min(1, (1.1 - aspect) / 0.6) * 0.75;
}

/**
 * Where each of the six stands in the row: one line on wide screens, two on
 * tall ones. They fill the room between the heading and the box at the foot of
 * the screen, whatever that leaves (all of it is laid out in film/Six.jsx).
 */
export function rowPlace(index) {
  const { wide, w, h, px } = stage.view, across = w * px, low = stage.safe < 512;
  // In pixels: down to where the cans begin, up to where the box does, and what stands under each can
  const above = wide ? stage.safe * 0.125 + Math.min(112, across * 0.062, stage.safe * 0.115) + 4 : 118 + Math.min(54, across * 0.077);
  const [beneath, foot] = wide ? (low ? [70, 66] : [100, 92]) : [84, 74];
  const rows = wide ? 1 : 2, inRow = COUNT / rows, row = Math.floor(index / inRow);
  const deep = (stage.safe - above - beneath) / rows;
  const size = Math.min((deep - foot) / px / 1.45, wide ? 0.88 : 0.76, w * (wide ? 1 / 6 : 0.4));
  return {
    x: ((index % inRow) - (inRow - 1) / 2) * (wide ? Math.min(0.78, w / 7) : w * 0.31),
    y: h / 2 - (above + row * deep + (deep - foot) / 2) / px,
    size,
  };
}

if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") window.__pulpa = { stage, pose };
