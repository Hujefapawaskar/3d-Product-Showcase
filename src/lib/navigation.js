"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { JUICES } from "@/data/juices";
import { prefersStill } from "./gsap";
import { drainPage, fillPage, shutPage } from "./pour";
import { goToSection, placeOf, scrollTo } from "./scroll";
import { getStore } from "./store";
import { stage } from "@/three/stage";

/**
 * What the next page should do once it has mounted, read once by the shell. `from`
 * is the page on screen, and `popped` means that the browser will put the scroll back.
 */
export const arrival = { hash: "", moving: false, popped: false, from: null };

/** The juice a page is about, if it is about one. */
export const juiceOf = (path) => JUICES.find(({ id }) => path === `/juice/${id}`) ?? null;
const worn = () => JUICES[getStore().flavour];

/** As many screens away, a section is still scrolled to. */
const NEAR = 4;

/** A link within the page. Where the whole film would have to race past, the screen is filled instead. */
async function moveTo(hash) {
  const place = placeOf(hash) ?? window.scrollY;
  if (Math.abs(place - window.scrollY) < NEAR * window.innerHeight || prefersStill()) return scrollTo(place);
  arrival.moving = true;
  await fillPage(worn());
  if (arrival.popped) return; // the visitor has gone back in the meantime
  goToSection(hash, { instant: true });
  await drainPage();
  if (!arrival.popped) arrival.moving = false;
}

/** Whether a click asks for a new tab or window, which is for the browser to open. */
export const opensElsewhere = ({ metaKey, ctrlKey, shiftKey, altKey }) => metaKey || ctrlKey || shiftKey || altKey;

/** Leaves for another page behind a screenful of its juice. */
export function useNavigate() {
  const router = useRouter();
  return useCallback(
    async (href) => {
      const url = new URL(href, window.location.href);
      getStore().set({ menu: false, hint: null });
      if (arrival.moving) return;
      if (url.pathname === window.location.pathname) return moveTo(url.hash);
      arrival.moving = true;
      arrival.hash = url.hash;
      router.prefetch(href);
      const juice = juiceOf(url.pathname);
      if (juice) stage.prepare(JUICES.indexOf(juice)); // its can and its fruit are fetched while the screen fills
      await fillPage(juice ?? worn());
      router.push(href, { scroll: false });
    },
    [router],
  );
}

/** The browser's own back and forward swap the page at once, so the screen is simply full, and drains once the page has settled. */
export function watchHistory() {
  const onPop = () => {
    const path = window.location.pathname;
    if (path === arrival.from) return;
    Object.assign(arrival, { hash: "", moving: true, popped: true });
    shutPage(juiceOf(path) ?? worn());
  };
  window.addEventListener("popstate", onPop);
  return () => window.removeEventListener("popstate", onPop);
}
