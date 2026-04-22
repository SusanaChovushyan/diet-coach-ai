"use client";

import { useMemo } from "react";
import { toIsoDateString } from "@/lib/dates";
import { HabitDefinitions, HabitId } from "@/features/habits/habits-model";

type DailyHabitsProps = {
  date: Date;
  trackedHabitIds: HabitId[];
  completion: Record<string, boolean>;
  onSetCompletion: (habitId: HabitId, value: boolean) => void;
};

export function DailyHabits({
  date,
  trackedHabitIds,
  completion,
  onSetCompletion,
}: DailyHabitsProps) {
  const tracked = useMemo(() => new Set(trackedHabitIds), [trackedHabitIds]);
  const habits = HabitDefinitions.filter((h) => tracked.has(h.id));

  const doneCount = habits.filter((h) => completion[h.id] === true).length;
  const totalCount = habits.length;

  return (
    <section className="space-y-4 rounded-lg border border-slate-200 p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">Today</h2>
          <div className="text-sm text-slate-600">{toIsoDateString(date)}</div>
        </div>
        <div className="rounded-md bg-slate-50 px-3 py-2 text-sm">
          <span className="font-medium">{doneCount}</span>/{totalCount} done
        </div>
      </div>

      {habits.length === 0 ? (
        <div className="text-sm text-slate-700">
          No habits selected. Turn on habits below to start tracking.
        </div>
      ) : (
        <div className="space-y-3">
          {habits.map((habit) => {
            const checked = completion[habit.id] === true;
            return (
              <label key={habit.id} className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-sm font-medium">{habit.label}</div>
                  <div className="text-sm text-slate-600">{habit.description}</div>
                </div>
                <input
                  aria-label={`Mark complete: ${habit.label}`}
                  type="checkbox"
                  className="mt-1 h-5 w-5"
                  checked={checked}
                  onChange={(e) => onSetCompletion(habit.id, e.target.checked)}
                />
              </label>
            );
          })}
        </div>
      )}
    </section>
  );
}
