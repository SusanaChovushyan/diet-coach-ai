"use client";

import { useMemo, useState } from "react";
import {
  RecommendationCard,
  RecommendationId,
  detectDailyRecommendations,
  dismissRecommendationForToday,
  getTriedCount,
  markRecommendationTried,
} from "@/features/recommendations/recommendation-engine";

export function RecommendationPanel() {
  const [version, setVersion] = useState(0);
  const now = useMemo(() => new Date(), [version]);
  const result = useMemo(() => detectDailyRecommendations(now), [now]);

  if (result.kind === "locked") return null;

  if (result.recommendations.length === 0) {
    return (
      <section className="rounded-lg border border-slate-200 p-4">
        <h2 className="text-lg font-semibold">Recommendations</h2>
        <p className="mt-2 text-sm text-slate-700">No recommendations for today.</p>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Recommendations</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {result.recommendations.map((rec) => (
          <RecommendationCardView
            key={rec.id}
            rec={rec}
            onDismiss={(id) => {
              dismissRecommendationForToday(now, id);
              setVersion((v) => v + 1);
            }}
            onTried={(id) => {
              markRecommendationTried(now, id);
              setVersion((v) => v + 1);
            }}
          />
        ))}
      </div>
    </section>
  );
}

function RecommendationCardView({
  rec,
  onDismiss,
  onTried,
}: {
  rec: RecommendationCard;
  onDismiss: (id: RecommendationId) => void;
  onTried: (id: RecommendationId) => void;
}) {
  const triedCount = getTriedCount(rec.id);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="space-y-2">
        <div className="text-sm font-semibold">What to do</div>
        <div className="text-sm text-slate-800">{rec.whatToDo}</div>
      </div>

      <div className="mt-3 space-y-1">
        <div className="text-sm font-semibold">Why</div>
        <div className="text-sm text-slate-700">{rec.why}</div>
      </div>

      <div className="mt-3 space-y-1">
        <div className="text-sm font-semibold">Expected benefit</div>
        <div className="text-sm text-slate-700">{rec.expectedBenefit}</div>
      </div>

      <div className="mt-3 text-xs text-slate-600">
        Follow-through: tried {triedCount} {triedCount === 1 ? "time" : "times"}
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
          onClick={() => onTried(rec.id)}
        >
          Mark as tried
        </button>
        <button
          type="button"
          className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm"
          onClick={() => onDismiss(rec.id)}
        >
          Dismiss for today
        </button>
      </div>
    </div>
  );
}
