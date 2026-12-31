/** The layout's own media queries, for scripts. Each is the variant of the same name in globals.css. */
export const BESIDE = "(min-aspect-ratio: 11/10)";
export const MOUSE = "(hover: hover) and (pointer: fine)";

export const fits = (query) => window.matchMedia(query).matches;

/** Calls back now, and again whenever a media query changes its mind. */
export function watchMedia(query, callback) {
  const media = window.matchMedia(query);
  const tell = () => callback(media.matches);
  tell();
  media.addEventListener("change", tell);
  return () => media.removeEventListener("change", tell);
}
