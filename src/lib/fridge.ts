export type Category = "Dairy" | "Vegetables" | "Bakery" | "Leftovers" | "Fruit" | "Other";
export type Food = {
  id: string;
  name: string;
  category: Category;
  expires: string;
  cost: number;
  quantity: string;
  emoji: string;
};
export type FridgeState = { items: Food[]; saved: number; wasted: number; used: number };
export type Preset = {
  name: string;
  days: number;
  cost: number;
  category: Category;
  quantity: string;
  emoji: string;
};
export const STORAGE_KEY = "fridgemate-v1";
export const presets: Preset[] = [
  { name: "Milk", days: 3, cost: 60, category: "Dairy", quantity: "1 litre", emoji: "🥛" },
  { name: "Curd", days: 4, cost: 40, category: "Dairy", quantity: "500 g", emoji: "🥣" },
  {
    name: "Coriander",
    days: 3,
    cost: 20,
    category: "Vegetables",
    quantity: "1 bunch",
    emoji: "🌿",
  },
  { name: "Bread", days: 4, cost: 45, category: "Bakery", quantity: "1 loaf", emoji: "🍞" },
  { name: "Tomatoes", days: 5, cost: 40, category: "Vegetables", quantity: "500 g", emoji: "🍅" },
  { name: "Paneer", days: 3, cost: 90, category: "Dairy", quantity: "200 g", emoji: "🧀" },
  {
    name: "Leftover Curry",
    days: 2,
    cost: 80,
    category: "Leftovers",
    quantity: "1 bowl",
    emoji: "🍲",
  },
];
export function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function daysLeft(food: Food, now = new Date()) {
  const [y, m, d] = food.expires.split("-").map(Number);
  if (y === undefined || m === undefined || d === undefined) return 0;
  return Math.round(
    (Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000,
  );
}
export function urgency(days: number) {
  return days < 0 ? "expired" : days <= 1 ? "today" : days <= 3 ? "soon" : "fresh";
}
export function makeFood(preset: Preset, now = new Date()): Food {
  const expiry = new Date(now);
  expiry.setDate(expiry.getDate() + preset.days);
  return {
    id: crypto.randomUUID(),
    name: preset.name,
    cost: preset.cost,
    category: preset.category,
    quantity: preset.quantity,
    emoji: preset.emoji,
    expires: dateKey(expiry),
  };
}
export function demoState(now = new Date()): FridgeState {
  const demo: Preset[] = [
    { name: "Milk", days: 0, cost: 60, category: "Dairy", quantity: "1 litre", emoji: "🥛" },
    {
      name: "Coriander",
      days: 1,
      cost: 20,
      category: "Vegetables",
      quantity: "1 bunch",
      emoji: "🌿",
    },
    { name: "Paneer", days: 2, cost: 90, category: "Dairy", quantity: "200 g", emoji: "🧀" },
    { name: "Tomatoes", days: 4, cost: 40, category: "Vegetables", quantity: "500 g", emoji: "🍅" },
    {
      name: "Leftover Dal",
      days: 0,
      cost: 50,
      category: "Leftovers",
      quantity: "1 bowl",
      emoji: "🍲",
    },
  ];
  return { items: demo.map((p) => makeFood(p, now)), saved: 0, wasted: 0, used: 0 };
}
export function completeFood(
  state: FridgeState,
  id: string,
  action: "used" | "wasted",
): FridgeState {
  const food = state.items.find((item) => item.id === id);
  if (!food) return state;
  return {
    items: state.items.filter((item) => item.id !== id),
    saved: state.saved + (action === "used" ? food.cost : 0),
    wasted: state.wasted + (action === "wasted" ? food.cost : 0),
    used: state.used + (action === "used" ? 1 : 0),
  };
}
export function parseReceipt(text: string): { presets: Preset[]; skipped: string[] } {
  const results: Preset[] = [];
  const skipped: string[] = [];
  for (const raw of text
    .split(/[,\n;]+/)
    .map((s) => s.trim())
    .filter(Boolean)) {
    const lower = raw.toLowerCase();
    const found = presets.find(
      (p) =>
        lower.includes(p.name.toLowerCase()) ||
        (p.name === "Coriander" && /dhaniya|cilantro/.test(lower)) ||
        (p.name === "Curd" && /yogurt|dahi/.test(lower)) ||
        (p.name === "Tomatoes" && /tomato/.test(lower)),
    );
    if (found) {
      const quantity = raw.replace(new RegExp(found.name, "i"), "").trim();
      results.push({ ...found, quantity: quantity || found.quantity });
    } else skipped.push(raw);
  }
  return { presets: results, skipped };
}
export function validState(value: unknown): value is FridgeState {
  if (!value || typeof value !== "object") return false;
  const s = value as FridgeState;
  return (
    Number.isFinite(s.saved) &&
    s.saved >= 0 &&
    Number.isFinite(s.wasted) &&
    s.wasted >= 0 &&
    Number.isFinite(s.used) &&
    Array.isArray(s.items) &&
    s.items.every(
      (i) =>
        typeof i.id === "string" &&
        typeof i.name === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(i.expires) &&
        Number.isFinite(i.cost) &&
        i.cost >= 0 &&
        typeof i.quantity === "string" &&
        typeof i.emoji === "string",
    )
  );
}
export type Recipe = {
  title: string;
  minutes: number;
  ingredients: string[];
  pantry: string[];
  steps: string[];
};
export function fallbackRecipes(items: Food[]): Recipe[] {
  const urgent = items.filter((i) => daysLeft(i) >= 0 && daysLeft(i) <= 3);
  if (!urgent.length) return [];
  const milk = urgent.filter((i) => /milk/i.test(i.name));
  const savory = urgent.filter((i) => !/milk|curd|fruit/i.test(i.name));
  const dairy = urgent.filter((i) => /curd/i.test(i.name));
  const base = savory.length ? savory : urgent;
  const names = base.map((i) => i.name);
  const dal = base.some((i) => /dal/i.test(i.name));
  const paneer = base.some((i) => /paneer/i.test(i.name));
  return [
    {
      title: paneer
        ? "Quick paneer & coriander skillet"
        : dal
          ? "Comforting dal rice bowl"
          : "Quick fridge-fresh skillet",
      minutes: 15,
      ingredients: names,
      pantry: ["Oil", "Cumin", "Salt", "Cooked rice"],
      steps: [
        "Heat a little oil and cumin in a pan.",
        `Add ${names.join(", ")}. Chop vegetables and paneer first; stir in leftovers last.`,
        "Cook until vegetables are tender and any leftovers are steaming hot throughout. Season and serve with rice.",
      ],
    },
    {
      title: dal ? "Leftover dal chilla" : "Golden savoury pancakes",
      minutes: 20,
      ingredients: [...names, ...dairy.map((i) => i.name)],
      pantry: ["Besan", "Water", "Salt", "Oil"],
      steps: [
        `Finely chop ${names.join(", ")}; mash any dal or paneer.`,
        "Mix with besan, a little water, and salt into a thick pancake batter. Stir in curd if listed.",
        "Spread small portions in a lightly oiled pan. Cook both sides until golden and hot throughout.",
      ],
    },
    milk.length
      ? {
          title: "Creamy milk & oat porridge",
          minutes: 10,
          ingredients: milk.map((i) => i.name),
          pantry: ["Oats", "Jaggery", "Cardamom"],
          steps: [
            `Bring ${milk.map((i) => i.name).join(", ")} to a gentle simmer.`,
            "Add oats and cook for 5–7 minutes, stirring, until creamy.",
            "Finish with a little jaggery and cardamom. Serve warm.",
          ],
        }
      : {
          title: "Toasty fridge-fresh wraps",
          minutes: 15,
          ingredients: urgent.map((i) => i.name),
          pantry: ["Rotis", "Oil", "Salt"],
          steps: [
            `Chop ${names.join(", ")} and sauté in a little oil until cooked through. Reheat leftovers until steaming.`,
            "Warm rotis; spoon the hot filling into each. Add curd as a topping if listed.",
            "Fold and toast on both sides until crisp. Serve immediately.",
          ],
        },
  ];
}
