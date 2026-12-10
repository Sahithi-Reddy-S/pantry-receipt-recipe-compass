import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Check, Plus, ReceiptText, ScanText, Sparkles } from "lucide-react";

import { useFridge } from "@/components/fridge-provider";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseReceipt, presets, type Category } from "@/lib/fridge";

export const Route = createFileRoute("/add")({
  head: () => ({
    meta: [
      { title: "Add Groceries — FridgeMate" },
      {
        name: "description",
        content: "Quick-add everyday groceries, import a receipt, or create a custom fridge item.",
      },
      { property: "og:title", content: "Add Groceries — FridgeMate" },
      {
        property: "og:description",
        content: "Stock your digital fridge in seconds and keep track of every grocery.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AddPage,
});

function AddPage() {
  const { addFood, addFoods, ready, state } = useFridge();
  const [receipt, setReceipt] = useState("");
  const parsed = parseReceipt(receipt);

  function addCustom(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const name = String(form.get("name") ?? "").trim();
    const cost = Number(form.get("cost"));
    const days = Number(form.get("days"));
    const category = String(form.get("category")) as Category;
    if (!name || !Number.isFinite(cost) || cost < 0 || !Number.isInteger(days) || days < 0 || days > 365) {
      return;
    }
    addFood({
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
    formElement.reset();
  }

  return (
    <main className="page-shell inner-page">
      <PageHeader
        eyebrow="Stock your digital fridge"
        title="Add today’s groceries."
        description="Choose an everyday item, paste your shopping list, or add something of your own."
        action={
          <div className="item-tally">
            <strong>{state.items.length}</strong>
            <span>items in your fridge</span>
          </div>
        }
      />

      <section className="content-card add-quick-section">
        <div className="card-heading">
          <div>
            <p className="page-eyebrow">The everyday essentials</p>
            <h2>Quick add</h2>
          </div>
          <span className="section-side-note">
            <Sparkles size={14} /> Shelf life added automatically
          </span>
        </div>
        <div className="preset-grid">
          {presets.map((preset) => (
            <Button
              key={preset.name}
              variant="preset"
              className="preset-button"
              disabled={!ready}
              onClick={() => addFood(preset)}
              aria-label={`Add ${preset.name}`}
            >
              <span className="preset-emoji" aria-hidden="true">
                {preset.emoji}
              </span>
              <span className="preset-copy">
                <span className="preset-name">{preset.name}</span>
                <span className="preset-days">
                  {preset.quantity} · {preset.days} days fresh
                </span>
              </span>
              <Plus className="preset-plus" size={15} />
            </Button>
          ))}
        </div>
      </section>

      <div className="add-details-grid">
        <section className="content-card form-card">
          <div className="card-heading">
            <div>
              <p className="page-eyebrow">Something else?</p>
              <h2>Add a custom item</h2>
            </div>
            <span className="card-heading-icon">
              <Plus />
            </span>
          </div>
          <form className="modal-form" onSubmit={addCustom}>
            <label>
              Item name
              <Input name="name" placeholder="e.g. Spinach" required maxLength={80} />
            </label>
            <div className="field-row">
              <label>
                Category
                <select name="category" className="form-select" defaultValue="Vegetables">
                  {["Vegetables", "Dairy", "Bakery", "Leftovers", "Fruit", "Other"].map((category) => (
                    <option key={category}>{category}</option>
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
                Expires in (days)
                <Input name="days" type="number" min="0" max="365" step="1" defaultValue="3" required />
              </label>
              <label>
                Estimated cost (₹)
                <Input name="cost" type="number" min="0" max="100000" step="0.01" placeholder="40" required />
              </label>
            </div>
            <Button type="submit" size="lg" disabled={!ready}>
              <Plus /> Add to my fridge
            </Button>
          </form>
        </section>

        <section className="content-card form-card receipt-card">
          <div className="card-heading">
            <div>
              <p className="page-eyebrow">A faster stock-up</p>
              <h2>Paste a receipt</h2>
            </div>
            <span className="card-heading-icon">
              <ScanText />
            </span>
          </div>
          <p className="form-intro">
            Add several items at once. We recognise milk, curd, coriander, bread, tomatoes, paneer,
            and leftover curry.
          </p>
          <textarea
            aria-label="Grocery receipt text"
            className="receipt-input"
            placeholder={"2L Milk, 500g Tomatoes, 1 pack Bread"}
            value={receipt}
            onChange={(event) => setReceipt(event.target.value)}
            maxLength={10000}
          />
          <div className="receipt-preview">
            {parsed.presets.map((preset, index) => (
              <span key={`${preset.name}-${index}`} className="ingredient-chip">
                <Check size={12} /> {preset.name} · {preset.quantity}
              </span>
            ))}
          </div>
          {parsed.skipped.length > 0 && (
            <p className="modal-message">
              Not recognised: {parsed.skipped.join(", ")}. Add these using the custom form.
            </p>
          )}
          <Button
            disabled={!parsed.presets.length || !ready}
            onClick={() => {
              addFoods(parsed.presets);
              setReceipt("");
            }}
          >
            <ReceiptText /> Add {parsed.presets.length || ""} recognised{" "}
            {parsed.presets.length === 1 ? "item" : "items"}
          </Button>
        </section>
      </div>

      <div className="inline-next-note">
        <span>Finished stocking up?</span>
        <Button asChild variant="link">
          <Link to="/fridge">
            Review your fridge <ArrowRight />
          </Link>
        </Button>
      </div>
    </main>
  );
}
