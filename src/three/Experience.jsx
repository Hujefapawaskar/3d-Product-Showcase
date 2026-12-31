"use client";

import { Component, useEffect, useState } from "react";
import { advance, Canvas } from "@react-three/fiber";
import { NeutralToneMapping, WebGPURenderer } from "three/webgpu";
import { gsap } from "@/lib/gsap";
import { MOUSE } from "@/lib/screen";
import { getStore, useStore } from "@/lib/store";
import Stills from "./Stills";
import World from "./World";
import { pickQuality } from "./quality";
import { stage } from "./stage";

/** Whether this browser can draw the scene at all, by WebGPU or by WebGL 2. */
async function canDraw() {
  const adapter = await navigator.gpu?.requestAdapter().catch(() => null);
  if (adapter) return true;
  const context = document.createElement("canvas").getContext("webgl2");
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(context);
}

const giveUp = () => getStore().set({ failed: true, loaded: 1, ready: true });

/** If the scene breaks, the page goes on without it. */
class Guard extends Component {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch(error) {
    console.warn("The 3D scene could not be shown, so pictures stand in for it", error);
    giveUp();
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}

/** The scene moves on GSAP's clock, after the scroll and the timelines, so what is seen is never a frame behind the words. */
function Clock() {
  useEffect(() => {
    const tick = (time) => stage.covered || advance(time);
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  // The pointer, for whoever leans towards it or gives way to it
  useEffect(() => {
    const { lean, pointer } = stage;
    const x = gsap.quickTo(lean, "x", { duration: 1.1, ease: "power3.out" }), y = gsap.quickTo(lean, "y", { duration: 1.1, ease: "power3.out" });
    const mouse = window.matchMedia(MOUSE).matches;
    let last = 0;
    const move = (event) => {
      const px = (event.clientX / innerWidth) * 2 - 1, py = (event.clientY / innerHeight) * 2 - 1;
      if (mouse) x(px), y(py);
      const nx = px * (innerWidth / innerHeight), passed = Math.max(event.timeStamp - last, 8) / 1000;
      if (pointer.live) Object.assign(pointer, { vx: (nx - pointer.x) / passed / 6, vy: (-py - pointer.y) / passed / 6 });
      Object.assign(pointer, { x: nx, y: -py, live: true });
      last = event.timeStamp;
    };
    const leave = () => (pointer.live = false);
    const calm = () => {
      pointer.vx *= 0.9;
      pointer.vy *= 0.9;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("touchend", leave, { passive: true });
    gsap.ticker.add(calm);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("touchend", leave);
      gsap.ticker.remove(calm);
    };
  }, []);
  return null;
}

/**
 * One canvas for the whole site, see-through, between the big type and the
 * small. It stays mounted between pages, so nothing is ever loaded twice.
 */
export default function Experience() {
  const [quality] = useState(pickQuality);
  const [able, setAble] = useState(false);
  const failed = useStore((s) => s.failed);

  useEffect(() => {
    canDraw().then((yes) => (yes ? setAble(true) : giveUp()));
  }, []);

  const createRenderer = async (defaults) => {
    const forceWebGL = new URLSearchParams(window.location.search).has("webgl");
    const renderer = new WebGPURenderer({ ...defaults, alpha: true, antialias: true, samples: quality.samples, forceWebGL });
    renderer.setClearColor(0x000000, 0);
    await renderer.init();
    return renderer;
  };

  if (failed) return <Stills />;
  if (!able) return null;
  return (
    <Guard>
      <Canvas
        gl={createRenderer}
        dpr={[0.75, quality.dpr]}
        frameloop="never"
        shadows="percentage" // nothing casts any; the default is a kind this renderer no longer has
        onCreated={({ gl }) => {
          gl.toneMapping = NeutralToneMapping;
          gl.toneMappingExposure = 0.94;
        }}
        style={{ pointerEvents: "none" }}
      >
        <World quality={quality} />
        <Clock />
      </Canvas>
    </Guard>
  );
}
