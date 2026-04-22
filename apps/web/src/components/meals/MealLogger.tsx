"use client";

import { useMemo, useState } from "react";
import { MealEntry, MealType, newId } from "@/features/meals/meals-model";
import { upsertMeal } from "@/features/meals/meals-store";

type MealLoggerProps = {
  initialMeal?: MealEntry;
  onSaved: () => void;
};

const MealTypeLabels: Record<MealType, string> = {
  BREAKFAST: "Breakfast",
  LUNCH: "Lunch",
  DINNER: "Dinner",
  SNACK: "Snack",
};

export function MealLogger({ initialMeal, onSaved }: MealLoggerProps) {
  const nowIso = useMemo(() => new Date().toISOString(), []);
  const [mealType, setMealType] = useState<MealType>(initialMeal?.mealType ?? "BREAKFAST");
  const [eatenAt, setEatenAt] = useState<string>(initialMeal?.eatenAt ?? nowIso);
  const [calories, setCalories] = useState<number>(initialMeal?.calories ?? 0);

  const [proteinG, setProteinG] = useState<number | "">(initialMeal?.macros?.proteinG ?? "");
  const [carbsG, setCarbsG] = useState<number | "">(initialMeal?.macros?.carbsG ?? "");
  const [fatG, setFatG] = useState<number | "">(initialMeal?.macros?.fatG ?? "");

  const [items, setItems] = useState(
    initialMeal?.items ?? [{ id: newId("item"), name: "", quantity: "" }],
  );
  const [error, setError] = useState<string | null>(null);

  function updateItem(itemId: string, patch: { name?: string; quantity?: string }) {
    setItems((prev) => prev.map((it) => (it.id === itemId ? { ...it, ...patch } : it)));
  }

  function addItem() {
    setItems((prev) => [...prev, { id: newId("item"), name: "", quantity: "" }]);
  }

  function removeItem(itemId: string) {
    setItems((prev) => prev.filter((it) => it.id !== itemId));
  }

  function parseOptionalInt(value: number | ""): number | undefined {
    if (value === "") return undefined;
    return value;
  }

  function toDatetimeLocalValue(iso: string): string {
    const date = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, "0");
    const yyyy = date.getFullYear();
    const mm = pad(date.getMonth() + 1);
    const dd = pad(date.getDate());
    const hh = pad(date.getHours());
    const min = pad(date.getMinutes());
    return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
  }

  function fromDatetimeLocalValue(value: string): string {
    const date = new Date(value);
    return date.toISOString();
  }

  function validate(): { ok: true } | { ok: false; message: string } {
    const cleaned = items
      .map((it) => ({ ...it, name: it.name.trim(), quantity: it.quantity.trim() }))
      .filter((it) => it.name.length > 0 || it.quantity.length > 0);

    if (cleaned.length === 0) return { ok: false, message: "Add at least one food item." };
    if (cleaned.some((it) => it.name.length === 0))
      return { ok: false, message: "Each food item needs a name." };
    if (cleaned.some((it) => it.quantity.length === 0))
      return { ok: false, message: "Each food item needs a quantity." };
    if (!Number.isFinite(calories) || calories < 0)
      return { ok: false, message: "Calories must be 0 or more." };
    return { ok: true };
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const validation = validate();
    if (!validation.ok) {
      setError(validation.message);
      return;
    }

    const cleanedItems = items
      .map((it) => ({ ...it, name: it.name.trim(), quantity: it.quantity.trim() }))
      .filter((it) => it.name.length > 0 || it.quantity.length > 0);

    const now = new Date().toISOString();
    const next: MealEntry = {
      id: initialMeal?.id ?? newId("meal"),
      mealType,
      eatenAt,
      calories,
      macros:
        proteinG === "" && carbsG === "" && fatG === ""
          ? undefined
          : {
              proteinG: parseOptionalInt(proteinG),
              carbsG: parseOptionalInt(carbsG),
              fatG: parseOptionalInt(fatG),
            },
      items: cleanedItems,
      createdAt: initialMeal?.createdAt ?? now,
      updatedAt: now,
    };

    upsertMeal(next);
    onSaved();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {error ? (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1">
          <div className="text-sm font-medium">Meal type</div>
          <select
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2"
            value={mealType}
            onChange={(e) => setMealType(e.target.value as MealType)}
          >
            {Object.entries(MealTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <div className="text-sm font-medium">Time</div>
          <input
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2"
            type="datetime-local"
            value={toDatetimeLocalValue(eatenAt)}
            onChange={(e) => setEatenAt(fromDatetimeLocalValue(e.target.value))}
            required
          />
        </label>
      </div>

      <label className="space-y-1">
        <div className="text-sm font-medium">Estimated calories</div>
        <input
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2"
          type="number"
          min={0}
          value={Number.isFinite(calories) ? String(calories) : "0"}
          onChange={(e) => setCalories(e.target.value === "" ? 0 : Number(e.target.value))}
          required
        />
      </label>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-sm font-medium">Food items</div>
          <button
            type="button"
            className="text-sm font-medium text-slate-700 underline"
            onClick={addItem}
          >
            Add item
          </button>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={item.id} className="grid gap-3 sm:grid-cols-12">
              <label className="space-y-1 sm:col-span-6">
                <div className="text-sm text-slate-600">Item</div>
                <input
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2"
                  value={item.name}
                  onChange={(e) => updateItem(item.id, { name: e.target.value })}
                  placeholder="e.g. Grilled chicken"
                />
              </label>
              <label className="space-y-1 sm:col-span-4">
                <div className="text-sm text-slate-600">Quantity</div>
                <input
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2"
                  value={item.quantity}
                  onChange={(e) => updateItem(item.id, { quantity: e.target.value })}
                  placeholder="e.g. 200 g"
                />
              </label>
              <div className="sm:col-span-2 sm:flex sm:items-end">
                <button
                  type="button"
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 disabled:opacity-50"
                  onClick={() => removeItem(item.id)}
                  disabled={items.length === 1 && idx === 0}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="text-sm font-medium">Macros (optional)</div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1">
            <div className="text-sm text-slate-600">Protein (g)</div>
            <input
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2"
              type="number"
              min={0}
              value={proteinG === "" ? "" : String(proteinG)}
              onChange={(e) => setProteinG(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </label>
          <label className="space-y-1">
            <div className="text-sm text-slate-600">Carbs (g)</div>
            <input
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2"
              type="number"
              min={0}
              value={carbsG === "" ? "" : String(carbsG)}
              onChange={(e) => setCarbsG(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </label>
          <label className="space-y-1">
            <div className="text-sm text-slate-600">Fat (g)</div>
            <input
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2"
              type="number"
              min={0}
              value={fatG === "" ? "" : String(fatG)}
              onChange={(e) => setFatG(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </label>
        </div>
      </div>

      <button
        type="submit"
        className="w-full rounded-md bg-slate-900 px-4 py-2 text-white sm:w-auto"
      >
        Save meal
      </button>
    </form>
  );
}
