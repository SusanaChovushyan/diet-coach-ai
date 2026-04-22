import { toIsoDateString } from "@/lib/dates";
import { MealEntry, MealType } from "@/features/meals/meals-model";

type DailySummaryProps = {
  day: Date;
  meals: MealEntry[];
};

const ExpectedMeals: readonly MealType[] = ["BREAKFAST", "LUNCH", "DINNER"];
const MealTypeLabels: Record<MealType, string> = {
  BREAKFAST: "Breakfast",
  LUNCH: "Lunch",
  DINNER: "Dinner",
  SNACK: "Snack",
};

export function DailySummary({ day, meals }: DailySummaryProps) {
  const totalCalories = meals.reduce((sum, m) => sum + m.calories, 0);
  const mealCount = meals.length;

  const times = meals
    .map((m) => new Date(m.eatenAt))
    .map((d) => d.getHours() * 60 + d.getMinutes());
  const averageMinutes =
    times.length === 0 ? null : Math.round(times.reduce((a, b) => a + b, 0) / times.length);
  const averageTiming =
    averageMinutes === null
      ? "—"
      : `${String(Math.floor(averageMinutes / 60)).padStart(2, "0")}:${String(averageMinutes % 60).padStart(2, "0")}`;

  const mealTypesLogged = new Set(meals.map((m) => m.mealType));
  const missedMeals = ExpectedMeals.filter((t) => !mealTypesLogged.has(t));

  return (
    <section className="space-y-3 rounded-lg border border-slate-200 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Daily summary</h2>
        <div className="text-sm text-slate-600">{toIsoDateString(day)}</div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-md bg-slate-50 p-3">
          <div className="text-xs text-slate-600">Total calories</div>
          <div className="text-xl font-semibold">{totalCalories}</div>
        </div>
        <div className="rounded-md bg-slate-50 p-3">
          <div className="text-xs text-slate-600">Meal count</div>
          <div className="text-xl font-semibold">{mealCount}</div>
        </div>
        <div className="rounded-md bg-slate-50 p-3">
          <div className="text-xs text-slate-600">Average meal time</div>
          <div className="text-xl font-semibold">{averageTiming}</div>
        </div>
      </div>

      <div className="text-sm text-slate-700">
        {missedMeals.length === 0 ? (
          <span>All main meals logged today.</span>
        ) : (
          <span>
            Missed:{" "}
            <span className="font-medium">
              {missedMeals.map((m) => MealTypeLabels[m]).join(", ")}
            </span>
          </span>
        )}
      </div>
    </section>
  );
}
