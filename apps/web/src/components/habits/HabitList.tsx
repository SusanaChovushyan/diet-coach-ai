"use client";

import { HabitDefinitions, HabitId } from "@/features/habits/habits-model";

type HabitListProps = {
  trackedHabitIds: HabitId[];
  onToggle: (habitId: HabitId, nextTracked: boolean) => void;
};

export function HabitList({ trackedHabitIds, onToggle }: HabitListProps) {
  const tracked = new Set(trackedHabitIds);

  return (
    <section className="space-y-4 rounded-lg border border-slate-200 p-4">
      <h2 className="text-lg font-semibold">Habits to track</h2>
      <div className="space-y-3">
        {HabitDefinitions.map((habit) => {
          const isTracked = tracked.has(habit.id);
          return (
            <label key={habit.id} className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-sm font-medium">{habit.label}</div>
                <div className="text-sm text-slate-600">{habit.description}</div>
              </div>
              <input
                aria-label={`Track habit: ${habit.label}`}
                type="checkbox"
                className="mt-1 h-5 w-5"
                checked={isTracked}
                onChange={(e) => onToggle(habit.id, e.target.checked)}
              />
            </label>
          );
        })}
      </div>
    </section>
  );
}
