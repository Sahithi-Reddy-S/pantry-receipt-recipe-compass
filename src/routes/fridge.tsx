import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowDownWideNarrow, CheckCheck, Plus, Refrigerator, ShieldCheck } from "lucide-react";

import { FoodItem } from "@/components/food-item";
import { currency, useFridge } from "@/components/fridge-provider";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { daysLeft } from "@/lib/fridge";

export const Route = createFileRoute("/fridge")({
  head: () => ({
    meta: [
      { title: "My Fridge — FridgeMate" },
      {
        name: "description",
        content: "Review groceries by expiry, mark food used, and keep a clear record of waste.",
      },
      { property: "og:title", content: "My Fridge — FridgeMate" },
      {
        property: "og:description",
        content: "Every grocery, sorted by what needs attention first.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FridgePage,
});

function FridgePage() {
  const { state, ready, now } = useFridge();
  const [filter, setFilter] = useState("all");
  const today = now ?? new Date("2026-12-10T12:00:00");
  const sorted = [...state.items].sort((a, b) => daysLeft(a, today) - daysLeft(b, today));
  const visible = sorted.filter(
    (item) =>
      filter === "all" ||
      (filter === "expiring" ? daysLeft(item, today) <= 3 : daysLeft(item, today) >= 4),
  );
  const fridgeValue = state.items.reduce((total, item) => total + item.cost, 0);

  return (
    <main className="page-shell inner-page">
      <PageHeader
        eyebrow="Your live inventory"
        title="Everything in your fridge."
        description="Soonest expiry first, so the right food always gets your attention."
        action={
          <Button asChild size="lg">
            <Link to="/add">
              <Plus /> Add groceries
            </Link>
          </Button>
        }
      />

      <section className="fridge-summary content-card">
        <div>
          <span className="summary-icon">
            <Refrigerator />
          </span>
          <div>
            <strong>{state.items.length}</strong>
            <span>groceries tracked</span>
          </div>
        </div>
        <div className="summary-value">
          <span>Estimated fridge value</span>
          <strong>{currency(fridgeValue)}</strong>
        </div>
        <div className="summary-private">
          <ShieldCheck size={16} /> Stored only on this device
        </div>
      </section>

      <section className="content-card inventory-card">
        <div className="inventory-toolbar">
          <div className="filter-group" aria-label="Filter groceries">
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
            <ArrowDownWideNarrow size={14} /> Expiry, soonest first
          </span>
        </div>
        <div className="inventory-list">
          {!ready ? (
            <div className="empty-fridge">Opening your fridge…</div>
          ) : visible.length ? (
            visible.map((item) => <FoodItem key={item.id} food={item} today={today} />)
          ) : (
            <div className="empty-fridge">
              <CheckCheck size={32} />
              <h3>{filter === "all" ? "A fresh start" : "Nothing in this group"}</h3>
              <p>
                {filter === "all"
                  ? "Add a few groceries to fill your fridge."
                  : "Try another filter to see your groceries."}
              </p>
              {filter === "all" && (
                <Button asChild variant="outline">
                  <Link to="/add">Add your first grocery</Link>
                </Button>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
