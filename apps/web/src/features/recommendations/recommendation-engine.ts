import { addDays, IsoDateString, toIsoDateString } from "@/lib/dates";
import { readLocalStorageJson, writeLocalStorageJson } from "@/lib/local-storage";
import { MealEntry } from "@/features/meals/meals-model";
import { getMealsForLastNDays, loadMeals } from "@/features/meals/meals-store";
import { HabitDefinitions, HabitId } from "@/features/habits/habits-model";
import { loadHabitDailyStore, loadHabitSettings } from "@/features/habits/habits-store";
import {
  InsightCard,
  InsightsResult,
  detectInsightsForLast7Days,
} from "@/features/insights/pattern-detector";
import { z } from "zod";

export type RecommendationId =
  | "add_protein_breakfast"
  | "prep_early_snack"
  | "reduce_liquid_calories"
  | "plan_no_breakfast_day"
  | "focus_consistency"
  | "add_afternoon_snack";

export type RecommendationCard = {
  id: RecommendationId;
  whatToDo: string;
  why: string;
  expectedBenefit: string;
  severityScore: number;
  frequency: number;
};

export type RecommendationResult =
  | { kind: "locked"; reason: "not_enough_data"; daysWithData: number }
  | { kind: "ok"; date: IsoDateString; recommendations: RecommendationCard[] };

const DismissedStoreSchema = z.object({
  byDate: z.record(z.string(), z.array(z.string())),
});
type DismissedStore = z.infer<typeof DismissedStoreSchema>;

const TriedStoreSchema = z.object({
  events: z.array(
    z.object({
      date: z.string(),
      id: z.string(),
    }),
  ),
});
type TriedStore = z.infer<typeof TriedStoreSchema>;

const DISMISSED_KEY = "dc.recs.dismissed.v1";
const TRIED_KEY = "dc.recs.tried.v1";

export function detectDailyRecommendations(now: Date = new Date()): RecommendationResult {
  const insights: InsightsResult = detectInsightsForLast7Days(now);
  if (insights.kind === "locked") return insights;

  const date = toIsoDateString(now);
  const dismissed = getDismissedForDate(date);

  const meals = getMealsForLastNDays(7, now);
  const habitByDate = loadHabitDailyStore().byDate;
  const tracked = new Set(loadHabitSettings().trackedHabitIds);

  const cards: RecommendationCard[] = [];

  const protein = recLowProteinMorningMeals(meals);
  if (protein) cards.push(protein);

  const liquid = recHighLiquidCalories(meals);
  if (liquid) cards.push(liquid);

  const consistency = recHabitConsistencyBelow60(habitByDate, tracked, now);
  if (consistency) cards.push(consistency);

  const lateNight = fromInsight(insights.insights, "late_night_eating", recLateNightEating);
  if (lateNight) cards.push(lateNight);

  const skippedBreakfast = fromInsight(
    insights.insights,
    "skipping_breakfast",
    recBreakfastSkipped,
  );
  if (skippedBreakfast) cards.push(skippedBreakfast);

  const longGaps = fromInsight(
    insights.insights,
    "long_gaps_between_meals",
    recLongGapsBetweenMeals,
  );
  if (longGaps) cards.push(longGaps);

  const filtered = cards.filter((c) => !dismissed.has(c.id));
  const sorted = filtered.sort(
    (a, b) => b.severityScore - a.severityScore || b.frequency - a.frequency,
  );

  return { kind: "ok", date, recommendations: sorted.slice(0, 3) };
}

export function dismissRecommendationForToday(now: Date, id: RecommendationId): void {
  const date = toIsoDateString(now);
  const store = readLocalStorageJson(DISMISSED_KEY, DismissedStoreSchema) ?? { byDate: {} };
  const current = new Set(store.byDate[date] ?? []);
  current.add(id);
  writeLocalStorageJson(DISMISSED_KEY, { byDate: { ...store.byDate, [date]: [...current] } });
}

export function markRecommendationTried(now: Date, id: RecommendationId): void {
  const date = toIsoDateString(now);
  const store = readLocalStorageJson(TRIED_KEY, TriedStoreSchema) ?? { events: [] };
  writeLocalStorageJson(TRIED_KEY, { events: [...store.events, { date, id }] });
}

export function getTriedCount(id: RecommendationId): number {
  const store = readLocalStorageJson(TRIED_KEY, TriedStoreSchema) ?? { events: [] };
  return store.events.filter((e) => e.id === id).length;
}

function getDismissedForDate(date: IsoDateString): Set<string> {
  const store = readLocalStorageJson(DISMISSED_KEY, DismissedStoreSchema) ?? { byDate: {} };
  return new Set(store.byDate[date] ?? []);
}

