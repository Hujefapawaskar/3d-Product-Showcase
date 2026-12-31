import { InstancedMesh, Matrix4, MeshBasicNodeMaterial, PlaneGeometry } from "three/webgpu";
import { fract, hash, instanceIndex, length, mix, positionLocal, sin, smoothstep, uniform, uv, vec2, vec3 } from "three/tsl";

const COUNT = 130, TALL = 4.4;

/** Bubbles on their way up. They live on the graphics card; only the clock is sent. */
export function createFizz() {
  const time = uniform(0), shown = uniform(0);
  const any = (n) => hash(instanceIndex.add(n * 1009));
  const size = mix(0.008, 0.042, any(4).pow(3));
  const rise = fract(any(5).add(time.mul(mix(0.035, 0.12, any(3)))));
  const sway = sin(time.mul(1.6).add(any(6).mul(40))).mul(0.05);
  const place = vec3(any(1).sub(0.5).mul(7).add(sway), rise.sub(0.5).mul(TALL), any(2).mul(-1.6).add(0.4));

  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  material.positionNode = positionLocal.mul(size).mul(smoothstep(0, 0.06, rise)).add(place);
  const d = length(uv().sub(0.5)).mul(2);
  const ring = smoothstep(1, 0.9, d).mul(smoothstep(0.5, 0.95, d).mul(0.75).add(0.12));
  const spark = smoothstep(0.26, 0.12, length(uv().sub(vec2(0.34, 0.68))).mul(2));
  material.colorNode = vec3(1);
  material.opacityNode = ring.add(spark.mul(0.8)).mul(shown).mul(smoothstep(1, 0.86, rise));

  const mesh = new InstancedMesh(new PlaneGeometry(1, 1), material, COUNT);
  const still = new Matrix4();
  for (let i = 0; i < COUNT; i++) mesh.setMatrixAt(i, still);
  mesh.frustumCulled = false;
  mesh.name = "Fizz";
  return { mesh, time, shown };
}
