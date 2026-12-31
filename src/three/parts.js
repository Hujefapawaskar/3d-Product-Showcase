import { BufferAttribute, Color, CylinderGeometry, Group, MathUtils, Mesh, Vector3 } from "three/webgpu";
import { COUNT, JUICES } from "@/data/juices";
import { fruitOf, labelOf } from "./kit";
import { createSlice } from "./shading/slice";
import { createIceMaterial, createPourMaterial, createRibbon, createSplash, GRAVITY, JUICE } from "./shading/liquid";
import { createPool, DROPS, SHOWN } from "./shading/pool";
import { random } from "./shading/noise";
import { comingUp, HUB, pose, rowPlace, SLICE, stage, STEP } from "./stage";

const { clamp, lerp, smoothstep } = MathUtils;
const damp = (from, to, rate, delta) => lerp(from, to, 1 - Math.exp(-rate * delta));
const out = (t) => 1 - (1 - t) ** 3;
/** Past its neighbours a can on the wheel drifts off the side of the screen, clear of the words in the corners. */
const aside = (angle) => Math.sign(angle) * smoothstep(Math.abs(angle), 0.62, 1.12) * (stage.view.w / 2 - 1);
/** The can that is coming up turns once all the way round and steps forward, and lands with its name to the front. The others only roll along. */
const roundOf = (place, angle) => (place === comingUp() ? (angle / STEP) * Math.PI * 2 : 0);
const stepOf = (place, angle) => (place === comingUp() ? Math.sin(Math.min(1, Math.abs(angle) / STEP) * Math.PI) ** 2 : 0);
/** Hidden objects also stop updating their transforms. */
const show = (object, on) => (object.visible = object.matrixWorldAutoUpdate = on || !stage.warmed);

/**
 * Gives every point of the ribbon its place on the line down the middle of it,
 * so that the ends can be drawn thin (shading/liquid.js).
 */
function addSpine(geometry) {
  const BINS = 160, { position, uv } = geometry.attributes;
  const sums = Array.from({ length: BINS + 1 }, () => [0, 0, 0, 0]);
  const binOf = (i) => Math.round(clamp(uv.getX(i), 0, 1) * BINS);
  for (let i = 0; i < position.count; i++) {
    const sum = sums[binOf(i)];
    sum[0] += position.getX(i);
    sum[1] += position.getY(i);
    sum[2] += position.getZ(i);
    sum[3] += 1;
  }
  let last = sums.find((sum) => sum[3]);
  const line = sums.map((sum) => (sum[3] ? (last = sum) : last)).map(([x, y, z, n]) => [x / n, y / n, z / n]);
  const spine = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) spine.set(line[binOf(i)], i * 3);
  geometry.setAttribute("spine", new BufferAttribute(spine, 3));
}

/**
 * The star: the detailed can, which comes apart along the lifts written into
 * its model. It stands in for the first juice on the wheel, so the can that
 * leaves the wheel is the very one that was on it.
 */
