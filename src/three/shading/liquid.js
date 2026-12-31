import { Color, DoubleSide, MeshPhysicalNodeMaterial, Vector3 } from "three/webgpu";
import { abs, attribute, float, mix, normalLocal, normalView, positionLocal, positionViewDirection, pow, select, sin, smoothstep, uniform, uv, varying, vec3 } from "three/tsl";

/** The juice everywhere has the same colours, tinted per flavour. */
export const JUICE = { body: uniform(new Color("#ff9709")), light: uniform(new Color("#ffd36b")), time: uniform(0), loose: uniform(0) };

/** Light that has gone through the juice: thin edges glow, and so does the side away from the lamp. */
const glow = (body, light) => {
  const edge = pow(abs(normalView.dot(positionViewDirection)).oneMinus(), 2);
  return mix(body, light, edge).mul(edge.mul(0.42).add(normalView.y.mul(-0.5).add(0.5).pow(3).mul(0.22)));
};

function wet() {
  const material = new MeshPhysicalNodeMaterial({ roughness: 0.13, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.15 });
  material.colorNode = JUICE.body;
  material.emissiveNode = glow(JUICE.body, JUICE.light);
  return material;
}

/** Runs of ripples over a surface, outwards along its own normals. */
const ripple = (size) => sin(positionLocal.y.mul(8).add(JUICE.time.mul(2.6))).add(sin(positionLocal.x.mul(9).sub(JUICE.time.mul(2)))).add(sin(positionLocal.z.mul(7).add(JUICE.time.mul(1.4)))).mul(size);

/**
 * The ribbon that winds up around the can. Its model runs from tail to head
 * along uv.x, so two numbers decide which part of it is there, and both of its
 * ends are drawn thin, as those of running juice are.
 */
export function createRibbon() {
  const head = uniform(0), tail = uniform(0);
  const material = wet();
  const along = uv().x;
  const body = smoothstep(0, 0.13, head.sub(along)).mul(smoothstep(0, 0.18, along.sub(tail)));
  material.positionNode = mix(attribute("spine", "vec3"), positionLocal.add(normalLocal.mul(ripple(0.006))), body.pow(0.7));
  material.opacityNode = select(along.lessThan(head).and(along.greaterThan(tail)), float(1), float(0));
  material.alphaTest = 0.5;
  return { material, head, tail };
}

/**
 * The splash around its foot, from uv.y 0 at the base to 1 at the tips: it
 * shoots up, leans out and falls back into itself.
 */
export function createSplash() {
  const rise = uniform(0), fall = uniform(0);
  const material = wet();
  const tip = uv().y;
  const reach = rise.mul(fall.oneMinus());
  const lean = mix(float(0.35), float(1.05), rise).add(fall.mul(0.5));
  const up = positionLocal.y.add(0.6).mul(reach).sub(0.6).sub(fall.mul(fall).mul(0.35));
  material.positionNode = vec3(positionLocal.x.mul(lean), up, positionLocal.z.mul(lean)).add(normalLocal.mul(ripple(0.008).sub(fall.mul(0.06)).sub(smoothstep(0.7, 1, tip).mul(rise.oneMinus()).mul(0.05))));
  material.opacityNode = select(tip.lessThan(fall.mul(1.25).oneMinus()), float(1), float(0));
  material.alphaTest = 0.5;
  return { material, rise, fall };
}

/** What is inside the can when it comes apart: still in the shape of it, and less still the further out it is. */
export function createBody() {
  const material = wet();
  material.positionNode = positionLocal.add(normalLocal.mul(ripple(0.0085).mul(JUICE.loose)));
  return material;
}

/** Cubes that are nearly clear in the middle and bright along their edges. */
export function createIceMaterial() {
  const material = new MeshPhysicalNodeMaterial({ roughness: 0.07, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, envMapIntensity: 1.5 });
  const edge = pow(abs(normalView.dot(positionViewDirection)).oneMinus(), 1.7);
  material.colorNode = mix(vec3(0.62, 0.86, 1), vec3(1), edge);
  material.emissiveNode = vec3(0.55, 0.8, 1).mul(edge.mul(0.35).add(0.05));
  material.opacityNode = mix(float(0.34), float(0.97), edge);
  return material;
}

export const GRAVITY = 7;

/**
 * Juice that is being poured: a tube along the path of its fall, from `from`
 * with `speed`, as far as the juice that is there already, at `level`. `head`
 * and `tail` run from 0 to 1 as it starts to fall and as the last of it does.
 */
export function createPourMaterial() {
  const from = uniform(new Vector3()), speed = uniform(new Vector3()), level = uniform(-2), head = uniform(0), tail = uniform(0);
  const material = wet();
  material.side = DoubleSide;
  // Long enough to reach the bottom of any screen
  const t = float(0.5).sub(positionLocal.y).toVar();
  const time = t.mul(1.05);
  const drop = vec3(from.x.add(speed.x.mul(time)), from.y.add(speed.y.mul(time)).sub(time.mul(time).mul(GRAVITY / 2)), from.z);
  const swell = sin(t.mul(30).sub(JUICE.time.mul(17))).mul(0.12).add(sin(t.mul(13).sub(JUICE.time.mul(11)).add(positionLocal.x.mul(2))).mul(0.14)).add(1);
  const ends = smoothstep(0, 0.06, head.sub(t)).mul(smoothstep(0, 0.06, t.sub(tail)));
  const thick = mix(float(0.088), float(0.05), smoothstep(0, 0.5, t)).mul(swell).mul(ends);
  material.positionNode = drop.add(vec3(positionLocal.x, 0, positionLocal.z).mul(thick));
  const there = t.lessThan(head).and(t.greaterThan(tail)).and(drop.y.greaterThan(level));
  material.opacityNode = select(varying(select(there, float(1), float(0))).greaterThan(0.5), float(1), float(0));
  material.alphaTest = 0.5;
  return { material, from, speed, level, head, tail };
}
