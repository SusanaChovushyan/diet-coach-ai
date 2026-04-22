"use client";

import { useMemo } from "react";
import { addDays, IsoDateString, toIsoDateString } from "@/lib/dates";
import { HabitDefinitions, HabitId } from "@/features/habits/habits-model";

type WeeklyViewProps = {
  now: Date;
  trackedHabitIds: HabitId[];
  byDate: Record<string, Record<string, boolean>>;
};

function last7Days(now: Date): IsoDateString[] {
  const days: IsoDateString[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    days.push(toIsoDateString(addDays(now, -i)));
  }
  return days;
}

export function WeeklyView({ now, trackedHabitIds, byDate }: WeeklyViewProps) {
  const tracked = useMemo(() => new Set(trackedHabitIds), [trackedHabitIds]);
  const habits = HabitDefinitions.filter((h) => tracked.has(h.id));
  const days = useMemo(() => last7Days(now), [now]);

  const perDayDone = days.map((day) => {
    const completion = byDate[day] ?? {};
    const total = habits.length;
    const done = habits.filter((h) => completion[h.id] === true).length;
    return { day, done, total };
  });

  const perHabit = habits.map((habit) => {
    const values = days.map((day) => (byDate[day]?.[habit.id] === true ? 1 : 0));
    const doneCount = values.reduce<number>((a, b) => a + b, 0);
    const rate = values.length === 0 ? 0 : Math.round((doneCount / values.length) * 100);

    let streak = 0;
    for (let i = values.length - 1; i >= 0; i -= 1) {
      if (values[i] === 1) streak += 1;
      else break;
    }

    return { habitId: habit.id, label: habit.label, rate, streak };
  });

  return (
    <section className="space-y-4 rounded-lg border border-slate-200 p-4">
      <h2 className="text-lg font-semibold">Past 7 days</h2>

      {habits.length === 0 ? (
        <div className="text-sm text-slate-700">
          Select habits to start seeing weekly consistency.
        </div>
      ) : (
        <>
          <div className="space-y-2">
            <div className="text-sm font-medium">Daily completion</div>
            <div className="grid grid-cols-7 gap-2">
              {perDayDone.map(({ day, done, total }) => {
                const pct = total === 0 ? 0 : Math.round((done / total) * 100);
                return (
                  <div key={day} className="rounded-md border border-slate-200 p-2">
                    <div className="text-[11px] text-slate-600">{day.slice(5)}</div>
                    <div className="mt-2 h-2 w-full rounded bg-slate-100">
                      <div className="h-2 rounded bg-slate-900" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="mt-1 text-[11px] text-slate-700">
                      {done}/{total}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-medium">Per-habit consistency</div>
            <div className="space-y-2">
              {perHabit.map((h) => (
                <div
                  key={h.habitId}
                  className="flex items-center justify-between gap-3 rounded-md bg-slate-50 p-3"
                >
                  <div className="text-sm font-medium">{h.label}</div>
                  <div className="text-sm text-slate-700">
                    {h.rate}% · streak {h.streak}d
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
