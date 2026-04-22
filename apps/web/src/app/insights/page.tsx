"use client";

import Link from "next/link";
import { InsightsPanel } from "@/components/insights/InsightsPanel";
import { RecommendationPanel } from "@/components/insights/RecommendationPanel";

export default function InsightsPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-12">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">Habit analysis</h1>
          <p className="text-sm text-slate-600">
            Patterns are detected from the last 7 days of data.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/meals"
            className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm"
          >
            Meals
          </Link>
          <Link
            href="/habits"
            className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm"
          >
            Habits
          </Link>
        </div>
      </header>

      <InsightsPanel />
      <RecommendationPanel />
    </main>
  );
}
