// Each pair is [common word, impostor word]. One is picked at random per
// round to be "the word everyone gets" and the other goes to the impostor —
// which one plays which role is randomized too.
const WORD_PAIRS = [
  ["Pizza", "Burger"],
  ["Coffee", "Tea"],
  ["Beach", "Desert"],
  ["Dog", "Wolf"],
  ["Doctor", "Nurse"],
  ["Guitar", "Violin"],
  ["Summer", "Spring"],
  ["River", "Lake"],
  ["Batman", "Superman"],
  ["Laptop", "Tablet"],
  ["Football", "Rugby"],
  ["Cake", "Pie"],
  ["Train", "Subway"],
  ["Mountain", "Hill"],
  ["Painter", "Sculptor"],
  ["Castle", "Palace"],
  ["Shark", "Dolphin"],
  ["Pirate", "Ninja"],
  ["Volcano", "Earthquake"],
  ["Library", "Bookstore"],
  ["Snow", "Rain"],
  ["Robot", "Alien"],
  ["Pancake", "Waffle"],
  ["Forest", "Jungle"],
  ["Wizard", "Witch"],
  ["Airport", "Train Station"],
  ["Soccer", "Basketball"],
  ["Ice Cream", "Frozen Yogurt"],
  ["Tiger", "Lion"],
  ["Email", "Text Message"],
];

function pickRoundWords() {
  const pair = WORD_PAIRS[Math.floor(Math.random() * WORD_PAIRS.length)];
  return Math.random() < 0.5 ? [pair[0], pair[1]] : [pair[1], pair[0]];
}
