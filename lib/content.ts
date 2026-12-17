// All restaurant copy lives here. The menu, prices and street address are
// sample content: replace them with the real ones. Opening hours live in
// lib/booking.ts because the booking form uses them too.

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://lumina-restaurant-delta.vercel.app";

export const restaurant = {
  name: "Lumina",
  tagline: "Seasonal cooking by candlelight",
  description:
    "Lumina is a dining room built around the season, the open fire and an unhurried table.",
};

const phoneDigits = "263776706186";

export const contact = {
  address: ["Harare", "Zimbabwe"],
  phone: "+263 77 670 6186",
  phoneHref: `tel:+${phoneDigits}`,
  mapUrl: "https://maps.google.com/?q=Harare,+Zimbabwe",
};

/** A WhatsApp chat link with a ready-written first message. */
export const whatsapp = (message = `Hello ${restaurant.name}, I'd like to make an enquiry.`) =>
  `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`;

export const dietary = {
  V: "Vegetarian",
  VG: "Vegan on request",
  GF: "Gluten free",
} as const;

export type Tag = keyof typeof dietary;
export type Dish = { name: string; detail: string; price: number; tags?: Tag[] };
export type Course = { course: string; dishes: Dish[] };

export const currency = "$";

export const menu: Course[] = [
  {
    course: "To begin",
    dishes: [
      { name: "Fire-roasted beetroot", detail: "whipped goat's curd, hazelnut, sorrel", price: 9, tags: ["V", "GF"] },
      { name: "Cured Kariba bream", detail: "green apple, cucumber, dill oil", price: 12, tags: ["GF"] },
      { name: "Charred leek", detail: "brown butter, aged cheese, chive", price: 8, tags: ["V"] },
    ],
  },
  {
    course: "Mains",
    dishes: [
      { name: "Coal-grilled sirloin", detail: "smoked marrow, shallot, red wine jus", price: 26, tags: ["GF"] },
      { name: "Butter-basted bream", detail: "fennel, citrus, caper leaf", price: 22, tags: ["GF"] },
      { name: "Wild mushroom risotto", detail: "thyme, parmesan, truffle oil", price: 18, tags: ["V", "VG", "GF"] },
    ],
  },
  {
    course: "To finish",
    dishes: [
      { name: "Dark chocolate torte", detail: "sea salt, crème fraîche", price: 8, tags: ["V", "GF"] },
      { name: "Burnt honey tart", detail: "poached pear, thyme", price: 7, tags: ["V"] },
      { name: "Cheese board", detail: "preserves, seed crackers", price: 14, tags: ["V"] },
    ],
  },
];

export const experiences = [
  {
    title: "Private dining",
    detail: "Take the whole room for up to 40 guests, or the cellar table for 12. Set menus and wine pairings planned with you.",
    cta: "Enquire on WhatsApp",
    message: "Hello Lumina, I'd like to ask about private dining.",
  },
  {
    title: "Celebrations",
    detail: "Anniversaries, birthdays, a question you've been waiting to ask. Tell us the occasion and we'll set the table for it.",
    cta: "Plan an occasion",
    message: "Hello Lumina, I'd like to plan a special occasion.",
  },
  {
    title: "Gift vouchers",
    detail: "A dinner for two or any amount you choose, sent digitally or as a printed card. Valid for twelve months.",
    cta: "Order a voucher",
    message: "Hello Lumina, I'd like to order a gift voucher.",
  },
];

/** The tasting menu served at the chef's table. Sample courses and prices. */
export const tasting = {
  seats: 6,
  nights: "Friday and Saturday",
  time: "19:00",
  price: 85,
  pairing: 55,
  courses: [
    { name: "Ember", detail: "wood-fired bread, cultured butter, smoked salt" },
    { name: "River", detail: "cured Kariba bream, green apple, dill" },
    { name: "Garden", detail: "coal-roasted beetroot, goat's curd, sorrel" },
    { name: "Forest", detail: "wild mushrooms, egg yolk, thyme" },
    { name: "Fire", detail: "aged sirloin, bone marrow, red wine" },
    { name: "Orchard", detail: "poached pear, burnt honey, crème fraîche" },
    { name: "Embers", detail: "dark chocolate, sea salt, a last pour" },
  ],
};

export const houseNotes = [
  { label: "Dress", value: "Smart elegant" },
  { label: "Arrival", value: "Tables are held for 15 minutes" },
  { label: "Allergies", value: "Tell us when you book" },
];

export const nav = [
  { href: "#about", label: "About" },
  { href: "#menu", label: "Menu" },
  { href: "#chefs-table", label: "Chef's Table" },
  { href: "#cellar", label: "Cellar" },
  { href: "#experiences", label: "Experiences" },
  { href: "#visit", label: "Visit" },
  { href: "#reserve", label: "Reserve" },
];
