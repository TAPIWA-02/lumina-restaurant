// All restaurant copy lives here. The menu and opening hours are sample
// content: replace them with the real ones.

export const restaurant = {
  name: "Lumina",
  tagline: "Seasonal cooking by candlelight",
  description:
    "Lumina is a dining room built around the season, the open fire and an unhurried table.",
};

export const menu = [
  {
    course: "To begin",
    dishes: [
      { name: "Fire-roasted beetroot", detail: "whipped goat's curd, hazelnut, sorrel" },
      { name: "Cured line fish", detail: "green apple, cucumber, dill oil" },
      { name: "Charred leek", detail: "brown butter, aged cheese, chive" },
    ],
  },
  {
    course: "Mains",
    dishes: [
      { name: "Coal-grilled sirloin", detail: "smoked marrow, shallot, red wine jus" },
      { name: "Butter-basted kingklip", detail: "fennel, citrus, caper leaf" },
      { name: "Wild mushroom risotto", detail: "thyme, parmesan, truffle oil" },
    ],
  },
  {
    course: "To finish",
    dishes: [
      { name: "Dark chocolate torte", detail: "sea salt, crème fraîche" },
      { name: "Burnt honey tart", detail: "poached pear, thyme" },
      { name: "Cheese board", detail: "preserves, seed crackers" },
    ],
  },
];

export const hours = [
  { days: "Tuesday to Thursday", time: "17:30 – 22:00" },
  { days: "Friday and Saturday", time: "17:30 – 23:00" },
  { days: "Sunday", time: "12:00 – 16:00" },
  { days: "Monday", time: "Closed" },
];
