"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { memo, useEffect } from "react";
import { dressPage, measurePage } from "@/lib/dress";
import { ScrollTrigger } from "@/lib/gsap";
import { arrival, watchHistory } from "@/lib/navigation";
import { drainPage } from "@/lib/pour";
import { goToSection, holdScroll, scrollTo, startScroll } from "@/lib/scroll";
import { put, usePick, useStore } from "@/lib/store";
import { stage } from "@/three/stage";
import Backdrop from "./Backdrop";
import Cursor from "./Cursor";
import Header from "./Header";
import Loader from "./Loader";
import Menu from "./Menu";
import Pour from "./Pour";
import Straw from "./Straw";

if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") window.__store = useStore;

const Experience = memo(dynamic(() => import("@/three/Experience"), { ssr: false }));
const nextFrame = () => new Promise(requestAnimationFrame);

// Made once, so that a change in the shell does not render them again
const around = (
  <>
    <Header />
    <Menu />
    <Straw />
    <Loader />
    <Pour />
    <Cursor />
  </>
);

/** Everything that outlives a page: the 3D scene, the scroll, the header and the juice between two pages. */
export default function Shell({ children }) {
  const pathname = usePathname();
  const { entered, opened, menu, flavour, set } = usePick("entered", "opened", "menu", "flavour", "set");

  useEffect(() => {
    measurePage();
    window.addEventListener("resize", measurePage);
    return () => window.removeEventListener("resize", measurePage);
  }, []);
  useEffect(() => startScroll(), []);
  useEffect(() => holdScroll(menu || !opened), [menu, opened]);
  // A reload begins at the top like any first visit. From then on the browser remembers where one was
  useEffect(() => void (window.history.scrollRestoration = opened ? "auto" : "manual"), [opened]);
  useEffect(() => dressPage(flavour), [flavour, pathname]); // a new page brings a new footer

  // The scroll cue has done its work once anyone has scrolled
  useEffect(() => {
    if (!opened) return;
    const begin = () => window.scrollY > 24 && set({ begun: true });
    window.addEventListener("scroll", begin, { passive: true });
    return () => window.removeEventListener("scroll", begin);
  }, [opened, set]);

  // Once and for all, so that it hears of a change before the router does, which renders the new page in the same event
  useEffect(() => watchHistory(), []);

  // A page has just been swapped in: put the scroll where it belongs, then let the juice go
  useEffect(() => {
    const { moving, hash, popped } = arrival;
    const direct = moving ? hash : window.location.hash;
    let live = true;
    arrival.from = pathname;
    (async () => {
      await nextFrame();
      if (!live) return;
      ScrollTrigger.refresh();
      if (popped) {
        // The browser puts the scroll back by itself, now that the page is as tall as it was
        await nextFrame();
        await nextFrame();
        if (!live) return;
      } else if (direct) goToSection(direct, { instant: true });
      else scrollTo(0, { instant: true });
      // The can wears its label before anyone sees it, unless the line is very slow
      await Promise.race([stage.prepare(stage.star), new Promise((done) => setTimeout(done, 3000))]);
      await nextFrame();
      if (!live) return;
      await drainPage();
      if (!live) return;
      put("arrived", pathname);
      Object.assign(arrival, { hash: "", moving: false, popped: false });
    })();
    return () => (live = false);
  }, [pathname]);

  return (
    <>
      <a href="#content" inert={!entered} className="sr-only z-80 rounded-full bg-dark px-5 py-3 font-extrabold text-cream focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
        Skip to content
      </a>
      <Backdrop />
      <div aria-hidden="true" className="layer z-10">
        <Experience />
      </div>
      <main id="content" inert={menu || !entered}>
        {children}
      </main>
      {around}
    </>
  );
}
