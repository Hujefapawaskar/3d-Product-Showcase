import { BackSide, BoxGeometry, Color, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene } from "three/webgpu";

/** Tall white cards around the set: [x, y, z, width, height, brightness]. They are what the metal and the juice mirror. */
const CARDS = [
  [-4, 1.1, 1.2, 1, 6, 5.5],
  [4, 1, 0.62, 0.72, 6, 7.5],
  [2.4, 2, -4, 2.3, 5, 4.4],
  [0.99, 3.8, 2.2, 5, 1.35, 4.5],
  [-1.48, 0.4, -4.5, 1.2, 5, 3.7],
  [0.56, -4.2, -0.4, 5, 4, 0.63],
];

/** The photo studio the cans stand in, as light. */
export function createStudio(renderer) {
  const room = new Scene();
  room.background = new Color(0.23, 0.26, 0.31);
  room.add(new Mesh(new BoxGeometry(12, 12, 12), new MeshBasicMaterial({ color: new Color(0.27, 0.29, 0.33), side: BackSide })));
  const plane = new PlaneGeometry(1, 1);
  for (const [x, y, z, width, height, power] of CARDS) {
    const card = new Mesh(plane, new MeshBasicMaterial({ color: new Color(power, power, power) }));
    card.position.set(x, y, z);
    card.scale.set(width, height, 1);
    card.lookAt(0, 0, 0);
    room.add(card);
  }
  const maker = new PMREMGenerator(renderer);
  const { texture } = maker.fromScene(room, 0.015, 0.1, 15);
  maker.dispose();
  return texture;
}
