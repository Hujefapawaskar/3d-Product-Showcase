import { DataTexture, LinearFilter, RepeatWrapping, RGBAFormat } from "three/webgpu";

const SIZE = 256;

/** A repeatable stream of random numbers, so that every visit looks the same. */
export function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth noise that repeats after `cells`. */
function values(cells, next) {
  const grid = Float32Array.from({ length: cells * cells }, next);
  const at = (x, y) => grid[(y % cells) * cells + (x % cells)];
  const soft = (t) => t * t * (3 - 2 * t);
  return (u, v) => {
    const x = u * cells, y = v * cells, i = Math.floor(x), j = Math.floor(y), a = soft(x - i), b = soft(y - j);
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
  };
}

/** Distance to the nearest of a set of scattered points, and to the one after: the cells of a fruit. */
function cells(count, next) {
  const points = Array.from({ length: count * count }, () => [next(), next()]);
  return (u, v) => {
    const x = u * count, y = v * count, i = Math.floor(x), j = Math.floor(y);
    let first = 9, second = 9;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const [px, py] = points[((j + dy + count) % count) * count + ((i + dx + count) % count)];
        const d = Math.hypot(i + dx + px - x, j + dy + py - y);
        if (d < first) [first, second] = [d, first];
        else if (d < second) second = d;
      }
    return [first, second - first];
  };
}

/** One tiling texture for every shader: r soft noise, g cells, b fine noise, a the walls between the cells. */
export function createNoise() {
  const next = random(7);
  const layers = [values(6, next), values(13, next), values(29, next)], fine = values(64, next), tissue = cells(12, next);
  const data = new Uint8Array(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const u = x / SIZE, v = y / SIZE;
      const [near, wall] = tissue(u, v);
      data.set([(layers[0](u, v) * 0.55 + layers[1](u, v) * 0.3 + layers[2](u, v) * 0.15) * 255, Math.min(1, near) * 255, fine(u, v) * 255, Math.min(1, wall) * 255], (y * SIZE + x) * 4);
    }
  const texture = new DataTexture(data, SIZE, SIZE, RGBAFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = texture.minFilter = LinearFilter; // without smaller copies there is no seam where an angle wraps round
  texture.needsUpdate = true;
  return texture;
}
