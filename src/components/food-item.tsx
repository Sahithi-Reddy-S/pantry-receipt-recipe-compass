import { Check, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { currency, useFridge } from "@/components/fridge-provider";
import { daysLeft, urgency, type Food } from "@/lib/fridge";

export function FoodItem({ food, today, compact = false }: { food: Food; today: Date; compact?: boolean }) {
  const { finishFood } = useFridge();
  const days = daysLeft(food, today);
  const status = urgency(days);

  return (
    <article className={`food-row ${status} ${compact ? "compact" : ""}`} aria-label={food.name}>
      <div className="food-emoji" aria-hidden="true">
        {food.emoji}
      </div>
      <div className="food-info">
        <h3>{food.name}</h3>
        <p>
          {food.quantity} <span>·</span> {food.category} <span>·</span> {currency(food.cost)}
        </p>
      </div>
      <div className="food-expiry">
        <span className={`status-badge ${status}`}>
          {status === "expired"
            ? "Expired"
            : status === "today"
              ? "Use today"
              : status === "soon"
                ? "Use soon"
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
          onClick={() => finishFood(food.id, "used")}
        >
          <Check />
          Mark used
        </Button>
        <Button variant="waste" size="sm" onClick={() => finishFood(food.id, "wasted")}>
          <Trash2 />
          Wasted
        </Button>
      </div>
    </article>
  );
}
