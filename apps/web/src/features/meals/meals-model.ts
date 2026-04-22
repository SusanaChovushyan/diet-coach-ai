import { z } from "zod";

export const MealTypeSchema = z.enum(["BREAKFAST", "LUNCH", "DINNER", "SNACK"]);
export type MealType = z.infer<typeof MealTypeSchema>;

export const FoodItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  quantity: z.string().min(1).max(40),
});
export type FoodItem = z.infer<typeof FoodItemSchema>;

export const MacrosSchema = z
  .object({
    proteinG: z.number().int().min(0).max(500),
    carbsG: z.number().int().min(0).max(500),
    fatG: z.number().int().min(0).max(500),
  })
  .partial();
export type Macros = z.infer<typeof MacrosSchema>;

export const MealEntrySchema = z.object({
  id: z.string().min(1),
  mealType: MealTypeSchema,
  eatenAt: z.string().datetime(),
  calories: z.number().int().min(0).max(20000),
  macros: MacrosSchema.optional(),
  items: z.array(FoodItemSchema).min(1).max(50),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type MealEntry = z.infer<typeof MealEntrySchema>;

export const MealStoreSchema = z.object({
  meals: z.array(MealEntrySchema),
});
export type MealStore = z.infer<typeof MealStoreSchema>;

export const EmptyMealStore: MealStore = { meals: [] };

export function newId(prefix: "meal" | "item"): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : String(Date.now());
  return `${prefix}_${rand}`;
}
