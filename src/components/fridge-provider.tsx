import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import {
  STORAGE_KEY,
  completeFood,
  demoState,
  makeFood,
  validState,
  type FridgeState,
  type Preset,
} from "@/lib/fridge";

const currency = (value: number) =>
  `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

type FridgeContextValue = {
  state: FridgeState;
  ready: boolean;
  now: Date | null;
  geminiKey: string;
  setGeminiKey: (key: string) => void;
  addFood: (preset: Preset) => void;
  addFoods: (items: Preset[]) => void;
  finishFood: (id: string, action: "used" | "wasted") => void;
  resetDemo: () => void;
};

const FridgeContext = createContext<FridgeContextValue | null>(null);

export function FridgeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FridgeState>({ items: [], saved: 0, wasted: 0, used: 0 });
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [geminiKey, setGeminiKey] = useState("");

  useEffect(() => {
    setNow(new Date());
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const value: unknown = raw ? JSON.parse(raw) : null;
      setState(validState(value) ? value : demoState());
    } catch {
      setState(demoState());
      toast.info("Your fridge could not be restored. Fresh demo groceries are ready.");
    }
    setReady(true);
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      toast.error("Device storage is unavailable. Changes will not survive a refresh.");
    }
  }, [state, ready]);

  function addFood(preset: Preset) {
    setState((current) => ({ ...current, items: [...current.items, makeFood(preset)] }));
    toast.success(`${preset.name} added to your fridge`);
  }

  function addFoods(items: Preset[]) {
    if (!items.length) return;
    setState((current) => ({
      ...current,
      items: [...current.items, ...items.map((item) => makeFood(item))],
    }));
    toast.success(`${items.length} ${items.length === 1 ? "grocery" : "groceries"} added`);
  }

  function finishFood(id: string, action: "used" | "wasted") {
    const item = state.items.find((food) => food.id === id);
    if (!item) return;
    setState((current) => completeFood(current, id, action));
    toast.success(
      action === "used"
        ? `${item.name} rescued. ${currency(item.cost)} saved!`
        : `${item.name} marked as wasted`,
      {
        action: {
          label: "Undo",
          onClick: () =>
            setState((current) => ({
              ...current,
              items: current.items.some((food) => food.id === item.id)
                ? current.items
                : [...current.items, item],
              saved: current.saved - (action === "used" ? item.cost : 0),
              wasted: current.wasted - (action === "wasted" ? item.cost : 0),
              used: current.used - (action === "used" ? 1 : 0),
            })),
        },
      },
    );
  }

  function resetDemo() {
    setState(demoState());
    toast.success("Your demo fridge is fresh again");
  }

  const value = useMemo(
    () => ({
      state,
      ready,
      now,
      geminiKey,
      setGeminiKey,
      addFood,
      addFoods,
      finishFood,
      resetDemo,
    }),
    [state, ready, now, geminiKey],
  );

  return <FridgeContext.Provider value={value}>{children}</FridgeContext.Provider>;
}

export function useFridge() {
  const context = useContext(FridgeContext);
  if (!context) throw new Error("useFridge must be used inside FridgeProvider");
  return context;
}

export { currency };
