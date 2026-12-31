"use client";

import { getStore, put } from "@/lib/store";
import { setPose, stage } from "@/three/stage";
import { afloat } from "./film/Afloat";
import { burst } from "./film/Burst";
import { cold } from "./film/Cold";
import Film from "./film/Film";
import { inside } from "./film/Inside";
import { six } from "./film/Six";
import { wheel } from "./film/Wheel";

const CHAPTERS = [wheel, burst, inside, afloat, cold, six];

/** The set as the home page finds it. On a first visit the opening brings the wheel in (Loader.jsx). */
function begin() {
  if (stage.place !== "home") put("flavour", 0); // World takes over from here as the wheel turns
  Object.assign(stage, { place: "home", star: 0, flavour: 0, move: null });
  setPose(getStore().entered ? {} : { risen: 0, open: 0 });
}

export default function Home() {
  return <Film chapters={CHAPTERS} begin={begin} />;
}
