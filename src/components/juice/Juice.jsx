"use client";

import { useState } from "react";
import { juiceAt, JUICES } from "@/data/juices";
import { prefersStill } from "@/lib/gsap";
import { getStore, put } from "@/lib/store";
import { setPose, stage } from "@/three/stage";
import Film from "../film/Film";
import { meet } from "./Meet";
import { next } from "./Next";
import { serve } from "./Serve";
import { taste } from "./Taste";

const CHAPTERS = [meet, taste, serve, next];

/** The page of one juice. It is mounted afresh for every juice (see its key in app/juice). */
export default function Juice({ index }) {
  const [about] = useState(() => ({ juice: JUICES[index], next: juiceAt(index + 1) }));

  /** The set as this page finds it. The can waits above the screen until the page has come into view (Meet.jsx). */
  function begin(wide) {
    const { entered, arrived } = getStore();
    const waits = entered && arrived !== `/juice/${about.juice.id}` && !prefersStill();
    Object.assign(stage, { place: "juice", star: index });
    Object.assign(stage.spin, { yaw: 0, speed: 0, held: false });
    put("flavour", index);
    setPose({ y: wide ? 0.06 : 0.24, size: wide ? 1.28 : 1.17, lift: waits ? 2.9 : 0 });
  }

  return <Film chapters={CHAPTERS} about={about} begin={begin} />;
}
