"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { logOut } from "@/utils/auth";
import { getSession } from "@/utils/auth";
import { getProfile } from "@/utils/profile";
import { getMealsForDay } from "@/features/meals/meals-store";
import { MealType } from "@/features/meals/meals-model";
import { HabitDefinitions } from "@/features/habits/habits-model";
import { getHabitCompletionForToday, loadHabitSettings } from "@/features/habits/habits-store";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardInner />
    </ProtectedRoute>
  );
}

function DashboardInner() {
  const router = useRouter();
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    // Ensure "today" is evaluated client-side and stays fresh enough.
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const email = getSession();
  const profile = email ? getProfile(email) : null;
  const mealsToday = useMemo(() => getMealsForDay(now), [now]);
  const caloriesToday = useMemo(
    () => mealsToday.reduce((sum, m) => sum + m.calories, 0),
    [mealsToday],
  );

  const target = profile?.calorieTargetKcal ?? null;
  const diff = target !== null ? caloriesToday - target : null;

  const progress = target ? Math.min(1, caloriesToday / target) : 0;
  const progressColor =
    target === null
      ? "bg-slate-200"
      : diff !== null && diff >= 100
        ? "bg-red-500"
        : diff !== null && diff > 0
          ? "bg-amber-500"
          : "bg-emerald-500";

  const expectedMealTypes: readonly MealType[] = ["BREAKFAST", "LUNCH", "DINNER", "SNACK"];
  const loggedTypes = useMemo(() => new Set(mealsToday.map((m) => m.mealType)), [mealsToday]);

  const habitSettings = useMemo(() => loadHabitSettings(), []);
  const trackedHabits = habitSettings.trackedHabitIds;
  const completionToday = useMemo(() => getHabitCompletionForToday(now).completion, [now]);
  const completedCount = useMemo(
    () => trackedHabits.filter((id) => completionToday[id] === true).length,
    [trackedHabits, completionToday],
  );
  const totalHabits = trackedHabits.length;
  const habitProgress = totalHabits > 0 ? completedCount / totalHabits : 0;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-12">
      <header className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-slate-600">Today summary</p>
        </div>

        <button
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          onClick={() => {
            logOut();
            router.replace("/login");
          }}
        >
          Log out
        </button>
      </header>

      {profile === null ? (
        <section className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-medium text-yellow-900">
                Complete your profile to see your calorie target
              </div>
              <div className="mt-1 text-sm text-yellow-800">
                We’ll calculate your estimated daily target (Mifflin-St Jeor).
              </div>
            </div>
            <Link
              className="shrink-0 rounded-md bg-yellow-900 px-3 py-2 text-sm font-medium text-white"
              href="/profile-setup"
            >
              Complete profile →
            </Link>
          </div>
        </section>
      ) : null}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-lg border border-slate-200 p-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm font-semibold">Calorie Progress</h2>
            <div className="text-sm text-slate-600">
              {target === null ? "—" : `${caloriesToday} / ${target} kcal`}
            </div>
          </div>

          <div className="mt-3">
            {mealsToday.length === 0 ? (
              <div className="text-sm text-slate-600">No meals logged yet</div>
            ) : (
              <>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full ${progressColor}`}
                    style={{ width: `${Math.min(100, Math.round(progress * 100))}%` }}
                  />
                </div>
                {target !== null ? (
                  <div className="mt-2 text-xs text-slate-600">
                    {diff !== null && diff <= 0
                      ? `${Math.abs(diff)} kcal under target`
                      : diff !== null
                        ? `${diff} kcal over target`
                        : null}
                  </div>
                ) : null}
              </>
            )}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 p-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm font-semibold">Meals Logged Today</h2>
            <div className="text-sm text-slate-600">{mealsToday.length} meals</div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {expectedMealTypes.map((t) => {
              const logged = loggedTypes.has(t);
              return (
                <span
                  key={t}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs ${
                    logged
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-slate-200 bg-slate-50 text-slate-500"
                  }`}
                >
                  <span className="font-medium">{mealTypeLabel(t)}</span>
                  <span>{logged ? "✓" : "✗"}</span>
                </span>
              );
            })}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 p-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm font-semibold">Habit Score</h2>
            <div className="text-sm text-slate-600">
              {totalHabits === 0 ? "—" : `${completedCount} of ${totalHabits}`}
            </div>
          </div>

          <div className="mt-3">
            {totalHabits === 0 ? (
              <div className="text-sm text-slate-600">Set up habits to see your score</div>
            ) : (
              <>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full bg-indigo-500"
                    style={{ width: `${Math.round(habitProgress * 100)}%` }}
                  />
                </div>
                <div className="mt-2 text-xs text-slate-600">
                  {trackedHabits
                    .map((id) => HabitDefinitions.find((h) => h.id === id)?.label ?? id)
                    .slice(0, 3)
                    .join(" • ")}
                  {trackedHabits.length > 3 ? " • …" : ""}
                </div>
              </>
            )}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 p-4">
          <h2 className="text-sm font-semibold">Quick Actions</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              className="rounded-md bg-slate-900 px-4 py-3 text-center text-sm font-medium text-white"
              href="/meals/log"
            >
              + Log Meal
            </Link>
            <Link
              className="rounded-md border border-slate-300 px-4 py-3 text-center text-sm font-medium"
              href="/habits"
            >
              ✓ Check Habits
            </Link>
            <Link
              className="rounded-md border border-slate-300 px-4 py-3 text-center text-sm font-medium sm:col-span-2"
              href="/meals"
            >
              View Meals
            </Link>
          </div>

          <div className="mt-4 text-sm text-slate-600">
            <Link className="underline" href="/settings">
              Edit profile in settings
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

function mealTypeLabel(t: MealType): string {
  switch (t) {
    case "BREAKFAST":
      return "Breakfast";
    case "LUNCH":
      return "Lunch";
    case "DINNER":
      return "Dinner";
    case "SNACK":
      return "Snack";
  }
}
