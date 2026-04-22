"use client";

import { useMemo } from "react";
import {
  detectInsightsForLast7Days,
  InsightCard,
  InsightSeverity,
  InsightsResult,
} from "@/features/insights/pattern-detector";

function severityLabel(sev: InsightSeverity): { text: string; className: string } {
  switch (sev) {
    case "CONSISTENT_PATTERN":
      return { text: "Consistent Pattern", className: "bg-red-50 text-red-800 border-red-200" };
    case "WORTH_WATCHING":
      return { text: "Worth Watching", className: "bg-amber-50 text-amber-800 border-amber-200" };
    case "HEADS_UP":
      return { text: "Heads Up", className: "bg-slate-50 text-slate-800 border-slate-200" };
  }
}

export function InsightsPanel() {
  const result: InsightsResult = useMemo(() => detectInsightsForLast7Days(new Date()), []);

  if (result.kind === "locked") {
    return (
      <section className="rounded-lg border border-slate-200 p-4">
        <h2 className="text-lg font-semibold">Insights</h2>
        <p className="mt-2 text-sm text-slate-700">
          Log more meals to unlock insights. You currently have data for {result.daysWithData}{" "}
          {result.daysWithData === 1 ? "day" : "days"} (need at least 3).
        </p>
      </section>
    );
  }

  if (result.insights.length === 0) {
    return (
      <section className="rounded-lg border border-slate-200 p-4">
        <h2 className="text-lg font-semibold">Insights</h2>
        <p className="mt-2 text-sm text-slate-700">No patterns detected in the last 7 days.</p>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Insights</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {result.insights.map((insight) => (
          <InsightCardView key={insight.id} insight={insight} />
        ))}
      </div>
    </section>
  );
}

function InsightCardView({ insight }: { insight: InsightCard }) {
  const badge = severityLabel(insight.severity);
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="text-sm font-semibold">{insight.patternName}</div>
          <div className="text-sm text-slate-700">{insight.explanation}</div>
        </div>
        <div
          className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${badge.className}`}
        >
          {badge.text}
        </div>
      </div>
      <div className="mt-3 text-xs text-slate-600">
        Detected {insight.detectedCount} times in the last 7 days
      </div>
    </div>
  );
}
