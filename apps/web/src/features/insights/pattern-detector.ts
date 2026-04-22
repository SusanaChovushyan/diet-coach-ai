import { addDays, IsoDateString, toIsoDateString } from "@/lib/dates";
import { MealEntry, MealType } from "@/features/meals/meals-model";
import { getMealsForLastNDays } from "@/features/meals/meals-store";
import { HabitId } from "@/features/habits/habits-model";
import { loadHabitDailyStore } from "@/features/habits/habits-store";

export type InsightSeverity = "HEADS_UP" | "WORTH_WATCHING" | "CONSISTENT_PATTERN";

export type InsightCard = {
  id:
    | "late_night_eating"
    | "weekend_overeating"
    | "skipping_breakfast"
    | "long_gaps_between_meals"
    | "low_water_intake";
  patternName: string;
  explanation: string;
  detectedCount: number;
  severity: InsightSeverity;
};

export type InsightsResult =
  | { kind: "locked"; reason: "not_enough_data"; daysWithData: number }
  | { kind: "ok"; insights: InsightCard[] };

type WeekWindow = {
  now: Date;
  days: IsoDateString[];
};

export function detectInsightsForLast7Days(now: Date = new Date()): InsightsResult {
  const window = makeLast7DayWindow(now);
  const meals = getMealsForLastNDays(7, now);
  const habitByDate = loadHabitDailyStore().byDate;

  const daysWithData = countDaysWithAnyData(window.days, meals, habitByDate);
  if (daysWithData < 3) return { kind: "locked", reason: "not_enough_data", daysWithData };

  const insights: InsightCard[] = [];

  const lateNight = detectLateNightEating(window, meals);
  if (lateNight) insights.push(lateNight);

  const weekendOvereating = detectWeekendOvereating(window, meals);
  if (weekendOvereating) insights.push(weekendOvereating);

  const skippedBreakfast = detectSkippingBreakfast(window, meals);
  if (skippedBreakfast) insights.push(skippedBreakfast);

  const longGaps = detectLongGapsBetweenMeals(window, meals);
  if (longGaps) insights.push(longGaps);

  const lowWater = detectLowWaterIntake(window, habitByDate);
  if (lowWater) insights.push(lowWater);

  return { kind: "ok", insights: insights.sort((a, b) => b.detectedCount - a.detectedCount) };
}

function makeLast7DayWindow(now: Date): WeekWindow {
  const days: IsoDateString[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    days.push(toIsoDateString(addDays(now, -i)));
  }
  return { now, days };
}

function countDaysWithAnyData(
  days: IsoDateString[],
  meals: MealEntry[],
  habitByDate: Record<string, Record<string, boolean>>,
): number {
  const mealDays = new Set(meals.map((m) => toIsoDateString(new Date(m.eatenAt))));
  let count = 0;
  for (const day of days) {
    const hasMeals = mealDays.has(day);
    const hasHabits =
      habitByDate[day] !== undefined && Object.keys(habitByDate[day] ?? {}).length > 0;
    if (hasMeals || hasHabits) count += 1;
  }
  return count;
}

function severityForCount(count: number): InsightSeverity {
  if (count >= 5) return "CONSISTENT_PATTERN";
  if (count >= 3) return "WORTH_WATCHING";
  return "HEADS_UP";
}

// P11 — Late-night eating (meals after 9pm), 2+ times in last 7 days.
export function detectLateNightEating(window: WeekWindow, meals: MealEntry[]): InsightCard | null {
  const lateDays = new Set<IsoDateString>();
  for (const meal of meals) {
    const d = new Date(meal.eatenAt);
    if (d.getHours() >= 21) lateDays.add(toIsoDateString(d));
  }
  const count = [...lateDays].filter((day) => window.days.includes(day)).length;
  if (count < 2) return null;

  return {
    id: "late_night_eating",
    patternName: "Late-night eating",
    explanation: `You've eaten after 9pm ${count} out of the last 7 days.`,
    detectedCount: count,
    severity: severityForCount(count),
  };
}

