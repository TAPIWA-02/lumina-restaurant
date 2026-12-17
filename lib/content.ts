// All restaurant copy lives here. The menu, prices and contact details are
// sample content: replace them with the real ones. Opening hours live in
// lib/booking.ts because the booking form uses them too.

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://lumina-restaurant-delta.vercel.app";

export const restaurant = {
  name: "Lumina",
  tagline: "Seasonal cooking by candlelight",
  description:
    "Lumina is a dining room built around the season, the open fire and an unhurried table.",
};

export const contact = {
  address: ["12 Ember Lane", "City Centre"],
  phone: "+27 00 000 0000",
  email: "hello@lumina.example",
  mapUrl: "https://maps.google.com/?q=12+Ember+Lane",
};

export const dietary = {
  V: "Vegetarian",
  VG: "Vegan on request",
  GF: "Gluten free",
} as const;

type Tag = keyof typeof dietary;
type Dish = { name: string; detail: string; price: number; tags?: Tag[] };

export const menu: { course: string; dishes: Dish[] }[] = [
  {
    course: "To begin",
    dishes: [
      { name: "Fire-roasted beetroot", detail: "whipped goat's curd, hazelnut, sorrel", price: 145, tags: ["V", "GF"] },
      { name: "Cured line fish", detail: "green apple, cucumber, dill oil", price: 165, tags: ["GF"] },
      { name: "Charred leek", detail: "brown butter, aged cheese, chive", price: 125, tags: ["V"] },
    ],
  },
  {
    course: "Mains",
    dishes: [
      { name: "Coal-grilled sirloin", detail: "smoked marrow, shallot, red wine jus", price: 325, tags: ["GF"] },
      { name: "Butter-basted kingklip", detail: "fennel, citrus, caper leaf", price: 295, tags: ["GF"] },
      { name: "Wild mushroom risotto", detail: "thyme, parmesan, truffle oil", price: 235, tags: ["V", "VG", "GF"] },
    ],
  },
  {
    course: "To finish",
    dishes: [
      { name: "Dark chocolate torte", detail: "sea salt, crème fraîche", price: 110, tags: ["V", "GF"] },
      { name: "Burnt honey tart", detail: "poached pear, thyme", price: 105, tags: ["V"] },
      { name: "Cheese board", detail: "preserves, seed crackers", price: 185, tags: ["V"] },
    ],
  },
];

export const currency = "R";

export const experiences = [
  {
    title: "Private dining",
    detail: "Take the whole room for up to 40 guests, or the cellar table for 12. Set menus and wine pairings planned with you.",
    cta: "Enquire",
    subject: "Private dining enquiry",
  },
  {
    title: "Chef's table",
    detail: "Six seats at the pass on Friday and Saturday nights. A tasting menu cooked in front of you, course by course.",
    cta: "Ask about dates",
    subject: "Chef's table enquiry",
  },
  {
    title: "Gift vouchers",
    detail: "A dinner for two or any amount you choose, sent by email or as a printed card. Valid for twelve months.",
    cta: "Order a voucher",
    subject: "Gift voucher order",
  },
];

export const nav = [
  { href: "#about", label: "About" },
  { href: "#menu", label: "Menu" },
  { href: "#experiences", label: "Experiences" },
  { href: "#visit", label: "Visit" },
  { href: "#reserve", label: "Reserve" },
];
