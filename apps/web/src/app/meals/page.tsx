"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MealHistory } from "@/components/meals/MealHistory";
import { DailySummary } from "@/components/meals/DailySummary";
import { MealEntry, MealType } from "@/features/meals/meals-model";
import { deleteMeal, loadMeals } from "@/features/meals/meals-store";

export default function MealsPage() {
  const [meals, setMeals] = useState<MealEntry[]>([]);

  const [filterMealType, setFilterMealType] = useState<MealType | "ALL">("ALL");
  const today = useMemo(() => new Date(), []);

  useEffect(() => {
    setMeals(loadMeals());
  }, []);

  const todayMeals = useMemo(() => {
    const start = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      0,
      0,
      0,
      0,
    ).getTime();
    const end = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      23,
      59,
      59,
      999,
    ).getTime();
    return meals.filter((m) => {
      const t = new Date(m.eatenAt).getTime();
      return t >= start && t <= end;
    });
  }, [meals, today]);

  function onEdit(mealId: string) {
    const url = new URL(window.location.origin + "/meals/new");
    url.searchParams.set("edit", mealId);
    window.location.href = url.toString();
  }

  function onDelete(mealId: string) {
    deleteMeal(mealId);
    setMeals(loadMeals());
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-12">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">Meals</h1>
          <p className="text-sm text-slate-600">Log meals and review your history.</p>
        </div>
        <Link
          href="/meals/new"
          className="rounded-md bg-slate-900 px-4 py-2 text-center text-white"
        >
          Log a meal
        </Link>
      </header>

      <DailySummary day={today} meals={todayMeals} />

      <MealHistory
        meals={meals}
        filterMealType={filterMealType}
        onChangeFilterMealType={setFilterMealType}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </main>
  );
}
