"use client";

import { useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Group, MathUtils, Vector3 } from "three/webgpu";
import { JUICES } from "@/data/juices";
import { getStore, put } from "@/lib/store";
import Pace from "./Pace";
import { fruitOf, labelOf, loadKit } from "./kit";
import { createAfloat, createFruit, createIce, createRow, createStar, createWheel } from "./parts";
import { createFizz } from "./shading/fizz";
import { isWide, onTop, pins, pose, stage, viewHeight } from "./stage";
import { createWords } from "./words";

const LENS = 28;
const spot = new Vector3();

const prepared = new Map();
/** Fetches the label and the fruit of a juice and hands both to the graphics card, so that they can appear without a hitch. */
function prepareJuice(gl, scene, camera, index) {
  if (!prepared.has(index))
    prepared.set(
      index,
      (async () => {
        const { id } = JUICES[index];
        const [label, pieces] = await Promise.all([labelOf(id), fruitOf(id)]);
        gl.initTexture(label);
        const set = new Group();
        set.add(...Object.values(pieces).map((piece) => piece.clone()));
        await gl.compileAsync(set, camera, scene);
      })().catch((error) => console.warn("A juice could not be made ready", error)),
    );
  return prepared.get(index);
}

/** Builds the set, moves everything on it once a frame and takes the picture. */
export default function World({ quality }) {
  const { gl, scene, camera } = useThree();
  const [set, setSet] = useState(null);

  useEffect(() => {
    let live = true;
    const { set: tell } = getStore();
    (async () => {
      const kit = await loadKit(gl, { quality, star: JUICES[stage.star] }, (share) => live && tell({ loaded: share * 0.8 }));
      if (!live) return;
      await document.fonts.ready; // the slice and the hoop have words on them
      scene.environment = kit.environment;
      scene.environmentIntensity = 0.85;
      const root = new Group();
      const star = createStar(kit);
      const parts = [createWheel(kit), star, createFruit(), createIce(kit), createRow(kit), createWords(), createAfloat(kit)];
      const fizz = createFizz();
      for (const { group } of parts) root.add(group);
      root.add(star.splashes, star.stream, fizz.mesh);
      setSet({ root, parts, fizz, star });
    })().catch((error) => {
      console.error("The scene could not be built", error);
      tell({ failed: true, loaded: 1, ready: true });
    });
    return () => (live = false);
  }, [gl, scene, quality]);

  /**
   * Behind the opening screen everything there is gets drawn once, in view or
   * not, so that nothing has to be compiled or sent while the film is running.
   */
  useEffect(() => {
    if (!set) return;
    let live = true;
    const { set: tell } = getStore();
    const frame = () => new Promise(requestAnimationFrame);
    (async () => {
      const kept = [];
      set.root.traverse((object) => object.isMesh && object.frustumCulled && kept.push(object));
      kept.forEach((object) => (object.frustumCulled = false));
      await frame();
      await gl.compileAsync(scene, camera).catch(() => {});
      if (!live) return;
      tell({ loaded: 0.92 });
      for (let i = 0; i < 3; i++) await frame();
      await gl.backend.device?.queue?.onSubmittedWorkDone?.();
      kept.forEach((object) => (object.frustumCulled = true));
      stage.warmed = true;
      prepared.set(stage.star, Promise.resolve()); // the first can and its fruit were among it
      await frame();
      stage.prepare = (index) => prepareJuice(gl, scene, camera, index);
      if (live) tell({ loaded: 1, ready: true });
    })();
    return () => (live = false);
  }, [set, gl, scene, camera]);

  useFrame(({ size, clock }, passed) => {
    if (!set) return;
    const delta = Math.min(passed, 0.05), time = clock.elapsedTime;
    const aspect = size.width / size.height, h = viewHeight(aspect) / pose.zoom;
    Object.assign(stage.view, { h, w: h * aspect, wide: isWide(aspect), px: size.height / h });

    const { lean } = stage;
    camera.fov = LENS;
    camera.aspect = aspect;
    camera.near = 0.5;
    camera.far = 30;
    camera.position.set(lean.x * 0.12, lean.y * -0.08, h / 2 / Math.tan(MathUtils.degToRad(LENS / 2)));
    camera.lookAt(0, 0, -0.4);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    for (const part of set.parts) part.update(time, delta);
    set.fizz.mesh.visible = pose.fizz > 0.001 || !stage.warmed;
    set.fizz.time.value = time;
    set.fizz.shown.value = pose.fizz;

    if (stage.place === "home") {
      const top = onTop();
      if (top !== stage.flavour) {
        stage.flavour = top;
        put("flavour", top);
      }
    }
    for (const { point, place } of pins.values()) {
      const { x, y, z } = point();
      spot.set(x, y, z).project(camera);
      place(((spot.x + 1) / 2) * size.width, ((1 - spot.y) / 2) * size.height);
    }
    gl.render(scene, camera);
  }, 1);

  if (!set) return null;
  return (
    <>
      <primitive object={set.root} />
      <Pace quality={quality} />
      <directionalLight position={[-4, 5, 5]} color="#fff4db" intensity={1.72} />
      <directionalLight position={[5, 3, -3]} color="#fff7ed" intensity={1.68} />
      <directionalLight position={[3, 1, 4]} color="#fff9ed" intensity={0.65} />
      <hemisphereLight args={["#fffcf7", "#ffdcac", 0.48]} />
    </>
  );
}