export function createStar(kit) {
  const group = new Group(), body = new Group();
  group.add(body);
  body.add(kit.hero);
  const parts = {};
  kit.hero.traverse((part) => {
    const { lift } = part.userData;
    if (lift !== undefined) parts[part.name] = { part, lift, y: part.position.y };
  });
  const order = ["Rivet", "Tab", "Lid", "Seal", "Juice", "Bubbles", "Artwork", "Lining", "Foot", "Dew"]; // the lid goes first
  const tabs = [];
  kit.hero.traverse((part) => part.isMesh && part.material.name === "Tab" && tabs.push(part.material));
  const dew = [];
  parts.Dew.part.traverse((part) => part.isMesh && dew.push({ material: part.material, opacity: part.material.opacity }));

  const ribbon = createRibbon(), splash = createSplash();
  addSpine(kit.ribbon.geometry);
  kit.ribbon.material = ribbon.material;
  kit.splash.material = splash.material;
  group.add(kit.ribbon);
  const splashes = new Group();
  splashes.add(kit.splash);
  const stream = createStream();
  splashes.userData.stream = stream.mesh;

  let worn = -1, drawn = -1;
  const wear = async (index) => {
    worn = index;
    const { id, juice, light } = JUICES[index];
    const map = await labelOf(id);
    if (worn !== index) return;
    kit.star.print.value = map;
    JUICE.body.value.set(juice);
    JUICE.light.value.set(light);
    for (const material of tabs) material.color.copy(kit.tabColour(index));
  };

  return {
    group,
    splashes,
    stream: stream.mesh,
    parts,
    update(time, delta) {
      if (worn !== stage.star) wear(stage.star);
      // On the wheel it is the first can, and once that has rolled out of sight, the first of the next round
      const slot = pose.turn < COUNT / 2 ? 0 : COUNT;
      const angle = stage.place === "home" ? (slot - pose.turn - pose.rolled) * STEP * lerp(2.6, 1, pose.open) : 0;
      const hub = stage.view.wide ? HUB.wide : HUB.tall;
      const far = Math.abs(angle) > 1.45;
      show(group, pose.shown > 0.001 && !far);
      show(splashes, pose.crown > 0.001 && pose.crown < 1.999);
      JUICE.time.value = time;
      JUICE.loose.value = pose.apart;

      const bob = Math.sin(time * 1.1) * 0.012;
      const { lean, spin } = stage;
      if (!spin.held) {
        spin.speed *= Math.exp(-delta * 1.6);
        spin.yaw += spin.speed * delta;
        // Let go, it comes to rest with its name to the front
        const front = Math.round(spin.yaw / (Math.PI * 2)) * Math.PI * 2;
        if (Math.abs(spin.speed) < 1.2) spin.yaw = damp(spin.yaw, front, 1.6, delta);
      }
      const step = stepOf(slot, angle);
      group.position.set(pose.x + Math.sin(angle) * hub + aside(angle), pose.y + pose.lift + (Math.cos(angle) - 1) * hub + bob + step * 0.06, pose.z + step * 0.9);
      group.rotation.set(pose.pitch + lean.y * 0.05, 0, pose.roll - angle, "ZXY");
      group.scale.setScalar(pose.size * pose.shown);
      body.rotation.y = pose.yaw + pose.whirl + roundOf(slot, angle) - angle * 0.5 + spin.yaw + lean.x * 0.16 + Math.sin(time * 0.6) * 0.05;

      const { apart } = pose;
      if (apart !== drawn) {
        drawn = stage.warmed ? apart : -1; // while everything is being shown once, nothing is settled
        order.forEach((name, i) => {
          const { part, lift, y } = parts[name];
          const early = Math.min(i, 6) * 0.055;
          part.position.y = y + lift * out(clamp((apart - early) / (1 - 0.33), 0, 1));
        });
        const open = apart > 0.002;
        for (const name of ["Lining", "Juice", "Bubbles", "Seal"]) show(parts[name].part, open);
      }
      show(parts.Dew.part, pose.dew > 0.01 && apart < 0.98);
      for (const { material, opacity } of dew) material.opacity = opacity * pose.dew * (1 - apart);
      kit.star.frost.value = pose.frost;

      ribbon.head.value = pose.swirl * 1.14;
      ribbon.tail.value = pose.unwind * 1.16 - 0.16;
      show(kit.ribbon, pose.swirl > 0.001 && pose.unwind < 0.999);
      kit.ribbon.rotation.y = time * 0.25 + pose.swirl * 1.5;

      splash.rise.value = out(Math.min(1, pose.crown));
      splash.fall.value = clamp(pose.crown - 1, 0, 1) ** 1.6;
      if (pose.pour > 0.001) {
        // Where the juice that is poured meets the juice that is there
        const { x, y } = stream.meets();
        splashes.position.set(x, y + 0.2, 0.1);
        splashes.scale.set(0.42, 0.34 + Math.sin(time * 11) * 0.03, 0.42);
        splashes.rotation.y = time * 1.4;
      } else {
        splashes.position.set(group.position.x, group.position.y - 0.52 * pose.size, group.position.z);
        splashes.scale.setScalar(0.62 * pose.size);
        splashes.rotation.y = 0;
      }
      stream.update(time);
    },
  };
}

