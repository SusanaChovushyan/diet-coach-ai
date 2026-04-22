"use client";

import { useCallback, useEffect, useState } from "react";
import { HabitList } from "@/components/habits/HabitList";
import { DailyHabits } from "@/components/habits/DailyHabits";
import { WeeklyView } from "@/components/habits/WeeklyView";
import { HabitId } from "@/features/habits/habits-model";
import {
  getHabitCompletionForToday,
  loadHabitDailyStore,
  loadHabitSettings,
  saveHabitSettings,
  setHabitCompletionForDate,
} from "@/features/habits/habits-store";
import { IsoDateString } from "@/lib/dates";

export default function HabitsPage() {
  const [now, setNow] = useState<Date>(new Date());
  const [trackedHabitIds, setTrackedHabitIds] = useState<HabitId[]>([]);
  const [daily, setDaily] = useState<{ date: IsoDateString; completion: Record<string, boolean> }>({
    date: "1970-01-01",
    completion: {},
  });
  const [weeklyByDate, setWeeklyByDate] = useState<Record<string, Record<string, boolean>>>({});

  const reload = useCallback(() => {
    const nextNow = new Date();
    setNow(nextNow);
    const settings = loadHabitSettings();
    setTrackedHabitIds(settings.trackedHabitIds);
    setDaily(getHabitCompletionForToday(nextNow));
    setWeeklyByDate(loadHabitDailyStore().byDate);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  function toggleTracked(habitId: HabitId, nextTracked: boolean) {
    const current = new Set(trackedHabitIds);
    if (nextTracked) current.add(habitId);
    else current.delete(habitId);
    saveHabitSettings({ trackedHabitIds: [...current] });
    reload();
  }

  function setCompletion(habitId: HabitId, value: boolean) {
    setHabitCompletionForDate(daily.date, habitId, value);
    reload();
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-12">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">Habits</h1>
        <p className="text-sm text-slate-600">
          Track simple daily habits and see your weekly consistency.
        </p>
      </header>

      <DailyHabits
        date={now}
        trackedHabitIds={trackedHabitIds}
        completion={daily.completion}
        onSetCompletion={setCompletion}
      />

      <WeeklyView now={now} trackedHabitIds={trackedHabitIds} byDate={weeklyByDate} />

      <HabitList trackedHabitIds={trackedHabitIds} onToggle={toggleTracked} />
    </main>
  );
}
