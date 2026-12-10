import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  ChefHat,
  Clock3,
  Leaf,
  LoaderCircle,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Utensils,
} from "lucide-react";

import { useFridge } from "@/components/fridge-provider";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { daysLeft, fallbackRecipes, type Recipe } from "@/lib/fridge";
import { geminiRecipes } from "@/lib/recipes.functions";
import meal from "@/assets/paneer.asset.json";

export const Route = createFileRoute("/recipes")({
  head: () => ({
    meta: [
      { title: "Recipe Ideas — FridgeMate" },
      {
        name: "description",
        content: "Turn expiring fridge ingredients into three practical Indian meal ideas.",
      },
      { property: "og:title", content: "Recipe Ideas — FridgeMate" },
      {
        property: "og:description",
        content: "Cook what you already have with quick, practical recipes from your fridge.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RecipesPage,
});

function RecipesPage() {
  const { state, ready, now, geminiKey } = useFridge();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [recipeSource, setRecipeSource] = useState("FridgeMate kitchen");
  const [cooking, setCooking] = useState(false);
  const requestGemini = useServerFn(geminiRecipes);
  const today = now ?? new Date("2026-12-10T12:00:00");
  const urgent = [...state.items]
    .filter((item) => daysLeft(item, today) >= 0 && daysLeft(item, today) <= 3)
    .sort((a, b) => daysLeft(a, today) - daysLeft(b, today));

  async function findRecipes() {
    if (!urgent.length) {
      toast.info("Nothing is expiring soon. Your fridge is looking fresh!");
      return;
    }
    setCooking(true);
    let result = fallbackRecipes(urgent);
    let source = "FridgeMate kitchen";
    if (geminiKey) {
      try {
        result = await requestGemini({
          data: { key: geminiKey, ingredients: urgent.map((item) => item.name) },
        });
        source = "Made with Gemini";
      } catch {
        toast.info("Gemini is unavailable. Your FridgeMate recipes are ready instead.");
      }
    }
    setRecipes(result);
    setRecipeSource(source);
    setCooking(false);
  }

  return (
    <main className="page-shell inner-page">
      <PageHeader
        eyebrow="From your fridge to your plate"
        title="Cook what needs a little love."
        description="Three practical meal ideas built around the ingredients you should use first."
        action={
          <span className="recipe-source-note">
            <Sparkles size={15} /> Built-in recipes need no API key
          </span>
        }
      />

      <section className="recipe-builder">
        <div className="recipe-builder-photo">
          <img src={meal.url} alt="Fresh homemade paneer skillet with tomatoes and coriander" />
          <span>
            <Utensils size={15} /> Simple food. Thoughtfully used.
          </span>
        </div>
        <div className="recipe-builder-content">
          <p className="page-eyebrow">Your recipe ingredients</p>
          <h2>{urgent.length ? `${urgent.length} ingredients, plenty of possibilities.` : "Your fridge is looking fresh."}</h2>
          <p>
            {urgent.length
              ? "We’ll use these expiring ingredients and a few everyday pantry staples."
              : "There’s nothing expiring in the next three days. Add groceries whenever you’re ready for new ideas."}
          </p>
          <div className="ingredient-chips large">
            {urgent.map((item) => (
              <span key={item.id} className="ingredient-chip">
                {item.emoji} {item.name}
              </span>
            ))}
            {ready && !urgent.length && <span className="ingredient-chip">Everything is fresh 🌿</span>}
          </div>
          <Button
            variant="cook"
            size="lg"
            className="find-recipe-button"
            disabled={!ready || cooking || !urgent.length}
            onClick={findRecipes}
          >
            {cooking ? <LoaderCircle className="animate-spin" /> : <ChefHat />}
            {cooking ? "Cooking up ideas…" : recipes.length ? "Refresh my recipes" : "Find me 3 recipes"}
            {!cooking && <ArrowRight />}
          </Button>
          <div className="cook-note">
            <ShieldCheck size={13} />
            {geminiKey
              ? "Gemini connected for this session"
              : "FridgeMate kitchen is ready · Connect Gemini in Settings for extra inspiration"}
          </div>
        </div>
      </section>

      {recipes.length > 0 && (
        <section className="recipes-results" aria-live="polite">
          <div className="card-heading recipe-results-heading">
            <div>
              <p className="page-eyebrow">{recipeSource}</p>
              <h2>Today’s waste-less menu</h2>
            </div>
            <span>{recipes.length} quick ideas</span>
          </div>
          <div className="recipe-grid">
            {recipes.map((recipe, index) => (
              <article className="recipe-card" key={`${recipe.title}-${index}`}>
                <div className="recipe-card-topline">
                  <span>0{index + 1}</span>
                  <span className="recipe-time">
                    <Clock3 size={13} /> {recipe.minutes} min
                  </span>
                </div>
                <h3>{recipe.title}</h3>
                <div className="receipt-preview">
                  {recipe.ingredients.map((name) => (
                    <span className="ingredient-chip" key={name}>
                      {name}
                    </span>
                  ))}
                </div>
                <p className="pantry-label">
                  <strong>From the pantry:</strong> {recipe.pantry.join(", ")}
                </p>
                <ol>
                  {recipe.steps.map((step, stepIndex) => (
                    <li key={stepIndex}>{step}</li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
          <p className="food-safety-note">
            <Leaf size={15} /> Use only food that was stored safely and is still safe to eat.
            Shelf-life estimates are a guide; discard anything spoiled.
          </p>
        </section>
      )}

      {!recipes.length && (
        <section className="recipe-empty-note">
          <ChefHat size={24} />
          <div>
            <h3>Your personalised menu will appear here</h3>
            <p>Generate recipes above, or add more groceries to expand your options.</p>
          </div>
          <Button asChild variant="outline">
            <Link to="/add">
              <Plus /> Add food
            </Link>
          </Button>
        </section>
      )}
    </main>
  );
}
