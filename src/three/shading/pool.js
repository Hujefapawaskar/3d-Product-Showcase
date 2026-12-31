import { Color, Mesh, MeshBasicNodeMaterial, PlaneGeometry, Vector4 } from "three/webgpu";
import { cbrt, Discard, dot, float, Fn, fwidth, If, Loop, max, mix, normalize, pmremTexture, positionGeometry, pow, reflect, screenUV, smoothstep, sqrt, uniform, uniformArray, vec2, vec3, vec4 } from "three/tsl";

export const DROPS = 16; //     in each of the two layers
const SURFACE = 0.2; //         where in the field the skin of the juice is
/** A lone drop is this much smaller than the reach of its field. */
export const SHOWN = Math.sqrt(1 - Math.cbrt(SURFACE));

/**
 * Juice afloat. Every drop spreads a soft field; where the fields add up to
 * enough there is juice, so drops that meet run together and part again, and
 * their colours with them. The height of the field gives the skin its curve,
 * and a drop by itself comes out as an exact sphere.
 *
 * One layer hangs behind the can and one in front of it.
 */
export function createPool(environment) {
  const aspect = uniform(1.6);
  const layers = [-6, 6].map((order) => {
    const spots = Array.from({ length: DROPS }, () => new Vector4(0, 0, 0.001, 0));
    const tints = Array.from({ length: DROPS }, () => new Color("#ff9709"));
    const spot = uniformArray(spots, "vec4"), tint = uniformArray(tints, "color");

    const paint = Fn(() => {
      // From -1 to 1 up the screen, and as far as that goes across it
      const p = screenUV.mul(2).sub(1).mul(vec2(aspect, -1)).toVar();
      const field = float(0).toVar(), share = float(0).toVar(), reach = float(0).toVar();
      const slope = vec2(0).toVar(), mixed = vec3(0).toVar();
      Loop(DROPS, ({ i }) => {
        const drop = spot.element(i);
        const away = p.sub(drop.xy);
        const size = drop.z.mul(drop.z);
        const left = dot(away, away).div(size).oneMinus();
        If(left.greaterThan(0), () => {
          const square = left.mul(left), weight = square.mul(left);
          field.addAssign(weight);
          slope.addAssign(away.mul(square).mul(-6).div(size));
          reach.addAssign(weight.mul(drop.z));
          // By the square of its weight, so that two juices meet along a line before they mix
          mixed.addAssign(tint.element(i).mul(weight).mul(weight));
          share.addAssign(weight.mul(weight));
        });
      });
      const soft = fwidth(field).mul(0.8).add(0.0001);
      const there = smoothstep(float(SURFACE).sub(soft), float(SURFACE).add(soft), field).toVar();
      Discard(there.lessThan(0.004));

      const colour = mixed.div(max(share, 1e-6)).toVar();
      const size = reach.div(max(field, 1e-5));
      const depth = sqrt(max(cbrt(field).sub(Math.cbrt(SURFACE)), 0.0004)).toVar();
      const lean = slope.mul(size).mul(0.1667).div(depth).div(field.pow(0.6667));
      const normal = normalize(vec3(lean.negate(), 1)).toVar();

      const facing = normal.z;
      const fresnel = pow(facing.oneMinus(), 3).mul(0.85).add(0.05);
      const mirror = pmremTexture(environment, reflect(vec3(0, 0, -1), normal), float(0.12)).rgb;
      const lamp = normalize(vec3(-0.42, 0.62, 0.72));
      const spark = pow(max(dot(normal, lamp), 0), 260).mul(1.6).add(pow(max(dot(normal, normalize(vec3(0.62, 0.1, 0.8))), 0), 90).mul(0.22));
      // Deep in the middle, bright where it is thin and where the light comes out again
      const thin = pow(facing.oneMinus(), 1.6);
      const through = pow(dot(normal.xy, vec2(0.45, -0.75)).mul(0.5).add(0.5), 3);
      const body = colour.mul(mix(float(0.92), float(1.18), normal.y.mul(0.5).add(0.5)));
      const lit = mix(body, mix(colour, vec3(1), 0.45), thin.mul(0.55).add(through.mul(0.4)).saturate());
      return vec4(lit.add(mirror.mul(fresnel)).add(spark), there.mul(0.985));
    });

    const material = new MeshBasicNodeMaterial();
    material.vertexNode = vec4(positionGeometry.xy, 0.5, 1);
    material.colorNode = paint();
    material.transparent = true;
    material.depthTest = material.depthWrite = false;
    const mesh = new Mesh(new PlaneGeometry(2, 2), material);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    mesh.name = order < 0 ? "PoolBehind" : "PoolBefore";
    return { mesh, spots, tints };
  });
  return { layers, aspect };
}
