"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { getSession } from "@/utils/auth";
import { calculateCalorieTarget } from "@/utils/calorieCalculator";
import { getProfile, saveProfile, type UserProfile } from "@/utils/profile";

type HeightUnit = "cm" | "ftin";
type WeightUnit = "kg" | "lbs";

type ProfileFormProps = {
  mode: "profile-setup" | "settings";
};

type FormState = {
  age: number;
  sex: "male" | "female" | "other";
  goal: "maintain" | "lose" | "gain";
  activity: "sedentary" | "light" | "moderate" | "active";
  heightUnit: HeightUnit;
  heightCm: number;
  heightFt: number;
  heightIn: number;
  weightUnit: WeightUnit;
  weightKg: number;
  weightLbs: number;
};

const DefaultState: FormState = {
  age: 25,
  sex: "other",
  goal: "maintain",
  activity: "moderate",
  heightUnit: "cm",
  heightCm: 170,
  heightFt: 5,
  heightIn: 7,
  weightUnit: "kg",
  weightKg: 70,
  weightLbs: 154,
};

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function ftInToCm(ft: number, inches: number): number {
  return (ft * 12 + inches) * 2.54;
}

function cmToFtIn(cm: number): { ft: number; inches: number } {
  const totalIn = cm / 2.54;
  const ft = Math.floor(totalIn / 12);
  const inches = Math.round(totalIn - ft * 12);
  return { ft, inches };
}

function lbsToKg(lbs: number): number {
  return lbs * 0.45359237;
}

function kgToLbs(kg: number): number {
  return kg / 0.45359237;
}

function goalLabel(goal: FormState["goal"]): string {
  switch (goal) {
    case "maintain":
      return "Maintain weight";
    case "lose":
      return "Lose fat";
    case "gain":
      return "Gain muscle";
  }
}

function activityLabel(activity: FormState["activity"]): { title: string; desc: string } {
  switch (activity) {
    case "sedentary":
      return { title: "Sedentary", desc: "Little to no exercise, mostly sitting." };
    case "light":
      return { title: "Lightly active", desc: "Light exercise 1–3 days/week." };
    case "moderate":
      return { title: "Moderately active", desc: "Moderate exercise 3–5 days/week." };
    case "active":
      return { title: "Very active", desc: "Hard exercise 6–7 days/week." };
  }
}

