"use client";

import { clsx } from "clsx";

type Urgency = "high" | "medium" | "low";
type Category = "support" | "billing" | "sales" | "general";
type Sentiment = "positive" | "neutral" | "negative";

interface UrgencyBadgeProps {
  urgency: Urgency;
  className?: string;
}

interface CategoryBadgeProps {
  category: Category;
  className?: string;
}

interface SentimentBadgeProps {
  sentiment: Sentiment;
  className?: string;
}

export function UrgencyBadge({ urgency, className }: UrgencyBadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
        {
          "bg-red-100 text-red-700": urgency === "high",
          "bg-yellow-100 text-yellow-700": urgency === "medium",
          "bg-green-100 text-green-700": urgency === "low",
        },
        className
      )}
    >
      {urgency === "high" && (
        <span className="mr-1 inline-block w-1.5 h-1.5 rounded-full bg-red-500" />
      )}
      {urgency === "medium" && (
        <span className="mr-1 inline-block w-1.5 h-1.5 rounded-full bg-yellow-500" />
      )}
      {urgency === "low" && (
        <span className="mr-1 inline-block w-1.5 h-1.5 rounded-full bg-green-500" />
      )}
      {urgency}
    </span>
  );
}

export function CategoryBadge({ category, className }: CategoryBadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
        {
          "bg-blue-100 text-blue-700": category === "support",
          "bg-purple-100 text-purple-700": category === "billing",
          "bg-orange-100 text-orange-700": category === "sales",
          "bg-gray-100 text-gray-600": category === "general",
        },
        className
      )}
    >
      {category}
    </span>
  );
}

export function SentimentBadge({ sentiment, className }: SentimentBadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
        {
          "bg-emerald-100 text-emerald-700": sentiment === "positive",
          "bg-gray-100 text-gray-600": sentiment === "neutral",
          "bg-rose-100 text-rose-700": sentiment === "negative",
        },
        className
      )}
    >
      {sentiment === "positive" && <span className="mr-1">+</span>}
      {sentiment === "negative" && <span className="mr-1">-</span>}
      {sentiment}
    </span>
  );
}
