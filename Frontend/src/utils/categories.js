// Keep this list the same as MAIN_CATEGORIES in the backend saree.model.js
const WORDS = {
  Sarees: ["saree", "sarees"],
  "Suit Dupatta": ["suit", "suits"],
  Kurti: ["kurti", "kurtis"],
  Handicrafts: ["item", "items"],
  "Kurta Pajama": ["set", "sets"],
  Sherwani: ["sherwani", "sherwanis"],
  Lehenga: ["lehenga", "lehengas"],
  Fabrics: ["fabric", "fabrics"],
};

export const MAIN_CATEGORIES = Object.keys(WORDS);

// countLabel(4, "Suit Dupatta") -> "4 suits"
export function countLabel(count, main) {
  const [one, many] = WORDS[main] || ["product", "products"];
  return `${count} ${count === 1 ? one : many}`;
}