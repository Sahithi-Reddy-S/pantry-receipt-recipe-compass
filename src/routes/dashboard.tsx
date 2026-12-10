import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarDays,
  ChefHat,
  Clock3,
  Leaf,
  Lightbulb,
  Plus,
  Refrigerator,
  TrendingUp,
  Trash2,
} from "lucide-react";

import { FoodItem } from "@/components/food-item";
import { currency, useFridge } from "@/components/fridge-provider";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { daysLeft } from "@/lib/fridge";
import meal from "@/assets/paneer.asset.json";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Kitchen Overview — FridgeMate" },
      {
        name: "description",
        content: "See expiring groceries, food savings, and your next best kitchen action.",
      },
      { property: "og:title", content: "Kitchen Overview — FridgeMate" },
      {
        property: "og:description",
        content: "A clear view of your fridge, your savings, and what needs attention today.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { state, ready, now } = useFridge();
  const today = now ?? new Date("2026-12-10T12:00:00");
  const sorted = [...state.items].sort((a, b) => daysLeft(a, today) - daysLeft(b, today));
  const urgent = sorted.filter((item) => daysLeft(item, today) >= 0 && daysLeft(item, today) <= 3);
  const expiringCount = sorted.filter((item) => daysLeft(item, today) <= 3).length;
  const fridgeValue = state.items.reduce((total, item) => total + item.cost, 0);

  return (
    <main className="page-shell inner-page">
      <PageHeader
        eyebrow="Your kitchen at a glance"
        title="Good morning. Let’s make food count."
        description="A clear view of what needs attention and the difference you’re making."
        action={
          <div className="date-tag">
            <CalendarDays size={16} />
            {now
              ? now.toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : "Your kitchen, today"}
          </div>
        }
      />

      <section className="stats" aria-label="Your kitchen impact">
        <article className="stat">
          <div className="stat-label">
            Needs attention
            <span className="stat-icon danger-bg danger">
              <Clock3 size={18} />
            </span>
          </div>
          <div className="stat-value danger">
            {ready ? expiringCount : "—"}
            <span>items</span>
          </div>
          <div className="stat-foot">Use soon to prevent avoidable waste</div>
        </article>
        <article className="stat">
          <div className="stat-label">
            Money saved
            <span className="stat-icon success-bg success">
              <TrendingUp size={18} />
            </span>
          </div>
          <div className="stat-value success">{currency(state.saved)}</div>
          <div className="stat-foot">
            {state.used} {state.used === 1 ? "item" : "items"} rescued so far
          </div>
        </article>
        <article className="stat">
          <div className="stat-label">
            Money wasted
            <span className="stat-icon warning-bg warning">
              <Trash2 size={17} />
            </span>
          </div>
          <div className="stat-value">{currency(state.wasted)}</div>
          <div className="stat-foot">A useful baseline for your next shop</div>
        </article>
        <article className="stat">
          <div className="stat-label">
            In your fridge
            <span className="stat-icon success-bg success">
              <Refrigerator size={18} />
            </span>
          </div>
          <div className="stat-value">{currency(fridgeValue)}</div>
          <div className="stat-foot">{state.items.length} groceries being tracked</div>
        </article>
      </section>

      <div className="dashboard-grid">
        <section className="content-card priority-card">
          <div className="card-heading">
            <div>
              <p className="page-eyebrow">Today’s priorities</p>
              <h2>Use these first</h2>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/fridge">
                View full fridge <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="inventory-list">
            {!ready ? (
              <div className="empty-fridge">Opening your fridge…</div>
            ) : urgent.length ? (
              urgent.slice(0, 3).map((item) => (
                <FoodItem key={item.id} food={item} today={today} compact />
              ))
            ) : (
              <div className="empty-fridge">
                <Leaf size={30} />
                <h3>Everything looks fresh</h3>
                <p>Nothing is due in the next three days.</p>
              </div>
            )}
          </div>
          <Button asChild variant="outline" className="dashboard-add">
            <Link to="/add">
              <Plus /> Add groceries
            </Link>
          </Button>
        </section>

        <aside className="dashboard-side">
          <section className="recipe-promo">
            <img src={meal.url} alt="Paneer skillet made with fresh ingredients" />
            <div className="recipe-promo-content">
              <span className="recipe-promo-icon">
                <ChefHat size={21} />
              </span>
              <p className="page-eyebrow">Cook what you have</p>
              <h2>{urgent.length ? "Dinner ideas, minus the waste." : "Your fridge is recipe-ready."}</h2>
              <p>
                {urgent.length
                  ? `${urgent.length} ingredients are ready for a delicious second act.`
                  : "Add a few groceries and get practical ideas for your next meal."}
              </p>
              <Button asChild variant="cook">
                <Link to={urgent.length ? "/recipes" : "/add"}>
                  {urgent.length ? "Find a recipe" : "Add groceries"} <ArrowRight />
                </Link>
              </Button>
            </div>
          </section>
          <section className="daily-tip">
            <div className="tip-label">
              <Lightbulb className="text-warning" size={18} /> Fridge wisdom
            </div>
            <p>
              Wrap coriander in a paper towel and store it in an airtight box. It stays fresh
              longer—and stays out of the bin.
            </p>
            <div className="tip-footer">
              <Leaf size={13} /> Small habits. Happier planet.
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
