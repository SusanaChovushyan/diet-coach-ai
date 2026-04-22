import { z } from "zod";

export const HabitIdSchema = z.enum([
  "drink_water",
  "eat_breakfast",
  "avoid_late_snacking",
  "eat_vegetables",
  "stay_within_calorie_goal",
]);
export type HabitId = z.infer<typeof HabitIdSchema>;

export type HabitDefinition = {
  id: HabitId;
  label: string;
  description: string;
};

export const HabitDefinitions: readonly HabitDefinition[] = [
  {
    id: "drink_water",
    label: "Drink enough water",
    description: "Aim for steady hydration throughout the day.",
  },
  {
    id: "eat_breakfast",
    label: "Eat breakfast",
    description: "Have a morning meal (even small counts).",
  },
  {
    id: "avoid_late_snacking",
    label: "Avoid late-night snacking",
    description: "Try to stop eating 2–3 hours before bed.",
  },
  {
    id: "eat_vegetables",
    label: "Eat vegetables",
    description: "Include vegetables in at least one meal.",
  },
  {
    id: "stay_within_calorie_goal",
    label: "Stay within calorie goal",
    description: "Keep total calories within your daily target.",
  },
] as const;

export const HabitSettingsSchema = z.object({
  trackedHabitIds: z.array(HabitIdSchema),
});
export type HabitSettings = z.infer<typeof HabitSettingsSchema>;

export const EmptyHabitSettings: HabitSettings = {
  trackedHabitIds: HabitDefinitions.map((h) => h.id),
};

export const DailyHabitCompletionSchema = z.record(z.string(), z.boolean());
export type DailyHabitCompletion = Partial<Record<HabitId, boolean>>;

export const HabitDailyStoreSchema = z.object({
  byDate: z.record(z.string(), DailyHabitCompletionSchema),
});
export type HabitDailyStore = z.infer<typeof HabitDailyStoreSchema>;

export const EmptyHabitDailyStore: HabitDailyStore = { byDate: {} };