/** Juice running out of the tipped can, in the curve that anything falls in. */
function createStream() {
  const { material, from, speed, level, head, tail } = createPourMaterial();
  const mesh = new Mesh(new CylinderGeometry(1, 1, 1, 20, 72, true), material);
  mesh.frustumCulled = false;
  mesh.name = "Stream";
  const surface = () => {
    const { h } = stage.view;
    return h / 2 - h * 1.18 * (1 - pose.level) - 0.05;
  };
  return {
    mesh,
    /** Where it lands: the time it takes to fall that far, and how far it has drifted by then. */
    meets() {
      const down = Math.max(0, from.value.y - surface());
      const t = (speed.value.y + Math.sqrt(speed.value.y ** 2 + 2 * GRAVITY * down)) / GRAVITY;
      return { x: from.value.x + speed.value.x * t, y: surface() };
    },
    update() {
      show(mesh, pose.pour > 0.001 && pose.poured < 0.999);
      if (!mesh.visible) return;
      const { x, y, size, roll } = pose, sin = Math.sin(roll), cos = Math.cos(roll);
      // Over the lower side of the rim, whichever that is, and on along the axis of the can
      const side = roll > 0 ? -0.2 : 0.2;
      from.value.set(x + (cos * side - sin * 0.71) * size, y + (sin * side + cos * 0.71) * size, 0.03);
      speed.value.set(-sin * 0.75, cos * 0.75, 0);
      level.value = surface();
      head.value = pose.pour;
      tail.value = pose.poured;
    },
  };
}

/** The others on the wheel, and the giant slice they roll over. */
export function createWheel(kit) {
  const group = new Group();
  // The star stands in for the first juice, so its places stay empty
  const cans = [];
  for (let place = -2; place <= COUNT + 2; place++) {
    if (place % COUNT === 0) continue;
    const can = new Group(), body = kit.can(((place % COUNT) + COUNT) % COUNT);
    can.add(body);
    group.add(can);
    cans.push({ can, body, place });
  }
  const slices = { wide: createSlice(kit.noise, SLICE.wide, 1.95), tall: createSlice(kit.noise, SLICE.tall, 3.4) };
  for (const { mesh } of Object.values(slices)) {
    mesh.renderOrder = -10;
    group.add(mesh);
  }

  return {
    group,
    update(time) {
      const { wide } = stage.view;
      const hub = wide ? HUB.wide : HUB.tall;
      const away = 1 - pose.wheel * pose.risen;
      show(group, stage.place === "home" && away < 0.999);
      if (!group.visible) return;

      const spread = STEP * lerp(2.6, 1, pose.open);
      for (const { can, body, place } of cans) {
        const angle = (place - pose.turn - pose.rolled) * spread;
        const near = Math.abs(angle);
        show(can, near < 1.5);
        if (!can.visible) continue;
        const reach = hub + away * 1.6;
        const bob = Math.sin(time * 1.1 + place * 1.7) * 0.014;
        const step = stepOf(place, angle);
        can.position.set(Math.sin(angle) * reach + aside(angle), 0.35 - hub + Math.cos(angle) * (reach + bob) - away * 1.1 + step * 0.06, -near * 0.25 + step * 0.9);
        can.rotation.z = -angle;
        body.rotation.y = roundOf(place, angle) - angle * 0.5 + stage.lean.x * 0.12 + Math.sin(time * 0.6 + place) * 0.06 + away * 2;
      }

      const from = Math.floor(pose.turn), sweep = pose.turn - from;
      for (const [name, { mesh, U }] of Object.entries(slices)) {
        show(mesh, (name === "wide") === wide);
        const turned = (pose.turn + pose.rolled) * STEP + pose.slice;
        mesh.rotation.z = turned;
        mesh.position.set(0, 0.35 - hub - away * 2.2, -0.45);
        U.turn.value = turned;
        U.from.value = ((from % COUNT) + COUNT) % COUNT;
        U.to.value = (((from + 1) % COUNT) + COUNT) % COUNT;
        U.sweep.value = sweep;
        U.time.value = time;
        U.shade.value = pose.open;
      }
    },
  };
}

