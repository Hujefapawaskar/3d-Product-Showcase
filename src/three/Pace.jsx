"use client";

import { useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei/core/PerformanceMonitor";
import { useStore } from "@/lib/store";
import { EASE_OFF } from "./quality";
import { made } from "./stage";

const SETTLE = 4000; // after the opening, before anything is measured
const slow = () => [46, Infinity]; // frames a second

/** A device can tire. The picture gives up some sharpness then, step by step, and never its pace. */
export default function Pace({ quality }) {
  const opened = useStore((s) => s.opened);
  const setDpr = useThree((s) => s.setDpr);
  const dpr = useThree((s) => s.viewport.dpr);
  const [step, setStep] = useState(null);

  useEffect(() => {
    if (!opened || quality.held) return;
    const wait = setTimeout(() => setStep(0), SETTLE);
    return () => clearTimeout(wait);
  }, [opened, quality]);

  // Also when `dpr` changes, because the canvas goes back to full sharpness with every new size of the window
  useEffect(() => {
    if (step) setDpr(Math.min(window.devicePixelRatio, quality.dpr) * EASE_OFF[step]);
  }, [step, dpr, quality, setDpr]);

  if (step === null || step === EASE_OFF.length - 1) return null;
  // Eight readings, so that one hiccup changes nothing, afresh for every step; and nothing changes while a can is on its way
  return <PerformanceMonitor key={step} ms={250} iterations={8} bounds={slow} onDecline={() => made() === 1 && setStep(step + 1)} />;
}
