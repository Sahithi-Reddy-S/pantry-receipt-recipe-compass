import { Link, useLocation } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

import { Button } from "@/components/ui/button";

export const pageSteps = [
  { path: "/", label: "Home", shortLabel: "Home" },
  { path: "/dashboard", label: "Kitchen overview", shortLabel: "Overview" },
  { path: "/add", label: "Add groceries", shortLabel: "Add food" },
  { path: "/fridge", label: "My fridge", shortLabel: "My fridge" },
  { path: "/recipes", label: "Recipe ideas", shortLabel: "Recipes" },
] as const;

export function PageNavigation() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const index = pageSteps.findIndex((step) => step.path === pathname);
  if (index < 0) return null;
  const previous = index > 0 ? pageSteps[index - 1] : undefined;
  const next = index < pageSteps.length - 1 ? pageSteps[index + 1] : undefined;
  const current = pageSteps[index];
  if (!current) return null;

  return (
    <nav className="page-pagination" aria-label="FridgeMate pages">
      <div className="pagination-topline">
        <span>
          Step {index + 1} of {pageSteps.length}
        </span>
        <span className="pagination-current">{current.label}</span>
      </div>
      <div className="pagination-steps" aria-label="All steps">
        {pageSteps.map((step, stepIndex) => (
          <Link
            key={step.path}
            to={step.path}
            className={`pagination-dot ${stepIndex === index ? "current" : ""} ${stepIndex < index ? "complete" : ""}`}
            aria-label={`Step ${stepIndex + 1}: ${step.label}`}
            aria-current={stepIndex === index ? "page" : undefined}
          >
            {stepIndex < index ? <Check size={12} /> : stepIndex + 1}
            <span>{step.shortLabel}</span>
          </Link>
        ))}
      </div>
      <div className="pagination-actions">
        {previous ? (
          <Button asChild variant="outline" className="pagination-button">
            <Link to={previous.path}>
              <ArrowLeft />
              <span>
                <small>Previous</small>
                {previous.label}
              </span>
            </Link>
          </Button>
        ) : (
          <span />
        )}
        {next ? (
          <Button asChild className="pagination-button next">
            <Link to={next.path}>
              <span>
                <small>Next step</small>
                {next.label}
              </span>
              <ArrowRight />
            </Link>
          </Button>
        ) : (
          <Button asChild variant="secondary" className="pagination-button next">
            <Link to="/dashboard">
              <span>
                <small>You’re all set</small>
                Back to overview
              </span>
              <ArrowRight />
            </Link>
          </Button>
        )}
      </div>
    </nav>
  );
}
