import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, CustomEase);
CustomEase.create("pour", "0.65,0,0.35,1"); //   heavy, both ways
CustomEase.create("swift", "0.76,0,0.24,1");
CustomEase.create("glide", "0.16,1,0.3,1"); //   quick off the mark, long to settle
CustomEase.create("turn", "0.3,0,0.2,1"); //     sets off at once, and lands softly
CustomEase.create("pop", "M0,0 C0.14,0 0.2,1.16 0.42,1.12 0.62,1.08 0.7,0.98 1,1"); // a cork
gsap.defaults({ ease: "glide", duration: 1.2 });
ScrollTrigger.config({ ignoreMobileResize: true });

// GSAP's `set` writes into the options it is given. Frozen, a slip fails at once: hand it a copy.

/** Letters start squeezed flat, below their line, and spring up out of it. */
export const SQUEEZE = Object.freeze({ yPercent: 112, scaleX: 1.5, scaleY: 0.35, transformOrigin: "50% 100%" });

/** For what is in motion. Without it the browser paints each letter afresh on every frame. */
export const LIFTED = Object.freeze({ willChange: "transform" });

/** Shown, or hidden so that the browser need not even style or lay out what is inside. The class `away` is where the latter starts. */
export const SHOWN = Object.freeze({ visibility: "visible", contentVisibility: "visible" });
export const AWAY = Object.freeze({ visibility: "hidden", contentVisibility: "hidden" });

export const prefersStill = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger, SplitText, useGSAP };
