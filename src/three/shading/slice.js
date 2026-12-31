import { CanvasTexture, Color, LinearFilter, Mesh, MeshBasicNodeMaterial, CircleGeometry, RepeatWrapping, Vector4 } from "three/webgpu";
import { abs, atan, cos, exp, float, floor, Fn, fract, fwidth, hash, If, length, Loop, max, mix, positionLocal, select, sin, smoothstep, texture, uniform, uniformArray, vec2, vec3, vec4 } from "three/tsl";
import { JUICES } from "@/data/juices";
import { RING } from "@/data/brand";

const TAU = Math.PI * 2;
const BAND = 0.105; // the rind, as a share of the radius: the words run along it
const ROUND = 4; //    how often they are repeated

/**
 * How each fruit is cut, in shares of the radius.
 * shape: segments, wall between them, core, softness of the core
 * seeds: rows, how many in the outer one, where, how far apart the rows are
 * seed:  length, width, 1 to scatter them all over instead
 * flesh: pith, streaks from the core, how clearly its cells show, stripes on the rind
 */
const FRUIT = {
  orange: {
    shape: [11, 0.013, 0.075, 0.012], seeds: [0, 1, 1, 0], seed: [1, 1, 0, 0], flesh: [0.05, 0.12, 0.85, 0],
    rind: "#ff7410", line: "#ffb736", words: "#fff6d9", pith: "#fff1c9", meat: "#ff8206", heart: "#ffa31c", pale: "#ffd777", core: "#fff1c9", pip: "#ffffff",
  },
  watermelon: {
    shape: [0, 0, 0, 0.4], seeds: [2, 26, 0.64, 0.17], seed: [0.034, 0.016, 0, 0], flesh: [0.075, 0.1, 0.42, 1],
    rind: "#0f8a50", line: "#a8dd7c", words: "#fff6d9", pith: "#f4ffdf", meat: "#fa3450", heart: "#ff6472", pale: "#ff9c98", core: "#ff6f7b", pip: "#2c0d14",
  },
  dragonfruit: {
    shape: [0, 0, 0, 0.3], seeds: [0, 1, 1, 0], seed: [0.0155, 0.0085, 1, 0], flesh: [0.045, 0.05, 0.3, 0],
    rind: "#f01f7e", line: "#ff9ac8", words: "#fff6d9", pith: "#ff8fbf", meat: "#fff3f8", heart: "#ffffff", pale: "#ffdcea", core: "#ffffff", pip: "#33142b",
  },
  blueberry: {
    shape: [5, 0.01, 0.12, 0.02], seeds: [2, 15, 0.52, 0.2], seed: [0.022, 0.012, 0, 0], flesh: [0.06, 0.18, 0.5, 0],
    rind: "#443ab9", line: "#8c86ff", words: "#eceeff", pith: "#7a52cf", meat: "#c9b8f5", heart: "#eef3d2", pale: "#f2eaff", core: "#f7ffe2", pip: "#70513a",
  },
  kiwi: {
    shape: [0, 0, 0.19, 0.045], seeds: [3, 46, 0.4, 0.06], seed: [0.027, 0.0115, 0, 0], flesh: [0.016, 0.75, 0.35, 0],
    rind: "#7a4d1f", line: "#4f7f16", words: "#edff8b", pith: "#5c9612", meat: "#7fbd12", heart: "#b5e04c", pale: "#e0f688", core: "#fcffe6", pip: "#1b190f",
  },
  lemon: {
    shape: [10, 0.014, 0.06, 0.012], seeds: [1, 7, 0.36, 0], seed: [0.05, 0.02, 0, 0], flesh: [0.065, 0.1, 0.85, 0],
    rind: "#ffc908", line: "#fff08a", words: "#14502a", pith: "#fffbe2", meat: "#ffd814", heart: "#ffe75a", pale: "#fff8b4", core: "#fffbe2", pip: "#f2dd8e",
  },
};

const NUMBERS = ["shape", "seeds", "seed", "flesh"], COLOURS = ["rind", "line", "words", "pith", "meat", "heart", "pale", "core", "pip"];
const ROWS = NUMBERS.length + COLOURS.length;

/** The table above as one list for the graphics card, which only takes a dozen lists at a time. */
const createTable = () =>
  uniformArray(
    JUICES.flatMap(({ id }) => [
      ...NUMBERS.map((name) => new Vector4(...FRUIT[id][name])),
      ...COLOURS.map((name) => {
        const { r, g, b } = new Color(FRUIT[id][name]);
        return new Vector4(r, g, b, 1);
      }),
    ]),
    "vec4",
  );

