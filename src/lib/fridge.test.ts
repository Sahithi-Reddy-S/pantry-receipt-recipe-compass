import { describe, expect, it } from "vitest";
import {
  demoState,
  daysLeft,
  urgency,
  presets,
  makeFood,
  completeFood,
  parseReceipt,
  fallbackRecipes,
  validState,
} from "./fridge";
const now = new Date(2026, 11, 8, 12);
describe("FridgeMate household rules", () => {
  it("seeds exactly five realistic groceries with requested expiries", () => {
    const s = demoState(now);
    expect(s.items.map((i) => [i.name, daysLeft(i, now)])).toEqual([
      ["Milk", 0],
      ["Coriander", 1],
      ["Paneer", 2],
      ["Tomatoes", 4],
      ["Leftover Dal", 0],
    ]);
    expect(s.saved).toBe(0);
    expect(s.wasted).toBe(0);
  });
  it("marks zero and one day as Use Today urgency", () => {
    expect(urgency(0)).toBe("today");
    expect(urgency(1)).toBe("today");
  });
  it("marks two and three days as Use Soon urgency", () => {
    expect(urgency(2)).toBe("soon");
    expect(urgency(3)).toBe("soon");
  });
  it("marks four or more days as Fresh", () => {
    expect(urgency(4)).toBe("fresh");
    expect(urgency(12)).toBe("fresh");
  });
  it("uses all seven requested quick-add shelf lives", () => {
    expect(presets.map((p) => [p.name, p.days])).toEqual([
      ["Milk", 3],
      ["Curd", 4],
      ["Coriander", 3],
      ["Bread", 4],
      ["Tomatoes", 5],
      ["Paneer", 3],
      ["Leftover Curry", 2],
    ]);
  });
  it("adds the exact cost to saved and removes a used item", () => {
    const s = demoState(now);
    const milk = s.items.find((i) => i.name === "Milk");
    if (!milk) throw new Error("Milk missing");
    const result = completeFood(s, milk.id, "used");
    expect(result.saved).toBe(60);
    expect(result.wasted).toBe(0);
    expect(result.items).toHaveLength(4);
    expect(result.items.some((i) => i.id === milk.id)).toBe(false);
    expect(completeFood(result, milk.id, "used").saved).toBe(60);
  });
  it("adds the exact cost to wasted and removes a wasted item", () => {
    const s = demoState(now);
    const paneer = s.items.find((i) => i.name === "Paneer");
    if (!paneer) throw new Error("Paneer missing");
    const result = completeFood(s, paneer.id, "wasted");
    expect(result.wasted).toBe(90);
    expect(result.saved).toBe(0);
    expect(result.items).toHaveLength(4);
  });
  it("parses the example receipt with correct default shelf lives", () => {
    const result = parseReceipt("2L Milk, 500g Tomatoes, 1 pack Bread");
    expect(result.presets.map((p) => [p.name, p.days, p.quantity])).toEqual([
      ["Milk", 3, "2L"],
      ["Tomatoes", 5, "500g"],
      ["Bread", 4, "1 pack"],
    ]);
    expect(result.skipped).toEqual([]);
  });
  it("does not silently turn unknown receipt entries into groceries", () => {
    expect(parseReceipt("Milk, soap").skipped).toEqual(["soap"]);
  });
  it("calculates expiry over month and year boundaries", () => {
    const milk = presets[0];
    if (!milk) throw new Error("Preset missing");
    const food = makeFood(milk, new Date(2026, 11, 30, 23));
    expect(food.expires).toBe("2027-01-02");
    expect(daysLeft(food, new Date(2026, 11, 31, 1))).toBe(2);
  });
  it("generates three recipes using the expiring ingredients but not fresh tomatoes", () => {
    const s = demoState();
    const recipes = fallbackRecipes(s.items);
    expect(recipes).toHaveLength(3);
    const ingredients = recipes.flatMap((r) => r.ingredients);
    expect(ingredients).toContain("Milk");
    expect(ingredients).toContain("Paneer");
    expect(ingredients).toContain("Coriander");
    expect(ingredients).toContain("Leftover Dal");
    expect(ingredients).not.toContain("Tomatoes");
    expect(recipes.every((r) => r.minutes <= 30)).toBe(true);
  });
  it("round-trips the fridge and savings without reseeding an empty fridge", () => {
    const s = { items: [], saved: 150, wasted: 20, used: 2 };
    const restored: unknown = JSON.parse(JSON.stringify(s));
    expect(validState(restored)).toBe(true);
    expect(restored).toEqual(s);
    expect(validState({ items: [], saved: -1, wasted: 0, used: 0 })).toBe(false);
  });
});