/**
 * Where the fruit flies to around the can, for wide and for tall screens:
 * [piece, x, y, depth, size] in shares of the view, and how it turns.
 */
const FLIGHT = [
  ["Whole", -0.4, 0.37, -0.9, 1.45], ["Half", 0.4, 0.36, -0.5, 1.3], ["Slice", -0.25, -0.36, 0.5, 1.05], ["Slice", 0.27, -0.33, 0.7, 1], ["Wedge", 0.45, -0.37, -0.3, 1.2],
  ["Wedge", -0.46, -0.35, 0.2, 1.1], ["Half", -0.17, 0.42, -1.4, 1.1], ["Whole", 0.13, -0.47, -1.2, 1.15], ["Slice", 0.19, 0.4, -1.1, 0.95], ["Leaf", -0.19, -0.26, 0.6, 0.85],
  ["Leaf", 0.22, 0.25, 0.4, 0.8], ["Leaf", 0.31, 0.45, -0.4, 1], ["Leaf", -0.29, 0.45, -0.2, 0.95], ["Leaf", -0.11, -0.42, 0.6, 0.75], ["Wedge", 0.03, 0.47, -0.9, 0.9],
];

/** Fruit that bursts out from behind the can, hangs there and drops. */
export function createFruit() {
  const group = new Group();
  const any = random(31);
  const flights = FLIGHT.map(([piece, x, y, z, size], i) => {
    const holder = new Group();
    group.add(holder);
    return { piece, holder, x, y, z, size, delay: (i % 6) * 0.05, axis: new Vector3(any() - 0.5, any() - 0.5, any() - 0.5).normalize(), pace: 0.25 + any() * 0.35, start: any() * 6 };
  });
  let shown = -1;
  const load = async (index) => {
    shown = index;
    const pieces = await fruitOf(JUICES[index].id);
    if (shown !== index) return;
    for (const { piece, holder } of flights) {
      holder.clear();
      holder.add(pieces[piece].clone());
    }
  };
  return {
    group,
    update(time) {
      if (shown !== stage.star) load(stage.star);
      show(group, pose.burst > 0.001 && pose.gone < 0.999);
      if (!group.visible) return;
      const { w, h } = stage.view;
      for (const { holder, x, y, z, size, delay, axis, pace, start } of flights) {
        const t = clamp((pose.burst - delay) / 0.72, 0, 1), far = out(t);
        const fall = clamp(pose.gone * 1.35 - delay, 0, 1);
        const away = far * (1 - z * 0.12);
        holder.position.set(
          pose.x + x * w * pose.across * away + stage.lean.x * z * -0.06,
          pose.y + y * h * pose.along * away + Math.sin(time * 0.9 + start) * 0.03 - fall * fall * h * 1.3,
          lerp(-0.5, z, far),
        );
        holder.quaternion.setFromAxisAngle(axis, start + time * pace + far * 4 + fall * 5);
        holder.scale.setScalar(size * pose.bulk * (stage.view.wide ? 1 : 0.72) * smoothstep(t, 0, 0.35));
        holder.visible = (t > 0 && fall < 1) || !stage.warmed;
      }
    },
  };
}