function fromInsight(
  insights: InsightCard[],
  id: InsightCard["id"],
  build: (insight: InsightCard) => RecommendationCard,
): RecommendationCard | null {
  const match = insights.find((i) => i.id === id);
  if (!match) return null;
  return build(match);
}

// Trigger: Low protein in morning meals (uses macros if present).
function recLowProteinMorningMeals(meals: MealEntry[]): RecommendationCard | null {
  const breakfastsWithMacros = meals.filter(
    (m) => m.mealType === "BREAKFAST" && m.macros?.proteinG !== undefined,
  );
  if (breakfastsWithMacros.length < 2) return null;

  const lowProtein = breakfastsWithMacros.filter((m) => (m.macros?.proteinG ?? 0) < 20);
  if (lowProtein.length < 2) return null;

  return {
    id: "add_protein_breakfast",
    whatToDo: "Add a protein option to breakfast.",
    why: `Your breakfast protein was under 20g in ${lowProtein.length} recent meals.`,
    expectedBenefit: "Could help you feel full longer and reduce snacking later.",
    severityScore: 65,
    frequency: lowProtein.length,
  };
}

// Trigger: High liquid calories (keyword-based heuristic).
function recHighLiquidCalories(meals: MealEntry[]): RecommendationCard | null {
  const keywords = ["soda", "cola", "juice", "latte", "frapp", "sweet tea", "energy drink"];
  const hits = meals.filter((m) =>
    m.items.some((it) => keywords.some((k) => it.name.toLowerCase().includes(k))),
  );
  if (hits.length < 2) return null;

  // Keep benefit tied to data but avoid fake precision: use a conservative estimate.
  return {
    id: "reduce_liquid_calories",
    whatToDo: "Swap one sweet drink for water or zero-cal.",
    why: `You logged sweet drinks in ${hits.length} meals in the last 7 days.`,
    expectedBenefit: "Could reduce extra calories without changing your meals.",
    severityScore: 60,
    frequency: hits.length,
  };
}

function recLateNightEating(insight: InsightCard): RecommendationCard {
  return {
    id: "prep_early_snack",
    whatToDo: "Plan a small snack around 6pm.",
    why: `Because late-night eating showed up ${insight.detectedCount} times this week.`,
    expectedBenefit: "Could reduce evening hunger and late-night cravings.",
    severityScore: severityScoreFromInsight(insight),
    frequency: insight.detectedCount,
  };
}

function recBreakfastSkipped(insight: InsightCard): RecommendationCard {
  return {
    id: "plan_no_breakfast_day",
    whatToDo: "On no-breakfast days, add a simple early lunch.",
    why: `Because breakfast was skipped ${insight.detectedCount} times this week.`,
    expectedBenefit: "Could reduce overeating later in the day.",
    severityScore: severityScoreFromInsight(insight),
    frequency: insight.detectedCount,
  };
}

function recLongGapsBetweenMeals(insight: InsightCard): RecommendationCard {
  return {
    id: "add_afternoon_snack",
    whatToDo: "Add a small snack between lunch and dinner.",
    why: `Because you had ${insight.detectedCount} long gaps between meals this week.`,
    expectedBenefit: "Could reduce overeating at dinner.",
    severityScore: severityScoreFromInsight(insight),
    frequency: insight.detectedCount,
  };
}

// Trigger: habit consistency below 60% (tracked habits only).
function recHabitConsistencyBelow60(
  habitByDate: Record<string, Record<string, boolean>>,
  tracked: Set<HabitId>,
  now: Date,
): RecommendationCard | null {
  const days: IsoDateString[] = [];
  for (let i = 6; i >= 0; i -= 1) days.push(toIsoDateString(addDays(now, -i)));

  const trackedHabits = HabitDefinitions.map((h) => h.id).filter((id) => tracked.has(id));
  if (trackedHabits.length === 0) return null;

  let done = 0;
  let total = 0;
  for (const day of days) {
    const completion = habitByDate[day] ?? {};
    for (const id of trackedHabits) {
      total += 1;
      if (completion[id] === true) done += 1;
    }
  }

  if (total === 0) return null;
  const rate = done / total;
  if (rate >= 0.6) return null;

  const pct = Math.round(rate * 100);
  return {
    id: "focus_consistency",
    whatToDo: "Focus on consistency with 1–2 habits.",
    why: `Your habit completion is ${pct}% over the last 7 days.`,
    expectedBenefit: "A smaller focus can make daily follow-through easier.",
    severityScore: 55,
    frequency: Math.max(2, Math.round((0.6 - rate) * 10)),
  };
}

function severityScoreFromInsight(insight: InsightCard): number {
  switch (insight.severity) {
    case "CONSISTENT_PATTERN":
      return 80;
    case "WORTH_WATCHING":
      return 70;
    case "HEADS_UP":
      return 60;
  }
}
