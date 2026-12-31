/**
 * The six juices, in the order they stand on the wheel: round the rainbow, so
 * that every turn is a short step in colour. The rest of the site reads from
 * here; a juice added or taken out needs nothing else but its files in public/.
 *
 * Colours: `juice` is the liquid, `top` and `deep` its light and its shade,
 * `dark` the ink on it, `light` what is written on that ink, `tint` the page.
 * `halves` is the name as it parts around the can, or into two lines.
 */
export const JUICES = [
  {
    id: "orange",
    no: "02",
    name: "Orange",
    halves: ["Ora", "nge"],
    tag: "Sunny & zesty",
    note: "Sweet orange up front, with a bright citrus finish.",
    line: "Morning, but loud.",
    story: "This one walks in first and opens the curtains. Round and sweet to begin with, then a clean snap of peel that makes you go back for more.",
    taste: { sweet: 4, sharp: 3, fizz: 4 },
    serve: ["Over one big ice cube", "With a strip of its own peel", "Before anyone else is up"],
    juice: "#ff9709", top: "#ffbd25", deep: "#f34a16", dark: "#7d1d06", light: "#ffe478", tint: "#fff1cf",
  },
  {
    id: "watermelon",
    no: "03",
    name: "Watermelon",
    halves: ["Water", "melon"],
    tag: "Soft & juicy",
    note: "A light watermelon note with a crisp, refreshing finish.",
    line: "A garden hose in July.",
    story: "The easy one. It tastes like the cold middle of the slice, the part everybody fights for, and it leaves before it gets too sweet.",
    taste: { sweet: 4, sharp: 2, fizz: 3 },
    serve: ["In the tallest glass you own", "With mint and a pinch of salt", "Feet in the water"],
    juice: "#fa3b54", top: "#ff9c92", deep: "#e0214f", dark: "#6b0e2b", light: "#ffd5b6", tint: "#ffe6df",
  },
  {
    id: "dragonfruit",
    no: "05",
    name: "Dragonfruit",
    halves: ["Dragon", "fruit"],
    tag: "Bright & floral",
    note: "Soft dragonfruit and a floral lift, pink from start to finish.",
    line: "Looks fierce. Is lovely.",
    story: "All that armour, and inside it is gentle: a little pear, a little rose, a lot of pink. The bubbles do the shouting for it.",
    taste: { sweet: 3, sharp: 2, fizz: 5 },
    serve: ["In something with a stem", "With a slice of lime", "While getting ready"],
    juice: "#fa308d", top: "#ff85bc", deep: "#c51469", dark: "#590a4f", light: "#ffd3e2", tint: "#ffe3ef",
  },
  {
    id: "blueberry",
    no: "06",
    name: "Blueberry",
    halves: ["Blue", "berry"],
    tag: "Dark & mellow",
    note: "Ripe blueberry with a deep, rounded, slightly wild finish.",
    line: "The late one.",
    story: "Slower than the others and in no hurry about it. Ripe berries first, then something of the forest floor, then a last quiet fizz.",
    taste: { sweet: 3, sharp: 3, fizz: 2 },
    serve: ["Straight from the can", "With a sprig of thyme", "Long after sunset"],
    juice: "#6861e5", top: "#979aff", deep: "#4d36c2", dark: "#171554", light: "#d5daff", tint: "#e8e8ff",
  },
  {
    id: "kiwi",
    no: "01",
    name: "Kiwi",
    halves: ["Ki", "wi"],
    tag: "Tart & bright",
    note: "A sharp kiwi opening with a mellow green finish.",
    line: "Small, furry, fearless.",
    story: "It starts with a wink and a pucker, then turns round and mellow, green all the way down. The sharpest of the six and proud of it.",
    taste: { sweet: 2, sharp: 5, fizz: 4 },
    serve: ["So cold it hurts a little", "With cucumber, really", "Right after a run"],
    juice: "#a3d119", top: "#b9e844", deep: "#468923", dark: "#0a4636", light: "#edff8b", tint: "#f1fad0",
  },
  {
    id: "lemon",
    no: "04",
    name: "Lemon",
    halves: ["Lem", "on"],
    tag: "Sharp & sparkling",
    note: "Clean lemon with a lively bite and a long, cool finish.",
    line: "Wakes the whole room.",
    story: "No sugar coat and no small talk. A clean yellow bite that sits up straight, then a long cool finish that makes everything else taste better.",
    taste: { sweet: 2, sharp: 5, fizz: 5 },
    serve: ["With crushed ice", "Next to something fried", "When the day needs a restart"],
    juice: "#ffdc20", top: "#ffef66", deep: "#f2ab0a", dark: "#14502a", light: "#fff7ac", tint: "#fffad2",
  },
];

export const COUNT = JUICES.length;
export const indexOf = (id) => JUICES.findIndex((juice) => juice.id === id);
/** The juice at a place on the wheel, which goes round for ever. */
export const juiceAt = (place) => JUICES[((place % COUNT) + COUNT) % COUNT];
