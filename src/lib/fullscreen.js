"use client";

import { useSyncExternalStore } from "react";

// Safari knew these by other names until 16.4. On iPhones a page cannot fill the screen at all
const possible = () => Boolean(document.fullscreenEnabled ?? document.webkitFullscreenEnabled);
const filled = () => Boolean(document.fullscreenElement ?? document.webkitFullscreenElement);

function onChange(listen) {
  const events = ["fullscreenchange", "webkitfullscreenchange"];
  events.forEach((name) => document.addEventListener(name, listen));
  return () => events.forEach((name) => document.removeEventListener(name, listen));
}

/** Fills the screen, or leaves it. Must be called from a click. A refusal changes nothing. */
export async function fillScreen(on) {
  const page = document.documentElement;
  try {
    if (on) await (page.requestFullscreen ? page.requestFullscreen({ navigationUI: "hide" }) : page.webkitRequestFullscreen());
    else await (document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen());
  } catch {
    // The site is the same without it
  }
}

/** `possible` is null on the server, where there is no telling. */
export const useFullscreen = () => ({
  possible: useSyncExternalStore(onChange, possible, () => null),
  full: useSyncExternalStore(onChange, filled, () => false),
});
