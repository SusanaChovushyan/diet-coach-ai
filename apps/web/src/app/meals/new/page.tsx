"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { MealLogger } from "@/components/meals/MealLogger";
import { loadMeals } from "@/features/meals/meals-store";

export default function NewMealPage() {
  const router = useRouter();
  const [editId, setEditId] = useState<string | null>(null);

  const initialMeal = useMemo(() => {
    if (!editId) return undefined;
    return loadMeals().find((m) => m.id === editId);
  }, [editId]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setEditId(params.get("edit"));
  }, []);

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-12">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">{initialMeal ? "Edit meal" : "Log a meal"}</h1>
        <p className="text-sm text-slate-600">Add what you ate and an estimate of calories.</p>
      </header>

      <MealLogger
        initialMeal={initialMeal}
        onSaved={() => {
          router.push("/meals");
        }}
      />
    </main>
  );
}
