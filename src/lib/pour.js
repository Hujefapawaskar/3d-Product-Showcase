/** The juice that fills the screen between two pages. The component registers; navigation calls it. */
let pour = null;
export const setPour = (api) => (pour = api);
export const fillPage = (juice) => pour?.fill(juice) ?? Promise.resolve();
/** Full at once, for a page that is changing already. */
export const shutPage = (juice) => pour?.shut(juice);
export const drainPage = () => pour?.drain() ?? Promise.resolve();
