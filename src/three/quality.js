/** Three presets. Add ?quality=full to an address to hold one. */
const PRESETS = {
  full: { name: "full", dpr: 1.75, samples: 4, label: 2048 }, //      desktop graphics
  balanced: { name: "balanced", dpr: 1.35, samples: 4, label: 2048 }, // integrated graphics and tablets
  light: { name: "light", dpr: 1.75, samples: 4, label: 1024 }, //    phones
};
/** What a device that cannot keep up is drawn with instead, step by step. */
export const EASE_OFF = [1, 0.85, 0.72, 0.6];

export function pickQuality() {
  const forced = new URLSearchParams(window.location.search).get("quality");
  if (PRESETS[forced]) return { ...PRESETS[forced], held: true };
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch && Math.min(window.screen.width, window.screen.height) < 700) return PRESETS.light;
  return touch || (navigator.hardwareConcurrency ?? 4) <= 8 || (navigator.deviceMemory ?? 8) < 8 ? PRESETS.balanced : PRESETS.full;
}
