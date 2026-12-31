import { CanvasTexture, Color, CylinderGeometry, DoubleSide, Group, LinearFilter, Mesh, MeshBasicNodeMaterial, RepeatWrapping } from "three/webgpu";
import { frontFacing, mix, select, texture, uniform, uv, vec2 } from "three/tsl";
import { pose, stage } from "./stage";

const TEXT = "Pull  ✦  Psst  ✦  Pour  ✦  ";

/** A hoop of words that turns around the open can: in front of it, and then behind. */
export function createWords() {
  const canvas = document.createElement("canvas");
  canvas.width = 3072;
  canvas.height = 256;
  const pen = canvas.getContext("2d");
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-mona") || "sans-serif";
  pen.font = `900 210px ${family}`;
  pen.fontStretch = "expanded";
  pen.textBaseline = "middle";
  pen.fillStyle = "#fff";
  const text = TEXT.toUpperCase();
  pen.scale(canvas.width / pen.measureText(text).width, 1);
  pen.fillText(text, 0, 136);
  const map = new CanvasTexture(canvas);
  map.wrapS = RepeatWrapping;
  map.minFilter = LinearFilter;
  map.generateMipmaps = false;
  map.anisotropy = 8;

  const shown = uniform(0), ink = uniform(new Color("#7d1d06")), back = uniform(new Color("#ffb52e"));
  const material = new MeshBasicNodeMaterial({ transparent: true, side: DoubleSide, alphaTest: 0.02 });
  material.colorNode = mix(back, ink, select(frontFacing, 1, 0));
  // Written on as it arrives, from one side to the other
  const at = uv();
  material.opacityNode = texture(map, vec2(at.x.mul(2), at.y)).a.mul(select(at.x.lessThan(shown), 1, 0));
  const hoop = new Mesh(new CylinderGeometry(1, 1, 0.235, 96, 1, true), material);
  const group = new Group();
  group.add(hoop);
  return {
    group,
    update(time) {
      group.visible = pose.words > 0.001 || !stage.warmed;
      if (!group.visible) return;
      shown.value = pose.words * 1.02;
      hoop.rotation.y = time * -0.35 - pose.words * 2;
      // Around the juice, once that has come out of the can
      const up = 0.74 * pose.size;
      group.position.set(pose.x - Math.sin(pose.roll) * up, pose.y + Math.cos(pose.roll) * up, pose.z);
      group.rotation.set(0.2, 0, pose.roll, "ZXY");
      group.scale.setScalar(pose.size * 0.78);
    },
  };
}