/** Where each cube comes to rest around the foot of the can: x, y, z and turn. */
const HEAP = [
  [-0.62, -0.62, 0.28, 0.4], [0.58, -0.64, 0.34, 1.1], [-0.2, -0.7, 0.62, 2.2], [0.2, -0.68, 0.66, 0.2], [-1.02, -0.68, -0.1, 0.9], [1.0, -0.66, -0.06, 2.6],
  [-0.5, -0.3, -0.42, 1.7], [0.52, -0.3, -0.4, 0.7], [-1.42, -0.72, 0.2, 2.9], [1.4, -0.72, 0.24, 1.4], [0.86, -0.32, -0.36, 2.0], [-0.88, -0.34, -0.38, 0.1],
];

export function createIce(kit) {
  const group = new Group(), material = createIceMaterial();
  const any = random(12);
  const cubes = HEAP.map(([x, y, z, turn], i) => {
    const cube = kit.ice[i % 3].clone();
    cube.material = material;
    cube.renderOrder = 2;
    group.add(cube);
    return { cube, x, y, z, turn, delay: (i / HEAP.length) * 0.5, tumble: new Vector3(any() * 5, any() * 5, any() * 5), size: 0.95 + any() * 0.45 };
  });
  return {
    group,
    update(time) {
      show(group, pose.ice > 0.001 && pose.melt < 0.999);
      if (!group.visible) return;
      for (const { cube, x, y, z, turn, delay, tumble, size } of cubes) {
        const t = clamp((pose.ice - delay) / 0.5, 0, 1);
        // Down like a stone, then one short bounce
        const drop = t < 0.72 ? 1 - (t / 0.72) ** 2 : -Math.sin(((t - 0.72) / 0.28) * Math.PI) * -0.045;
        const spin = (1 - out(t)) * 1;
        cube.position.set(pose.x + x * pose.size, pose.y + y * pose.size + drop * 3.1 - pose.melt * 2.6, z);
        cube.rotation.set(tumble.x * spin + 0.12, turn + tumble.y * spin + Math.sin(time * 0.4 + turn) * 0.02, tumble.z * spin + Math.sin(turn * 7) * 0.2);
        cube.scale.setScalar(size * pose.size * (stage.view.wide ? 1 : 0.86));
        cube.visible = t > 0 || !stage.warmed;
      }
    },
  };
}

/** All six side by side, to choose from. */
export function createRow(kit) {
  const group = new Group();
  const cans = JUICES.map((_, index) => {
    const can = kit.can(index);
    group.add(can);
    return { can, index, near: 0 };
  });
  return {
    group,
    update(time, delta) {
      const alone = stage.place === "juice" ? (stage.star + 1) % COUNT : -1; // on a juice's page only the next one, from below
      show(group, alone < 0 ? pose.row > 0.001 : pose.next > 0.001);
      if (!group.visible) return;
      for (const item of cans) {
        const { can, index } = item;
        can.visible = alone < 0 || index === alone || !stage.warmed;
        if (index === alone) {
          item.near = damp(item.near, stage.hover === index ? 1 : 0, 7, delta);
          const { wide, h } = stage.view, size = wide ? 1.45 : 1.2;
          can.position.set(0, -h / 2 - 1.1 + (wide ? 1.75 : 2) * pose.next + item.near * 0.12 + Math.sin(time * 1.1) * 0.012, 0);
          can.rotation.set(0.1, (1 - pose.next) * 2.4 + Math.sin(time * 0.6) * 0.08 + stage.lean.x * 0.2, item.near * -0.05);
          can.scale.setScalar(size);
          continue;
        }
        const place = rowPlace(index);
        const t = clamp(pose.row * 1.5 - index * 0.1, 0, 1), up = out(t);
        item.near = damp(item.near, stage.hover === index ? 1 : 0, 9, delta);
        const hop = stage.hop[index];
        can.position.set(place.x, place.y - (1 - up) * 2.4 + item.near * 0.07 + hop * 0.34 + Math.sin(time * 1.2 + index) * 0.008, item.near * 0.2);
        can.rotation.set(item.near * 0.06, (1 - up) * 3 + Math.sin(time * 0.6 + index) * 0.06 + stage.lean.x * 0.12 + hop * Math.PI * 2 + item.near * -0.25, item.near * -0.05);
        can.scale.set(place.size, place.size, place.size);
      }
    },
  };
}

