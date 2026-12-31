import { JUICES } from "@/data/juices";
import { isWide, made, stage, viewHeight } from "@/three/stage";

const COLOURS = ["juice", "top", "deep", "dark", "light", "tint"];

/** The colours of a juice as CSS variables, for one element or for the whole page. */
export const coloursOf = (juice) => Object.fromEntries(COLOURS.map((name) => [`--${name}`, juice[name]]));

const wear = (element, index) => Object.entries(coloursOf(JUICES[index])).forEach(([name, value]) => element.style.setProperty(name, value));

/** The header alone, for as long as the menu below it shows another juice. */
export const dressHeader = (index) => wear(document.querySelector("header"), index);

let later;
/**
 * Dresses the page for a juice. What is marked with `data-follows`, the header and the
 * footer, follows once the can has landed: styling every letter of those as well
 * would hold up the wheel just as it sets off.
 */
export function dressPage(index) {
  const follow = () => document.querySelectorAll("[data-follows]").forEach((element) => wear(element, index));
  wear(document.documentElement, index);
  document.querySelector("meta[name=theme-color]")?.setAttribute("content", JUICES[index].tint);
  clearTimeout(later);
  if (made() < 1) later = setTimeout(follow, (1 - made()) * stage.move.time);
  else follow();
}

/**
 * Measures the screen in the very terms of the camera: what is in view of the
 * scene, and how many pixels one can-length is. The stylesheet hears of the latter as --u.
 */
export function measurePage() {
  const [height, safe] = ["100lvh", "100svh"].map((size) => {
    const probe = document.createElement("div");
    probe.style.cssText = `position:fixed;top:0;height:${size};width:0`;
    document.body.append(probe);
    const { offsetHeight } = probe;
    probe.remove();
    return offsetHeight;
  });
  const aspect = window.innerWidth / height, h = viewHeight(aspect), length = height / h;
  Object.assign(stage, { safe, view: { h, w: h * aspect, wide: isWide(aspect), px: length } });
  document.documentElement.style.setProperty("--u", `${length.toFixed(2)}px`);
  return length;
}
