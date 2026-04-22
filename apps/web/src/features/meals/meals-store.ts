import { readLocalStorageJson, writeLocalStorageJson } from "@/lib/local-storage";
import { addDays, endOfDay, startOfDay } from "@/lib/dates";
import { EmptyMealStore, MealEntry, MealStoreSchema } from "./meals-model";

const MEALS_KEY = "dc.meals.v1";

export function loadMeals(): MealEntry[] {
  const store = readLocalStorageJson(MEALS_KEY, MealStoreSchema) ?? EmptyMealStore;
  return store.meals;
}

export function saveMeals(meals: MealEntry[]): void {
  writeLocalStorageJson(MEALS_KEY, { meals });
}

export function upsertMeal(entry: MealEntry): void {
  const meals = loadMeals();
  const idx = meals.findIndex((m) => m.id === entry.id);
  const nextMeals =
    idx === -1 ? [entry, ...meals] : meals.map((m) => (m.id === entry.id ? entry : m));
  saveMeals(nextMeals);
}

export function deleteMeal(mealId: string): void {
  const meals = loadMeals();
  saveMeals(meals.filter((m) => m.id !== mealId));
}

export function getMealsForDay(day: Date): MealEntry[] {
  const from = startOfDay(day).getTime();
  const to = endOfDay(day).getTime();
  return loadMeals().filter((m) => {
    const t = new Date(m.eatenAt).getTime();
    return t >= from && t <= to;
  });
}

export function getMealsForLastNDays(days: number, now: Date = new Date()): MealEntry[] {
  const from = startOfDay(addDays(now, -days + 1)).getTime();
  const to = endOfDay(now).getTime();
  return loadMeals().filter((m) => {
    const t = new Date(m.eatenAt).getTime();
    return t >= from && t <= to;
  });
}
