import { readLocalStorageJson, writeLocalStorageJson } from "@/lib/local-storage";
import { IsoDateString, toIsoDateString } from "@/lib/dates";
import {
  DailyHabitCompletion,
  EmptyHabitDailyStore,
  EmptyHabitSettings,
  HabitDailyStore,
  HabitDailyStoreSchema,
  HabitId,
  HabitSettings,
  HabitSettingsSchema,
} from "./habits-model";

const SETTINGS_KEY = "dc.habits.settings.v1";
const DAILY_KEY = "dc.habits.daily.v1";

export function loadHabitSettings(): HabitSettings {
  return readLocalStorageJson(SETTINGS_KEY, HabitSettingsSchema) ?? EmptyHabitSettings;
}

export function saveHabitSettings(settings: HabitSettings): void {
  writeLocalStorageJson(SETTINGS_KEY, settings);
}

export function loadHabitDailyStore(): HabitDailyStore {
  return readLocalStorageJson(DAILY_KEY, HabitDailyStoreSchema) ?? EmptyHabitDailyStore;
}

export function saveHabitDailyStore(store: HabitDailyStore): void {
  writeLocalStorageJson(DAILY_KEY, store);
}

export function setHabitCompletionForDate(
  date: IsoDateString,
  habitId: HabitId,
  value: boolean,
): void {
  const store = loadHabitDailyStore();
  const current: DailyHabitCompletion = store.byDate[date] ?? {};
  const next: HabitDailyStore = {
    byDate: {
      ...store.byDate,
      [date]: {
        ...current,
        [habitId]: value,
      },
    },
  };
  saveHabitDailyStore(next);
}

export function getHabitCompletionForToday(now: Date = new Date()): {
  date: IsoDateString;
  completion: Record<string, boolean>;
} {
  const date = toIsoDateString(now);
  const store = loadHabitDailyStore();
  return { date, completion: store.byDate[date] ?? {} };
}