export function ProfileForm({ mode }: ProfileFormProps) {
  const router = useRouter();
  const email = getSession();

  const [state, setState] = useState<FormState>(DefaultState);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<number | null>(null);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (!email) return;
    const existing = getProfile(email);
    if (!existing) return;

    const ftIn = cmToFtIn(existing.heightCm);
    const lbs = kgToLbs(existing.weightKg);

    setState((s) => ({
      ...s,
      age: existing.age,
      sex: existing.sex,
      goal: existing.goal,
      activity: existing.activity,
      heightCm: existing.heightCm,
      heightFt: ftIn.ft,
      heightIn: ftIn.inches,
      weightKg: existing.weightKg,
      weightLbs: round1(lbs),
    }));
  }, [email]);

  const metric = useMemo(() => {
    const heightCm =
      state.heightUnit === "cm" ? state.heightCm : ftInToCm(state.heightFt, state.heightIn);
    const weightKg = state.weightUnit === "kg" ? state.weightKg : lbsToKg(state.weightLbs);
    return {
      age: state.age,
      sex: state.sex,
      heightCm,
      weightKg,
      goal: state.goal,
      activity: state.activity,
    };
  }, [state]);

  function validate(): string | null {
    if (!email) return "Not logged in.";
    if (!Number.isFinite(metric.age) || metric.age <= 0) return "Enter a valid age.";
    if (!Number.isFinite(metric.heightCm) || metric.heightCm <= 0) return "Enter a valid height.";
    if (!Number.isFinite(metric.weightKg) || metric.weightKg <= 0) return "Enter a valid weight.";
    return null;
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    const sexForBmr = metric.sex === "female" ? "female" : "male"; // "other" uses male BMR
    const calorieTargetKcal = calculateCalorieTarget({
      age: metric.age,
      sex: sexForBmr,
      heightCm: metric.heightCm,
      weightKg: metric.weightKg,
      goal: metric.goal,
      activity: metric.activity,
    });

    const profile: UserProfile = {
      age: metric.age,
      sex: metric.sex,
      heightCm: Math.round(metric.heightCm),
      weightKg: round1(metric.weightKg),
      goal: metric.goal,
      activity: metric.activity,
      calorieTargetKcal,
    };

    saveProfile(email!, profile);
    setResult(calorieTargetKcal);

    if (mode === "profile-setup") {
      setRedirecting(true);
      window.setTimeout(() => router.replace("/dashboard"), 2000);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-lg border border-slate-200 p-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1">
          <div className="text-sm font-medium">Age</div>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            type="number"
            inputMode="numeric"
            value={state.age}
            onChange={(e) =>
              setState((s) => ({ ...s, age: clamp(Number(e.target.value), 1, 120) }))
            }
          />
        </label>

        <label className="block space-y-1">
          <div className="text-sm font-medium">Sex</div>
          <select
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={state.sex}
            onChange={(e) => setState((s) => ({ ...s, sex: e.target.value as FormState["sex"] }))}
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
          <div className="text-xs text-slate-600">For “Other”, we use the male BMR variant.</div>
        </label>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm font-medium">Height</div>
          <div className="flex gap-2">
            <button
              type="button"
              className={`rounded-md border px-3 py-1 text-xs ${state.heightUnit === "cm" ? "border-slate-900" : "border-slate-300"}`}
              onClick={() =>
                setState((s) => ({
                  ...s,
                  heightUnit: "cm",
                  heightCm: Math.round(ftInToCm(s.heightFt, s.heightIn)),
                }))
              }
            >
              cm
            </button>
            <button
              type="button"
              className={`rounded-md border px-3 py-1 text-xs ${state.heightUnit === "ftin" ? "border-slate-900" : "border-slate-300"}`}
              onClick={() => {
                const ftIn = cmToFtIn(state.heightCm);
                setState((s) => ({
                  ...s,
                  heightUnit: "ftin",
                  heightFt: ftIn.ft,
                  heightIn: ftIn.inches,
                }));
              }}
            >
              ft/in
            </button>
          </div>
        </div>

        {state.heightUnit === "cm" ? (
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            type="number"
            inputMode="numeric"
            value={state.heightCm}
            onChange={(e) =>
              setState((s) => ({ ...s, heightCm: clamp(Number(e.target.value), 50, 260) }))
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <div className="text-xs text-slate-600">Feet</div>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                type="number"
                inputMode="numeric"
                value={state.heightFt}
                onChange={(e) =>
                  setState((s) => ({ ...s, heightFt: clamp(Number(e.target.value), 1, 8) }))
                }
              />
            </label>
            <label className="block space-y-1">
              <div className="text-xs text-slate-600">Inches</div>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                type="number"
                inputMode="numeric"
                value={state.heightIn}
                onChange={(e) =>
                  setState((s) => ({ ...s, heightIn: clamp(Number(e.target.value), 0, 11) }))
                }
              />
            </label>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm font-medium">Weight</div>
          <div className="flex gap-2">
            <button
              type="button"
              className={`rounded-md border px-3 py-1 text-xs ${state.weightUnit === "kg" ? "border-slate-900" : "border-slate-300"}`}
              onClick={() =>
                setState((s) => ({
                  ...s,
                  weightUnit: "kg",
                  weightKg: round1(lbsToKg(s.weightLbs)),
                }))
              }
            >
              kg
            </button>
            <button
              type="button"
              className={`rounded-md border px-3 py-1 text-xs ${state.weightUnit === "lbs" ? "border-slate-900" : "border-slate-300"}`}
              onClick={() =>
                setState((s) => ({
                  ...s,
                  weightUnit: "lbs",
                  weightLbs: round1(kgToLbs(s.weightKg)),
                }))
              }
            >
              lbs
            </button>
          </div>
        </div>

        {state.weightUnit === "kg" ? (
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            type="number"
            inputMode="decimal"
            value={state.weightKg}
            onChange={(e) =>
              setState((s) => ({ ...s, weightKg: clamp(Number(e.target.value), 20, 500) }))
            }
          />
        ) : (
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            type="number"
            inputMode="decimal"
            value={state.weightLbs}
            onChange={(e) =>
              setState((s) => ({ ...s, weightLbs: clamp(Number(e.target.value), 44, 1100) }))
            }
          />
        )}
      </section>

      <label className="block space-y-1">
        <div className="text-sm font-medium">Goal</div>
        <select
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          value={state.goal}
          onChange={(e) => setState((s) => ({ ...s, goal: e.target.value as FormState["goal"] }))}
        >
          <option value="maintain">{goalLabel("maintain")}</option>
          <option value="lose">{goalLabel("lose")}</option>
          <option value="gain">{goalLabel("gain")}</option>
        </select>
      </label>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Activity level</legend>

        {(["sedentary", "light", "moderate", "active"] as const).map((a) => {
          const meta = activityLabel(a);
          const checked = state.activity === a;
          return (
            <label
              key={a}
              className={`flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2 text-sm ${
                checked ? "border-slate-900 bg-slate-50" : "border-slate-300"
              }`}
            >
              <input
                type="radio"
                name="activity"
                className="mt-1"
                checked={checked}
                onChange={() => setState((s) => ({ ...s, activity: a }))}
              />
              <div>
                <div className="font-medium">{meta.title}</div>
                <div className="text-xs text-slate-600">{meta.desc}</div>
              </div>
            </label>
          );
        })}
      </fieldset>

      {error ? <div className="text-sm text-red-600">{error}</div> : null}

      {result !== null ? (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm">
          <div className="font-medium">
            Your estimated daily target: {result} kcal (Mifflin-St Jeor)
          </div>
          {redirecting ? (
            <div className="mt-1 text-xs text-emerald-800">Redirecting to dashboard…</div>
          ) : null}
        </div>
      ) : null}

      <button
        className="w-full rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white"
        type="submit"
      >
        {mode === "profile-setup" ? "Save & continue" : "Save profile"}
      </button>
    </form>
  );
}
