import { Color, ImageBitmapLoader, LoadingManager, MeshPhysicalNodeMaterial, SRGBColorSpace, Texture } from "three/webgpu";
import { mix, smoothstep, texture, uniform, uv, vec2, vec3 } from "three/tsl";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { JUICES } from "@/data/juices";
import { createBody } from "./shading/liquid";
import { createNoise } from "./shading/noise";
import { createStudio } from "./studio";

const manager = new LoadingManager();
const models = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);
const pictures = new ImageBitmapLoader(manager).setOptions({ imageOrientation: "none", premultiplyAlpha: "none", colorSpaceConversion: "none" });

const model = async (name) => (await models.loadAsync(`/models/${name}.glb`)).scene;

async function label(id, size) {
  const map = new Texture(await pictures.loadAsync(`/labels/${id}-${size}.webp`));
  map.flipY = false;
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  map.needsUpdate = true;
  return map;
}

const sharp = new Map();
let finest = 2048;
/** The label for the star, as fine as this screen can show. Each is fetched once. */
export function labelOf(id) {
  if (!sharp.has(id)) sharp.set(id, label(id, finest));
  return sharp.get(id);
}

const fruit = new Map();
/** The pieces of a fruit by name: Whole, Half, Slice, Wedge and Leaf. */
export function fruitOf(id) {
  if (!fruit.has(id)) fruit.set(id, model(`fruit/${id}`).then((scene) => Object.fromEntries(scene.children.map((piece) => [piece.name, piece]))));
  return fruit.get(id);
}

/** Printed metal. `frost` lets ice creep over it from both ends. */
export function createPrint(map, noise) {
  const material = new MeshPhysicalNodeMaterial({ roughness: 0.317, metalness: 0.14, clearcoat: 0.29, clearcoatRoughness: 0.12 });
  const print = texture(map);
  if (!noise) {
    material.colorNode = print.rgb;
    return { material, print };
  }
  const frost = uniform(0);
  const at = uv();
  const crystals = texture(noise, at.mul(vec2(5, 4))).r.mul(0.6).add(texture(noise, at.mul(vec2(17, 13))).a.mul(0.4));
  const ends = smoothstep(0.17, 0, at.y).mul(0.62).max(smoothstep(0.7, 1, at.y).mul(0.72)).add(0.1);
  const ice = smoothstep(0.56, 0.98, crystals.add(ends).mul(frost)).mul(0.8);
  material.colorNode = mix(print.rgb, vec3(0.87, 0.95, 1), ice);
  material.roughnessNode = mix(0.317, 0.7, ice);
  return { material, print, frost };
}

/** The colour of a pull tab: the deep shade of its juice. */
const tabColour = ({ deep }) => new Color(deep);

/** Everything the site draws, loaded and dressed; the can and the fruit of `star` first. `onLoad` hears how much has arrived, from 0 to 1. */
export async function loadKit(renderer, { quality, star: { id: first } }, onLoad) {
  finest = quality.label;
  manager.onProgress = (_, done, total) => onLoad(done / Math.max(total, 14));
  const noise = createNoise();
  const environment = createStudio(renderer);
  const [hero, lite, ribbon, splash, ice, worn, ...labels] = await Promise.all([
    model("can-hero"),
    model("can-lite"),
    model("juice/swirl"),
    model("juice/crown"),
    model("ice"),
    labelOf(first),
    ...JUICES.map(({ id }) => label(id, 1024)),
    fruitOf(first),
  ]);
  labels.pop(); // the fruit is kept by fruitOf

  const prints = labels.map((map) => createPrint(map).material);
  const tabs = JUICES.map((juice) => new MeshPhysicalNodeMaterial({ color: tabColour(juice), roughness: 0.27, metalness: 0.65, clearcoat: 0.5 }));
  const star = createPrint(worn, noise);
  hero.traverse((part) => {
    if (!part.isMesh) return;
    if (part.material.name === "Print") part.material = star.material;
    if (part.material.name === "Blend") part.material = createBody();
  });

  return {
    noise,
    environment,
    hero,
    star,
    ribbon: ribbon.getObjectByName("Swirl"),
    splash: splash.getObjectByName("Crown"),
    ice: ["Ice1", "Ice2", "Ice3"].map((name) => ice.getObjectByName(name)),
    /** One more can of a flavour, in the plain model. */
    can(index) {
      const can = lite.clone();
      can.traverse((part) => {
        if (part.name === "Artwork") part.material = prints[index];
        if (part.name === "Tab") part.material = tabs[index];
      });
      return can;
    },
    tabColour: (index) => tabColour(JUICES[index]),
  };
}