/** Six juices afloat, in front of and behind the can. They keep apart from the pointer and drift home again. */
export function createAfloat(kit) {
  const { layers, aspect } = createPool(kit.environment);
  const group = new Group();
  layers.forEach(({ mesh }) => group.add(mesh));
  const any = random(5);
  const tone = JUICES.map(({ juice }) => new Color(juice));
  const drops = layers.flatMap(({ spots, tints }, layer) =>
    spots.map((spot, i) => {
      const big = i < 6, turn = (i / 6) * Math.PI * 2 + layer * 0.5;
      const far = big ? 0.74 + any() * 0.38 : 0.35 + any() * 0.9;
      const a = big ? turn : any() * Math.PI * 2;
      const juice = layer && !i ? 0 : (i + layer * 3) % COUNT; // the one that floods the screen is the star's own
      tints[i].copy(tone[juice]);
      return {
        spot, tint: tints[i], juice, layer, big,
        home: { x: Math.cos(a) * far, y: Math.sin(a) * far * 0.92 },
        size: big ? 0.3 + any() * 0.2 : 0.055 + any() ** 2 * 0.14,
        x: 0, y: 0, vx: 0, vy: 0, pace: 0.16 + any() * 0.22, start: any() * 40,
      };
    }),
  );
  const flood = drops[DROPS]; // the first of the front layer swells until it is all there is
  return {
    group,
    update(time, delta) {
      const { pool, flood: rising } = pose;
      show(group, pool > 0.001 || rising > 0.001);
      if (!group.visible) return;
      const { w, h, wide } = stage.view;
      const wideness = w / h;
      aspect.value = wideness;
      const { pointer } = stage;
      const step = Math.min(delta, 0.033);
      for (const drop of drops) {
        const { home, pace, start, size, spot } = drop;
        // Each on a slow path of its own, in half-heights of the screen
        const spread = wide ? wideness : Math.max(wideness, 0.62);
        const tx = (home.x + Math.sin(time * pace + start) * 0.16) * spread * 1.02, ty = home.y * (wide ? 1 : 1.05) + Math.cos(time * pace * 1.3 + start * 2) * 0.14;
        const out = pool ** 0.8;
        let ax = (tx * out - drop.x) * 5, ay = (ty * out - drop.y) * 5;
        if (pointer.live) {
          const dx = drop.x - pointer.x, dy = drop.y - pointer.y, near = Math.hypot(dx, dy) + 0.001, reach = 0.36 + size;
          if (near < reach) {
            const push = (1 - near / reach) * 26;
            ax += (dx / near) * push + pointer.vx * 5;
            ay += (dy / near) * push + pointer.vy * 5;
          }
        }
        drop.vx = (drop.vx + ax * step) * Math.exp(-step * 2.6);
        drop.vy = (drop.vy + ay * step) * Math.exp(-step * 2.6);
        drop.x += drop.vx * step;
        drop.y += drop.vy * step;
        const breathe = 1 + Math.sin(time * 0.7 + start) * 0.06;
        const shown = (size * (wide ? 1 : 0.8) * breathe * smoothstep(pool, drop.big ? 0 : 0.25, drop.big ? 0.55 : 0.9)) / SHOWN;
        spot.set(drop.x, drop.y, Math.max(shown, 0.0001), 0);
      }
      if (rising > 0.001) {
        const reach = Math.hypot(wideness, 1) * 2.4;
        const up = 0.88 * pose.size; // it begins as the juice that hangs over the open can
        flood.spot.set(lerp((pose.x - Math.sin(pose.roll) * up) / (h / 2), 0, rising), lerp((pose.y + Math.cos(pose.roll) * up) / (h / 2), 0, rising), Math.max(flood.spot.z, (rising ** 1.5 * reach) / SHOWN), 0);
        flood.tint.copy(tone[stage.star]);
      } else flood.tint.copy(tone[flood.juice]);
    },
  };
}