/** The words for the rind, set in the page's own type. */
function createWords() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 128;
  const pen = canvas.getContext("2d");
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-mona") || "sans-serif";
  const text = RING.map((words) => `${words.toUpperCase()}   •   `).join("");
  pen.fillStyle = "#fff";
  pen.textBaseline = "middle";
  pen.font = `900 74px ${family}`;
  pen.fontStretch = "expanded";
  // Stretched to end exactly where it begins again
  pen.scale(canvas.width / pen.measureText(text).width, 1);
  pen.fillText(text, 0, 68);
  const map = new CanvasTexture(canvas);
  map.wrapS = RepeatWrapping;
  map.minFilter = LinearFilter;
  map.generateMipmaps = false;
  return map;
}

/**
 * The giant slice the cans roll over. It is drawn by this shader alone, so it
 * stays sharp at any size and any fruit can take over from any other: the next
 * one comes in from the right with its can, behind a line of juice. `reach` is
 * how far round from the top that line starts and ends, just out of sight.
 */
export function createSlice(noise, radius, reach) {
  const U = { turn: uniform(0), from: uniform(0), to: uniform(1), sweep: uniform(0), time: uniform(0), shade: uniform(1) };
  const table = createTable();
  const words = createWords();
  const grain = (u, v) => texture(noise, vec2(u, v)).level(0);
  // The larger of two distances, with the corner between them rounded off
  const round = (a, b, k) => {
    const h = max(k.sub(abs(a.sub(b))), 0).div(k);
    return max(a, b).add(h.mul(h).mul(k).mul(0.25));
  };

  const paint = Fn(() => {
    const p = positionLocal.xy.div(radius).toVar();
    const r = length(p).toVar();
    const a = atan(p.x, p.y).toVar(); // 0 at the top of the fruit, growing to the right
    const px = fwidth(r).mul(0.9).toVar();

    // Where on screen this is, whichever way the fruit has turned
    const seen = a.sub(U.turn).toVar();
    seen.assign(seen.sub(floor(seen.add(Math.PI).div(TAU)).mul(TAU)));
    const ragged = grain(r.mul(0.9), U.time.mul(0.02)).r.sub(0.5).mul(0.3).add(sin(r.mul(15).add(U.time.mul(2.4))).mul(0.022));
    const front = seen.sub(mix(float(reach), float(-reach), U.sweep)).add(ragged).toVar();
    const which = select(front.greaterThan(0), U.to, U.from).toInt().mul(ROWS).toVar();
    const shape = table.element(which).toVar(), seeds = table.element(which.add(1)).toVar(), seed = table.element(which.add(2)).toVar(), flesh = table.element(which.add(3)).toVar();
    const colourOf = (name) => table.element(which.add(NUMBERS.length + COLOURS.indexOf(name))).rgb;
    const pith = colourOf("pith").toVar(), pale = colourOf("pale").toVar(), pip = colourOf("pip").toVar();


    const rim = float(1).sub(grain(a.div(TAU).mul(3), 0.37).r.mul(0.014));
    const skin = float(1 - BAND), fruit = skin.sub(flesh.x).toVar();

    // The segments: their borders, the skin and the core, as one rounded outline
    const count = max(shape.x, 1);
    const local = fract(a.div(TAU).mul(count)).sub(0.5).abs().mul(TAU).div(count).toVar(); // 0 in the middle of a segment
    const outside = r.sub(fruit).toVar();
    const wall = shape.y.sub(sin(float(Math.PI).div(count).sub(local)).mul(r));
    const segment = round(round(wall, outside, float(0.075)), shape.z.sub(r), float(0.06));
    const cut = select(shape.x.greaterThan(0.5), segment, outside).toVar();
    const inside = smoothstep(px, px.negate(), cut);

    // Its flesh, cell by cell
    const tissue = grain(a.div(TAU).mul(11), r.mul(0.8)).toVar();
    const streaks = grain(a.div(TAU).mul(9), r.mul(0.16).add(0.3)).toVar();
    const meat = mix(colourOf("heart"), colourOf("meat"), smoothstep(0.1, 0.95, r.div(fruit))).toVar();
    meat.mulAssign(mix(float(1), tissue.g.mul(0.42).add(0.8), flesh.z));
    meat.assign(mix(meat, pale, smoothstep(0.16, 0.02, tissue.a).mul(0.38).mul(flesh.z)));
    meat.assign(mix(meat, pale, smoothstep(0.46, 0.72, streaks.r).mul(flesh.y).mul(smoothstep(1, 0.45, r.div(fruit)))));
    meat.assign(mix(meat, pale, smoothstep(-0.03, 0, cut).mul(0.4)));
    // A wet gleam along the outer end of every segment
    const gleam = smoothstep(0.011, 0.003, abs(r.sub(fruit.mul(0.915)))).mul(smoothstep(0.62, 0.3, local.mul(count).div(Math.PI)));
    meat.assign(mix(meat, vec3(1), gleam.mul(0.5).mul(smoothstep(0.5, 1, shape.x))));

    const colour = mix(pith, meat, inside).toVar();
    const core = smoothstep(shape.z.add(shape.w), shape.z.sub(shape.w), r.mul(sin(a.mul(3)).mul(0.07).add(1)));
    colour.assign(mix(colour, colourOf("core"), core.mul(select(shape.x.greaterThan(0.5), float(1), smoothstep(0, 0.1, shape.z)))));

    // Seeds in rings around the core
    Loop(3, ({ i }) => {
      const row = float(i);
      If(row.lessThan(seeds.x), () => {
        const many = seeds.y.sub(row.mul(5));
        const turn = a.div(TAU).mul(many).add(row.mul(0.37));
        const id = floor(turn).add(row.mul(97)).add(200);
        const one = hash(id), two = hash(id.add(431));
        const across = fract(turn).sub(0.5).add(two.sub(0.5).mul(0.45)).mul(TAU).div(many).mul(r);
        const along = r.sub(seeds.z.sub(row.mul(seeds.w))).add(one.sub(0.5).mul(max(seeds.w, 0.04)).mul(0.8));
        const slim = seed.y.mul(along.div(seed.x).mul(0.45).add(1)).max(0.0005);
        const d = length(vec2(across.div(slim), along.div(seed.x))).sub(1);
        const drop = smoothstep(0.12, -0.12, d);
        colour.assign(mix(colour, pip, drop));
        colour.assign(mix(colour, vec3(1), smoothstep(0.35, 0.05, length(vec2(across.div(slim).add(0.35), along.div(seed.x).sub(0.3)))).mul(0.5)));
      });
    });
    // Or all over
    If(seed.z.greaterThan(0.5), () => {
      const grid = p.mul(12.5);
      const id = floor(grid).add(64);
      const key = id.x.add(id.y.mul(131));
      const away = fract(grid).sub(0.5).sub(vec2(hash(key), hash(key.add(77))).sub(0.5).mul(0.6)).div(12.5);
      const lean = hash(key.add(991)).mul(TAU);
      const d = length(vec2(away.x.mul(cos(lean)).sub(away.y.mul(sin(lean))).div(seed.y), away.x.mul(sin(lean)).add(away.y.mul(cos(lean))).div(seed.x))).sub(1);
      colour.assign(mix(colour, pip, smoothstep(0.2, -0.2, d).mul(step1(hash(key.add(5)), 0.86)).mul(smoothstep(0, -0.03, outside))));
    });

    // The rind, and the words along it
    const band = r.sub(skin).div(BAND).toVar();
    const rind = colourOf("rind").toVar();
    const stripe = smoothstep(0.45, 0.62, sin(a.mul(34)).mul(0.5).add(0.5).add(grain(a.div(TAU).mul(12), band.mul(0.2)).r.sub(0.5).mul(0.9)));
    rind.assign(mix(rind, rind.mul(0.62), stripe.mul(flesh.w).mul(0.7)));
    rind.mulAssign(sin(band.saturate().mul(Math.PI)).mul(0.14).add(0.93));
    rind.assign(mix(rind, colourOf("words"), texture(words, vec2(a.div(TAU).mul(ROUND), band.sub(0.06).div(0.9))).level(0).a));
    colour.assign(mix(colour, colourOf("line"), smoothstep(-0.16, -0.06, band)));
    colour.assign(mix(colour, rind, smoothstep(-0.01, 0.06, band)));

    // The line of juice between one fruit and the next
    const moving = smoothstep(0, 0.02, U.sweep).mul(smoothstep(1, 0.98, U.sweep));
    colour.assign(mix(colour, pith, smoothstep(0.022, 0.012, abs(front).mul(r)).mul(moving)));

    // Light from the upper left, and the shade of whoever stands on top
    const x = sin(seen).mul(r), y = cos(seen).mul(r);
    colour.mulAssign(smoothstep(-1.1, 1.1, y.sub(x.mul(0.5))).mul(0.22).add(0.86));
    colour.mulAssign(exp(x.div(0.27).pow(2).add(float(1.02).sub(y).div(0.085).pow(2)).negate()).mul(0.45).mul(U.shade).oneMinus());

    return vec4(colour, smoothstep(rim, rim.sub(px.mul(1.6)), r));
  });

  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  const painted = paint();
  material.colorNode = painted.rgb;
  material.opacityNode = painted.a;
  const mesh = new Mesh(new CircleGeometry(radius * 1.01, 128), material);
  mesh.name = "Slice";
  return { mesh, U };
}

const step1 = (value, limit) => select(value.lessThan(limit), float(1), float(0));
