"use client";

import { useMemo, useState } from "react";
import { toIsoDateString } from "@/lib/dates";
import { MealEntry, MealType } from "@/features/meals/meals-model";

type MealHistoryProps = {
  meals: MealEntry[];
  filterMealType: MealType | "ALL";
  onChangeFilterMealType: (value: MealType | "ALL") => void;
  onEdit: (mealId: string) => void;
  onDelete: (mealId: string) => void;
};

const MealTypeLabels: Record<MealType | "ALL", string> = {
  ALL: "All",
  BREAKFAST: "Breakfast",
  LUNCH: "Lunch",
  DINNER: "Dinner",
  SNACK: "Snack",
};

export function MealHistory({
  meals,
  filterMealType,
  onChangeFilterMealType,
  onEdit,
  onDelete,
}: MealHistoryProps) {
  const grouped = useMemo(() => {
    const filtered =
      filterMealType === "ALL" ? meals : meals.filter((m) => m.mealType === filterMealType);

    const map = new Map<string, MealEntry[]>();
    for (const meal of filtered) {
      const day = toIsoDateString(new Date(meal.eatenAt));
      const existing = map.get(day) ?? [];
      existing.push(meal);
      map.set(day, existing);
    }

    const groups = [...map.entries()]
      .map(([day, dayMeals]) => ({
        day,
        meals: dayMeals.sort(
          (a, b) => new Date(b.eatenAt).getTime() - new Date(a.eatenAt).getTime(),
        ),
      }))
      .sort((a, b) => (a.day > b.day ? -1 : 1));

    return groups;
  }, [meals, filterMealType]);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold">Meal history</h2>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-slate-600">Filter</span>
          <select
            className="rounded-md border border-slate-200 bg-white px-3 py-2"
            value={filterMealType}
            onChange={(e) => onChangeFilterMealType(e.target.value as MealType | "ALL")}
          >
            {Object.entries(MealTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-lg border border-slate-200 p-4 text-sm text-slate-700">
          No meals match this filter yet.
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <div key={group.day} className="space-y-3">
              <div className="text-sm font-medium text-slate-700">{group.day}</div>
              <div className="space-y-3">
                {group.meals.map((meal) => (
                  <div key={meal.id} className="rounded-lg border border-slate-200 p-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <div className="text-sm font-semibold">
                          {MealTypeLabels[meal.mealType]} · {meal.calories} kcal
                        </div>
                        <div className="text-xs text-slate-600">
                          {new Date(meal.eatenAt).toLocaleString()}
                        </div>
                        <ul className="mt-2 list-disc pl-5 text-sm text-slate-700">
                          {meal.items.map((it) => (
                            <li key={it.id}>
                              {it.name} — {it.quantity}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                          onClick={() => onEdit(meal.id)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-red-700"
                          onClick={() => setConfirmDeleteId(meal.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {confirmDeleteId === meal.id ? (
                      <div className="mt-3 flex flex-col gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                        <div className="text-red-800">Delete this meal entry?</div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="rounded-md border border-red-200 bg-white px-3 py-2 text-sm"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="rounded-md bg-red-700 px-3 py-2 text-sm text-white"
                            onClick={() => {
                              onDelete(meal.id);
                              setConfirmDeleteId(null);
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
