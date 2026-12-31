/**
 * The first view as one score, in seconds on the clock of the opening in
 * Loader.jsx. The drawn can turns into the real one (0 to 0.6) with a splash
 * around its feet, the slice rolls up and the others swing in beside it (0.15
 * to 1.9), and everything else comes in on these cues.
 */
const CUES = { name: 0.5, side: 0.95, buttons: 1.1, chapters: 1.15, menu: 1.25, words: 1.35, straw: 1.5, cue: 2.3 };

let startedAt = -Infinity;
export const startOpening = () => (startedAt = performance.now());

export const isOpening = () => performance.now() - startedAt < 400;

/** When to come in: on cue during the opening, or after `otherwise` seconds on any later visit to the page. */
export const cue = (name, otherwise = 0) => (isOpening() ? CUES[name] : otherwise);
