export type CalorieProfile = {
  age: number;
  sex: "male" | "female";
  heightCm: number;
  weightKg: number;
  goal: "maintain" | "lose" | "gain";
  activity: "sedentary" | "light" | "moderate" | "active";
};

/**
 * Mifflin-St Jeor equation:
 *   Men:   BMR = 10×weight(kg) + 6.25×height(cm) − 5×age + 5
 *   Women: BMR = 10×weight(kg) + 6.25×height(cm) − 5×age − 161
 */
export function calculateCalorieTarget(profile: CalorieProfile): number {
  const { age, heightCm, weightKg } = profile;

  const bmr =
    profile.sex === "female"
      ? 10 * weightKg + 6.25 * heightCm - 5 * age - 161
      : 10 * weightKg + 6.25 * heightCm - 5 * age + 5;

  const activityMultiplier: Record<CalorieProfile["activity"], number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
  };

  const tdee = bmr * activityMultiplier[profile.activity];

  const goalAdjustment: Record<CalorieProfile["goal"], number> = {
    maintain: 0,
    lose: -500,
    gain: 300,
  };

  return Math.round(tdee + goalAdjustment[profile.goal]);
}
