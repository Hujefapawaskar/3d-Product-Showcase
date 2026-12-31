import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

/** Things the interface needs to know about. Per-frame values live in three/stage.js. */
export const useStore = create((set) => ({
  loaded: 0, //        0 to 1 while models and shaders are prepared
  ready: false, //     the scene can be shown
  entered: false, //   the opening is under way: the page may come in, on its cues
  opened: false, //    the opening is over: the page can be scrolled
  arrived: null, //    the address of the page that has been let onto the screen
  begun: false, //     the visitor has scrolled, and needs no more telling how
  failed: false, //    no WebGPU and no WebGL2: pictures stand in for the scene
  menu: false,
  chapters: [], //     those of the open page, for the header: { id, name, at, length }, in screens
  flavour: 0, //       which juice the page is dressed in, an index into JUICES
  tone: "dark", //     the ink over the scene: dark on pale, light on deep colours
  band: null, //       the tone of an opaque section under the header, if there is one
  hint: null, //       what the pointer says beside a can
  box: [], //          the juices in the visitor's six-pack, by id
  set,
}));

export const getStore = useStore.getState;

/** Reads several things at once, and renders again only when one of those has changed. */
export const usePick = (...names) => useStore(useShallow((state) => Object.fromEntries(names.map((name) => [name, state[name]]))));

/** Changes something only if it is different, so that nothing hears of it for no reason. */
export function put(name, value) {
  if (getStore()[name] !== value) getStore().set({ [name]: value });
}

/** What the pointer says while it is over an element, spread onto that element. */
export const says = (words) => ({ onPointerEnter: ({ pointerType }) => pointerType === "mouse" && put("hint", words), onPointerLeave: () => put("hint", null) });
