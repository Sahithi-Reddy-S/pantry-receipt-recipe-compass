import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BellRing,
  Check,
  ChefHat,
  Clock3,
  Leaf,
  ReceiptText,
  Refrigerator,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import meal from "@/assets/paneer.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FridgeMate — Make every grocery count" },
      {
        name: "description",
        content:
          "A simple, thoughtful way to track your fridge, use food before it expires, save money, and find practical meal ideas.",
      },
      { property: "og:title", content: "FridgeMate — Make every grocery count" },
      {
        property: "og:description",
        content:
          "Your calmer kitchen starts here. Track groceries, reduce food waste, and cook what you already have.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <main>
      <section className="home-hero page-shell">
        <div className="hero-copy">
          <div className="hero-kicker">
            <Leaf size={15} /> A fresher routine for everyday kitchens
          </div>
          <h1>
            Good food belongs on your plate, <em>not in the bin.</em>
          </h1>
          <p className="hero-description">
            FridgeMate helps your household know what needs attention, what to cook next, and how
            much you save—without making food management feel like work.
          </p>
          <div className="hero-actions">
            <Button asChild size="lg" className="hero-primary">
              <Link to="/dashboard">
                Open my kitchen <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/add">Add a grocery</Link>
            </Button>
          </div>
          <div className="hero-assurances">
            <span>
              <ShieldCheck size={15} /> Saved privately on this device
            </span>
            <span>
              <Check size={15} /> No sign-up needed
            </span>
          </div>
        </div>
        <div className="hero-visual" aria-label="A fresh paneer meal and an example fridge reminder">
          <div className="hero-image-wrap">
            <img src={meal.url} alt="Fresh homemade paneer skillet with tomatoes and coriander" />
            <span className="hero-image-caption">
              <ChefHat size={16} /> Dinner, already in your fridge
            </span>
          </div>
          <div className="floating-card expiry-card">
            <span className="floating-icon">
              <BellRing size={18} />
            </span>
            <div>
              <strong>Use your coriander today</strong>
              <span>1 bunch · ₹20</span>
            </div>
          </div>
          <div className="floating-card saving-card">
            <TrendingUp size={18} />
            <div>
              <strong>₹450 saved</strong>
              <span>this month</span>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <div className="page-shell trust-inner">
          <span>Built for real kitchens and real routines</span>
          <div>
            <span>
              <Clock3 size={15} /> 1-minute updates
            </span>
            <span>
              <ReceiptText size={15} /> Easy receipt import
            </span>
            <span>
              <Sparkles size={15} /> Practical recipe ideas
            </span>
          </div>
        </div>
      </section>

      <section className="home-section page-shell">
        <div className="section-intro centered">
          <p className="page-eyebrow">One calm place for your food</p>
          <h2>Less guessing. More enjoying.</h2>
          <p>
            From the moment groceries come home to the last spoonful, FridgeMate keeps the next
            useful action clear.
          </p>
        </div>
        <div className="feature-grid">
          <article className="feature-card">
            <span className="feature-number">01</span>
            <div className="feature-icon">
              <Refrigerator />
            </div>
            <h3>See what needs attention</h3>
            <p>
              Groceries are sorted by expiry, with clear reminders for what to use today and what
              can wait.
            </p>
          </article>
          <article className="feature-card featured">
            <span className="feature-number">02</span>
            <div className="feature-icon">
              <ChefHat />
            </div>
            <h3>Turn ingredients into dinner</h3>
            <p>
              Get three practical Indian meal ideas based on the food already waiting in your
              fridge.
            </p>
          </article>
          <article className="feature-card">
            <span className="feature-number">03</span>
            <div className="feature-icon">
              <TrendingUp />
            </div>
            <h3>Watch small savings add up</h3>
            <p>
              Mark food as used to see your rescued items and savings grow in Indian rupees.
            </p>
          </article>
        </div>
      </section>

      <section className="home-section how-section">
        <div className="page-shell how-layout">
          <div className="how-copy">
            <p className="page-eyebrow">A habit that takes seconds</p>
            <h2>Your fridge, finally working with you.</h2>
            <p>
              No complicated setup. Start with a few everyday groceries and let FridgeMate organise
              the rest.
            </p>
            <Button asChild variant="link" className="text-link">
              <Link to="/add">
                Start adding groceries <ArrowRight />
              </Link>
            </Button>
          </div>
          <ol className="how-list">
            <li>
              <span>1</span>
              <div>
                <h3>Add it your way</h3>
                <p>Tap a common grocery, paste a receipt, or add a custom item.</p>
              </div>
            </li>
            <li>
              <span>2</span>
              <div>
                <h3>Use food at the right time</h3>
                <p>Follow simple expiry cues and mark items used or wasted.</p>
              </div>
            </li>
            <li>
              <span>3</span>
              <div>
                <h3>Cook, save, repeat</h3>
                <p>Find a recipe and build a less wasteful kitchen one meal at a time.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="page-shell home-cta">
        <div>
          <span className="cta-icon">
            <Leaf />
          </span>
          <p className="page-eyebrow">Your next meal is a good place to start</p>
          <h2>Ready for a fresher kitchen?</h2>
          <p>Open your overview and make the most of what you already have.</p>
        </div>
        <Button asChild size="lg" variant="secondary">
          <Link to="/dashboard">
            Get started <ArrowRight />
          </Link>
        </Button>
      </section>
    </main>
  );
}
