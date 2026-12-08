import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import {
  Refrigerator,
  RotateCcw,
  Settings,
  Leaf,
  CalendarDays,
  Clock3,
  TrendingUp,
  Trash2,
  Plus,
  ScanText,
  ArrowDownWideNarrow,
  Check,
  ChefHat,
  Sparkles,
  ArrowRight,
  Lightbulb,
  Heart,
  ShieldCheck,
  LoaderCircle,
  CheckCheck,
  CircleHelp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Toaster, toast } from "sonner";
import {
  STORAGE_KEY,
  presets,
  demoState,
  makeFood,
  completeFood,
  daysLeft,
  urgency,
  parseReceipt,
  validState,
  fallbackRecipes,
  type FridgeState,
  type Category,
  type Recipe,
  type Preset,
} from "@/lib/fridge";
import { geminiRecipes } from "@/lib/recipes.functions";
import meal from "@/assets/paneer.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FridgeMate — Your fridge, a little fresher" },
      {
        name: "description",
        content:
          "Track your fridge, rescue expiring groceries, save money in rupees, and cook quick Indian meals with FridgeMate.",
      },
      { property: "og:title", content: "FridgeMate — Fresh food, less waste" },
      {
        property: "og:description",
        content:
          "A happier fridge for every household. Track groceries and make delicious meals before food goes to waste.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
const currency = (value: number) =>
  "₹" + value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
type Modal = "add" | "receipt" | "settings" | "recipes" | "reset" | null;
function Index() {
  const [state, setState] = useState<FridgeState>({ items: [], saved: 0, wasted: 0, used: 0 });
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState<Modal>(null);
  const [receipt, setReceipt] = useState("");
  const [key, setKey] = useState("");
  const [keyDraft, setKeyDraft] = useState("");
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [recipeSource, setRecipeSource] = useState("FridgeMate kitchen");
  const [cooking, setCooking] = useState(false);
  const requestGemini = useServerFn(geminiRecipes);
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
  const today = now ?? new Date("2026-12-08T12:00:00");
  const sorted = [...state.items].sort((a, b) => daysLeft(a, today) - daysLeft(b, today));
  const urgent = sorted.filter((i) => daysLeft(i, today) >= 0 && daysLeft(i, today) <= 3);
  const visible = sorted.filter(
    (i) =>
      filter === "all" ||
      (filter === "expiring" ? daysLeft(i, today) <= 3 : daysLeft(i, today) >= 4),
  );
  const parsed = parseReceipt(receipt);
  function add(preset: Preset) {
    setState((s) => ({ ...s, items: [...s.items, makeFood(preset)] }));
    toast.success(`${preset.name} added to your fridge`);
  }
  function finish(id: string, action: "used" | "wasted") {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;
    setState((s) => completeFood(s, id, action));
    toast.success(
      action === "used"
        ? `${item.name} rescued. ${currency(item.cost)} saved!`
        : `${item.name} marked wasted`,
      {
        action: {
          label: "Undo",
          onClick: () =>
            setState((s) => ({
              ...s,
              items: s.items.some((i) => i.id === item.id) ? s.items : [...s.items, item],
              saved: s.saved - (action === "used" ? item.cost : 0),
              wasted: s.wasted - (action === "wasted" ? item.cost : 0),
              used: s.used - (action === "used" ? 1 : 0),
            })),
        },
      },
    );
  }
  async function cook() {
    if (!urgent.length) {
      toast.info("Nothing is expiring soon. Your fridge is looking fresh!");
      return;
    }
    setCooking(true);
    let result = fallbackRecipes(urgent);
    let source = "FridgeMate kitchen";
    if (key) {
      try {
        result = await requestGemini({ data: { key, ingredients: urgent.map((i) => i.name) } });
        source = "Made with Gemini";
      } catch {
        toast.info("Gemini is unavailable. Your FridgeMate recipes are ready instead.");
      }
    }
    setRecipes(result);
    setRecipeSource(source);
    setCooking(false);
    setModal("recipes");
  }
  function addCustom(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const cost = Number(form.get("cost"));
    const days = Number(form.get("days"));
    const category = String(form.get("category")) as Category;
    if (
      !name ||
      !Number.isFinite(cost) ||
      cost < 0 ||
      !Number.isInteger(days) ||
      days < 0 ||
      days > 365
    )
      return;
    add({
      name,
      cost,
      days,
      category,
      quantity: String(form.get("quantity") ?? "").trim() || "1 item",
      emoji:
        category === "Dairy"
          ? "🥛"
          : category === "Vegetables"
            ? "🥬"
            : category === "Bakery"
              ? "🍞"
              : category === "Leftovers"
                ? "🍲"
                : category === "Fruit"
                  ? "🍎"
                  : "🥗",
    });
    setModal(null);
  }
  return (
    <>
      <Toaster position="bottom-right" richColors />
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-icon">
              <Refrigerator size={26} strokeWidth={1.7} />
            </div>
            <div>
              <div className="brand-name">
                Fridge<span>Mate</span>
                <Leaf className="inline ml-1 mb-2 text-primary" size={13} />
              </div>
              <div className="brand-sub">A little fresher. A lot less waste.</div>
            </div>
          </div>
          <div className="header-actions">
            <span className="device-note">
              <ShieldCheck size={13} />
              Saved on your device
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="reset-button text-muted-foreground"
              title="Reset demo data"
              aria-label="Reset demo data"
              onClick={() => setModal("reset")}
            >
              <RotateCcw size={14} />
              <span className="reset-label">Reset demo</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title="Settings"
              aria-label="Settings"
              onClick={() => {
                setKeyDraft(key);
                setModal("settings");
              }}
            >
              <Settings size={18} />
            </Button>
          </div>
        </div>
      </header>
      <main className="page">
        <section className="welcome">
          <div>
            <h1>
              Your fridge, a little fresher <span className="text-xl">🌿</span>
            </h1>
            <p>Good food deserves to be eaten. Let’s make the most of yours.</p>
          </div>
          <div className="date-tag">
            <CalendarDays size={14} />
            {now
              ? now.toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : "Your kitchen, today"}
          </div>
        </section>
        <section className="stats" aria-label="Your impact">
          <article className="stat">
            <div className="stat-label">
              Expiring Soon
              <span className="stat-icon danger-bg danger">
                <Clock3 size={18} />
              </span>
            </div>
            <div className="stat-value danger">
              {ready ? sorted.filter((i) => daysLeft(i, today) <= 3).length : "—"}
              <span className="text-xs font-normal text-muted-foreground ml-2">items</span>
            </div>
            <div className="stat-foot">A little attention, a lot less waste</div>
          </article>
          <article className="stat">
            <div className="stat-label">
              Money Saved{" "}
              <span className="stat-icon success-bg success">
                <TrendingUp size={18} />
              </span>
            </div>
            <div className="stat-value success">{currency(state.saved)}</div>
            <div className="stat-foot">
              <span className="success">
                {state.used} {state.used === 1 ? "item" : "items"} rescued
              </span>{" "}
              · Good for your wallet
            </div>
          </article>
          <article className="stat">
            <div className="stat-label">
              Money Wasted{" "}
              <span className="stat-icon warning-bg warning">
                <Trash2 size={17} />
              </span>
            </div>
            <div className="stat-value">{currency(state.wasted)}</div>
            <div className="stat-foot">Every small change makes a difference</div>
          </article>
        </section>
        <div className="workspace">
          <div className="main-column">
            <section className="quick-add">
              <div className="section-heading">
                <h2>
                  <Plus size={19} className="text-primary" />
                  Quick add
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  className="receipt-button text-primary"
                  onClick={() => setModal("receipt")}
                >
                  <ScanText />
                  Paste grocery receipt
                </Button>
              </div>
              <div className="preset-grid">
                {presets.map((p) => (
                  <Button
                    key={p.name}
                    variant="preset"
                    className="preset-button"
                    disabled={!ready}
                    onClick={() => add(p)}
                    aria-label={`Add ${p.name}`}
                  >
                    <span className="preset-emoji">{p.emoji}</span>
                    <span className="preset-copy">
                      <span className="preset-name">{p.name}</span>
                      <span className="preset-days">{p.days} days fresh</span>
                    </span>
                  </Button>
                ))}
                <Button
                  variant="preset"
                  className="preset-button preset-custom"
                  disabled={!ready}
                  onClick={() => setModal("add")}
                >
                  <Plus className="preset-emoji" />
                  <span className="preset-copy">
                    <span className="preset-name">Custom item</span>
                    <span className="preset-days">Add your own</span>
                  </span>
                </Button>
              </div>
            </section>
            <section>
              <div className="section-heading">
                <h2>
                  <Refrigerator size={19} className="text-primary" />
                  Your fridge <span className="count-pill">{state.items.length} items</span>
                </h2>
              </div>
              <div className="inventory-toolbar">
                <div className="filter-group">
                  {[
                    ["all", "All items"],
                    ["expiring", "Expiring soon"],
                    ["fresh", "Fresh"],
                  ].map(([id, label]) => (
                    <Button
                      key={id}
                      variant="ghost"
                      className={`filter-button ${filter === id ? "active" : ""}`}
                      aria-pressed={filter === id}
                      onClick={() => setFilter(id ?? "all")}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
                <span className="sort-note">
                  <ArrowDownWideNarrow size={13} />
                  Expiry, soonest first
                </span>
              </div>
              <div className="inventory-list">
                {!ready ? (
                  <div className="empty-fridge">
                    <LoaderCircle className="animate-spin" />
                    Opening your fridge…
                  </div>
                ) : visible.length ? (
                  visible.map((item) => {
                    const days = daysLeft(item, today);
                    const status = urgency(days);
                    return (
                      <article
                        key={item.id}
                        className={`food-row ${status}`}
                        aria-label={item.name}
                      >
                        <div className="food-emoji">{item.emoji}</div>
                        <div className="food-info">
                          <h3>{item.name}</h3>
                          <p>
                            {item.quantity} <span className="mx-1">·</span> {item.category}{" "}
                            <span className="mx-1">·</span> {currency(item.cost)}
                          </p>
                        </div>
                        <div className="food-expiry">
                          <span className={`status-badge ${status}`}>
                            {status === "expired"
                              ? "Expired"
                              : status === "today"
                                ? "Use Today!"
                                : status === "soon"
                                  ? "Use Soon"
                                  : "Fresh"}
                          </span>
                          <p className="expiry-label">
                            {days < 0
                              ? `${Math.abs(days)} ${Math.abs(days) === 1 ? "day" : "days"} past expiry`
                              : days === 0
                                ? "Expires today"
                                : days === 1
                                  ? "Expires tomorrow"
                                  : `${days} days left`}
                          </p>
                        </div>
                        <div className="food-actions">
                          <Button
                            variant="used"
                            size="sm"
                            disabled={days < 0}
                            title={days < 0 ? "Past expiry — do not consume" : "Mark used"}
                            onClick={() => finish(item.id, "used")}
                          >
                            <Check />
                            Mark Used
                          </Button>
                          <Button
                            variant="waste"
                            size="sm"
                            onClick={() => finish(item.id, "wasted")}
                          >
                            <Trash2 />
                            Wasted
                          </Button>
                        </div>
                      </article>
                    );
                  })
                ) : (
                  <div className="empty-fridge">
                    <CheckCheck size={30} />
                    <h3>{filter === "all" ? "A fresh start!" : "Looking good!"}</h3>
                    <p>
                      {filter === "all"
                        ? "Add a few groceries to fill your fridge."
                        : "No items in this group right now."}
                    </p>
                  </div>
                )}
              </div>
              <div className="inventory-bottom">
                <span>
                  <span className="success">●</span> A fresher fridge starts with one small habit.
                </span>
                <span>
                  <ShieldCheck size={11} />
                  Only on this device
                </span>
              </div>
            </section>
          </div>
          <aside className="side-column">
            <section className="cook-panel">
              <img
                className="cook-photo"
                src={meal.url}
                alt="Fresh homemade paneer skillet with tomatoes and coriander"
              />
              <div className="cook-content">
                <div className="eyebrow">
                  <Sparkles size={13} />
                  From your fridge to your plate
                </div>
                <h2>
                  What can I<br />
                  cook today?
                </h2>
                <p>
                  A little inspiration for the ingredients
                  <br className="hidden lg:block" /> that need a little love.
                </p>
                <div className="ingredient-chips">
                  {urgent.slice(0, 4).map((i) => (
                    <span key={i.id} className="ingredient-chip">
                      {i.emoji} {i.name}
                    </span>
                  ))}
                  {urgent.length > 4 && (
                    <span className="ingredient-chip">+{urgent.length - 4} more</span>
                  )}
                  {ready && urgent.length === 0 && (
                    <span className="ingredient-chip">Everything is fresh 🌿</span>
                  )}
                </div>
                <Button
                  variant="cook"
                  className="cook-button"
                  disabled={!ready || cooking || urgent.length === 0}
                  onClick={cook}
                >
                  {cooking ? <LoaderCircle className="animate-spin" /> : <ChefHat />}
                  {cooking ? "Cooking up ideas…" : "Find me a recipe"}
                  {!cooking && <ArrowRight className="ml-auto" />}
                </Button>
                <div className="cook-note">
                  <Sparkles size={11} />
                  {key ? "Gemini connected" : "3 quick recipes · No API key needed"}
                </div>
              </div>
            </section>
            <section className="daily-tip">
              <div className="tip-label">
                <Lightbulb className="text-warning" size={17} />A little fridge wisdom
              </div>
              <p>
                Wrap coriander in a paper towel and keep it in an airtight box. A small trick that
                keeps it fresh for longer.
              </p>
              <div className="tip-footer">
                <Leaf size={12} />
                Small habits. Happier planet.
              </div>
            </section>
          </aside>
        </div>
        <footer className="page-footer">
          <span>
            Made for everyday kitchens, with a little <Heart size={11} className="text-primary" />
          </span>
          <span>
            Less waste. More taste. <Leaf size={12} className="text-primary" />
          </span>
        </footer>
      </main>
      <Dialog
        open={modal !== null}
        onOpenChange={(open) => {
          if (!open) setModal(null);
        }}
      >
        <DialogContent className={`modal-content ${modal === "recipes" ? "max-w-2xl" : ""}`}>
          {modal === "add" && (
            <>
              <DialogHeader>
                <DialogTitle>Add to your fridge</DialogTitle>
                <DialogDescription>A new grocery, a delicious possibility.</DialogDescription>
              </DialogHeader>
              <form className="modal-form" onSubmit={addCustom}>
                <label>
                  Item name
                  <Input name="name" placeholder="e.g. Spinach" required maxLength={80} />
                </label>
                <div className="field-row">
                  <label>
                    Category
                    <select name="category" className="form-select">
                      {["Vegetables", "Dairy", "Bakery", "Leftovers", "Fruit", "Other"].map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Quantity
                    <Input name="quantity" placeholder="e.g. 1 bunch" maxLength={50} />
                  </label>
                </div>
                <div className="field-row">
                  <label>
                    Expiry days
                    <Input
                      name="days"
                      type="number"
                      min="0"
                      max="365"
                      step="1"
                      defaultValue="3"
                      required
                    />
                  </label>
                  <label>
                    Estimated cost (₹)
                    <Input
                      name="cost"
                      type="number"
                      min="0"
                      max="100000"
                      step="0.01"
                      placeholder="40"
                      required
                    />
                  </label>
                </div>
                <Button type="submit" size="lg">
                  <Plus />
                  Add item
                </Button>
              </form>
            </>
          )}
          {modal === "receipt" && (
            <>
              <DialogHeader>
                <DialogTitle>Paste grocery order / receipt text</DialogTitle>
                <DialogDescription>
                  Milk, curd, coriander, bread, tomatoes, paneer, and leftover curry are recognised.
                </DialogDescription>
              </DialogHeader>
              <textarea
                aria-label="Grocery receipt text"
                className="receipt-input"
                placeholder={"2L Milk, 500g Tomatoes, 1 pack Bread"}
                value={receipt}
                onChange={(e) => setReceipt(e.target.value)}
                maxLength={10000}
              />
              <div className="receipt-preview">
                {parsed.presets.map((p, i) => (
                  <span key={i} className="ingredient-chip">
                    {p.emoji} {p.name} · {p.days} days
                  </span>
                ))}
              </div>
              {parsed.skipped.length > 0 && (
                <p className="modal-message">
                  Not recognised: {parsed.skipped.join(", ")}. Add these as custom items.
                </p>
              )}
              <Button
                disabled={!parsed.presets.length}
                onClick={() => {
                  setState((s) => ({
                    ...s,
                    items: [...s.items, ...parsed.presets.map((p) => makeFood(p))],
                  }));
                  toast.success(`${parsed.presets.length} groceries added`);
                  setReceipt("");
                  setModal(null);
                }}
              >
                <Plus />
                Add {parsed.presets.length || ""} {parsed.presets.length === 1 ? "item" : "items"}{" "}
                to fridge
              </Button>
            </>
          )}
          {modal === "settings" && (
            <>
              <DialogHeader>
                <DialogTitle>Kitchen settings</DialogTitle>
                <DialogDescription>
                  FridgeMate recipes are always available. Connect Gemini for extra inspiration.
                </DialogDescription>
              </DialogHeader>
              <form
                className="modal-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  setKey(keyDraft.trim());
                  setModal(null);
                  toast.success(
                    keyDraft.trim()
                      ? "Gemini key saved for this session"
                      : "Using FridgeMate’s built-in recipes",
                  );
                }}
              >
                <label>
                  Gemini API key{" "}
                  <Input
                    type="password"
                    autoComplete="off"
                    value={keyDraft}
                    onChange={(e) => setKeyDraft(e.target.value)}
                    placeholder="Enter your Gemini API key"
                  />
                </label>
                <p className="modal-message">
                  <ShieldCheck className="inline mr-1" size={13} />
                  Your key is only held for this session, never saved to device storage. Only
                  ingredient names are sent to Gemini when you request recipes. Provider charges may
                  apply.
                </p>
                <Button type="submit">
                  <Check />
                  Save settings
                </Button>
                {key && (
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => {
                      setKey("");
                      setKeyDraft("");
                      toast.success("Gemini disconnected");
                    }}
                  >
                    Disconnect Gemini
                  </Button>
                )}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-primary flex items-center gap-1"
                >
                  <CircleHelp size={13} />
                  Get a key from Google AI Studio <ArrowRight size={12} />
                </a>
              </form>
            </>
          )}
          {modal === "reset" && (
            <>
              <DialogHeader>
                <DialogTitle>A fresh start?</DialogTitle>
                <DialogDescription>
                  This replaces your groceries with the five sample items and resets money saved and
                  wasted to ₹0.
                </DialogDescription>
              </DialogHeader>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setModal(null)}>
                  Keep my fridge
                </Button>
                <Button
                  onClick={() => {
                    setState(demoState());
                    setFilter("all");
                    setRecipes([]);
                    setModal(null);
                    toast.success("Your demo fridge is fresh again");
                  }}
                >
                  <RotateCcw />
                  Reset demo data
                </Button>
              </div>
            </>
          )}
          {modal === "recipes" && (
            <>
              <DialogHeader>
                <DialogTitle>Something delicious, less waste</DialogTitle>
                <DialogDescription>
                  {recipeSource} · Made from your expiring ingredients
                </DialogDescription>
              </DialogHeader>
              <p className="modal-message">
                Use only food that was stored safely and is still safe to eat. Shelf-life estimates
                are a guide; discard anything spoiled.
              </p>
              <div className="recipe-list">
                {recipes.map((r, i) => (
                  <section className="recipe-item" key={i}>
                    <h3>{r.title}</h3>
                    <div className="recipe-time">
                      <Clock3 size={12} />
                      {r.minutes} minutes
                    </div>
                    <div className="receipt-preview">
                      {r.ingredients.map((name, j) => (
                        <span className="ingredient-chip" key={j}>
                          {name}
                        </span>
                      ))}
                    </div>
                    <p className="pantry-label">From the pantry: {r.pantry.join(", ")}</p>
                    <ol>
                      {r.steps.map((step, j) => (
                        <li key={j}>{step}</li>
                      ))}
                    </ol>
                  </section>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
