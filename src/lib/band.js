import { useEffect } from "react";
import { ScrollTrigger } from "./gsap";
import { put } from "./store";
import { cover } from "@/three/stage";

/** Tells the header which ink to use while something opaque passes beneath it, and lets the scene rest once it is hidden. */
export function useBand(root, tone) {
  useEffect(() => {
    const trigger = root.current;
    const ink = ScrollTrigger.create({ trigger, start: "top 40px", end: "bottom 40px", onToggle: ({ isActive }) => put("band", isActive ? tone : null) });
    const rest = ScrollTrigger.create({ trigger, start: "top top", end: "bottom top-=1", onToggle: ({ isActive }) => cover("band", isActive) });
    return () => {
      ink.kill();
      rest.kill();
      put("band", null);
      cover("band", false);
    };
  }, [root, tone]);
}