// P11 — Weekend overeating: weekend day calories 20%+ higher than weekday average, 2+ weekend days.
export function detectWeekendOvereating(
  window: WeekWindow,
  meals: MealEntry[],
): InsightCard | null {
  const caloriesByDay = sumCaloriesByDay(meals);
  const weekdayDays = window.days.filter((d) => {
    const day = new Date(d).getDay();
    return day !== 0 && day !== 6;
  });
  const weekendDays = window.days.filter((d) => {
    const day = new Date(d).getDay();
    return day === 0 || day === 6;
  });

  const weekdayCalories = weekdayDays.map((d) => caloriesByDay.get(d) ?? 0);
  const weekdayAvg =
    weekdayCalories.length === 0
      ? 0
      : weekdayCalories.reduce((a, b) => a + b, 0) / weekdayCalories.length;

  if (weekdayAvg <= 0) return null;

  const threshold = weekdayAvg * 1.2;
  const weekendHits = weekendDays.filter((d) => (caloriesByDay.get(d) ?? 0) >= threshold);
  if (weekendHits.length < 2) return null;

  const weekendCalories = weekendDays.map((d) => caloriesByDay.get(d) ?? 0);
  const weekendAvg =
    weekendCalories.length === 0
      ? 0
      : weekendCalories.reduce((a, b) => a + b, 0) / weekendCalories.length;
  const pct = Math.round(((weekendAvg - weekdayAvg) / weekdayAvg) * 100);

  return {
    id: "weekend_overeating",
    patternName: "Weekend overeating",
    explanation: `Your weekend calories average ${pct}% higher than weekdays.`,
    detectedCount: weekendHits.length,
    severity: severityForCount(weekendHits.length),
  };
}

// P11 — Skipping breakfast: no breakfast meal by 10am, 2+ days.
export function detectSkippingBreakfast(
  window: WeekWindow,
  meals: MealEntry[],
): InsightCard | null {
  const breakfastsByDay = new Map<IsoDateString, Date[]>();
  for (const meal of meals) {
    if (meal.mealType !== "BREAKFAST") continue;
    const day = toIsoDateString(new Date(meal.eatenAt));
    const list = breakfastsByDay.get(day) ?? [];
    list.push(new Date(meal.eatenAt));
    breakfastsByDay.set(day, list);
  }

  let skippedCount = 0;
  for (const day of window.days) {
    const breakfasts = breakfastsByDay.get(day) ?? [];
    const hadBy10 =
      breakfasts.length > 0 &&
      breakfasts.some((d) => {
        const cutoff = new Date(day);
        cutoff.setHours(10, 0, 0, 0);
        return d.getTime() <= cutoff.getTime();
      });
    if (!hadBy10) skippedCount += 1;
  }

  if (skippedCount < 2) return null;
  return {
    id: "skipping_breakfast",
    patternName: "Skipping breakfast",
    explanation: `You skipped breakfast ${skippedCount} times this week.`,
    detectedCount: skippedCount,
    severity: severityForCount(skippedCount),
  };
}

// P11 — Long gaps: 5+ hours between consecutive meals, 2+ times.
export function detectLongGapsBetweenMeals(
  window: WeekWindow,
  meals: MealEntry[],
): InsightCard | null {
  const mealsByDay = new Map<IsoDateString, MealEntry[]>();
  for (const meal of meals) {
    const day = toIsoDateString(new Date(meal.eatenAt));
    if (!window.days.includes(day)) continue;
    const list = mealsByDay.get(day) ?? [];
    list.push(meal);
    mealsByDay.set(day, list);
  }

  let gaps = 0;
  const fiveHoursMs = 5 * 60 * 60 * 1000;

  for (const day of window.days) {
    const dayMeals = (mealsByDay.get(day) ?? [])
      .slice()
      .sort((a, b) => new Date(a.eatenAt).getTime() - new Date(b.eatenAt).getTime());
    for (let i = 1; i < dayMeals.length; i += 1) {
      const prevMeal = dayMeals[i - 1];
      const nextMeal = dayMeals[i];
      if (!prevMeal || !nextMeal) continue;
      const prev = new Date(prevMeal.eatenAt).getTime();
      const next = new Date(nextMeal.eatenAt).getTime();
      if (next - prev >= fiveHoursMs) gaps += 1;
    }
  }

  if (gaps < 2) return null;
  return {
    id: "long_gaps_between_meals",
    patternName: "Long gaps between meals",
    explanation: `You had ${gaps} gaps of 5+ hours between meals in the last 7 days.`,
    detectedCount: gaps,
    severity: severityForCount(gaps),
  };
}

// P11 — Low water intake: drink_water not checked, 2+ days.
export function detectLowWaterIntake(
  window: WeekWindow,
  habitByDate: Record<string, Record<string, boolean>>,
): InsightCard | null {
  const habitId: HabitId = "drink_water";
  let lowCount = 0;
  for (const day of window.days) {
    const completion = habitByDate[day] ?? {};
    if (completion[habitId] !== true) lowCount += 1;
  }
  if (lowCount < 2) return null;

  return {
    id: "low_water_intake",
    patternName: "Low water intake",
    explanation: `You didn’t check “Drink enough water” ${lowCount} times this week.`,
    detectedCount: lowCount,
    severity: severityForCount(lowCount),
  };
}

function sumCaloriesByDay(meals: MealEntry[]): Map<IsoDateString, number> {
  const map = new Map<IsoDateString, number>();
  for (const meal of meals) {
    const day = toIsoDateString(new Date(meal.eatenAt));
    map.set(day, (map.get(day) ?? 0) + meal.calories);
  }
  return map;
}
