/** The outline of the can as its model has it, 1000 to a can-length, with its middle at 0, 0. */
export const CAN =
  "M-258-725H258Q264-725 264-715L262-698Q252-688 254-678 262-655 278-640 290-625 290-600V612Q290 640 276 660 260 684 240 692L236 700 229 725H-229L-236 700-240 692Q-260 684-276 660-290 640-290 612V-600Q-290-625-278-640-262-655-254-678-252-688-262-698L-264-715Q-264-725-258-725Z";

/**
 * The surface of a liquid, `width` across and closed far below. It repeats after
 * `width / waves`, so it can run sideways for ever. `top` is where it lies at rest.
 */
export function surface(width, { waves = 2, height = 30, depth = 200, top = 0 } = {}) {
  const part = width / waves / 2;
  let path = `M0 ${top}`;
  for (let i = 0; i < waves * 2; i++) path += `q${part / 2} ${i % 2 ? height : -height} ${part} 0`;
  return `${path}V${top + depth}H0Z`;
}

/** A point of light with four rays, from the labels. */
export const SPARK = "M12 0Q13 11 24 12 13 13 12 24 11 13 0 12 11 11 12 0Z";
