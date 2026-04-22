export type UserProfile = {
  age: number;
  sex: "male" | "female" | "other";
  heightCm: number;
  weightKg: number;
  goal: "maintain" | "lose" | "gain";
  activity: "sedentary" | "light" | "moderate" | "active";
  calorieTargetKcal: number;
};

const PROFILE_KEY = "profile";

type ProfileStore = Record<string, UserProfile>;

function safeJsonParse(input: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(input) as unknown };
  } catch {
    return { ok: false };
  }
}

function readProfileStore(): ProfileStore {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(PROFILE_KEY);
  if (!raw) return {};
  const parsed = safeJsonParse(raw);
  if (!parsed.ok || !parsed.value || typeof parsed.value !== "object") return {};
  return parsed.value as ProfileStore;
}

function writeProfileStore(store: ProfileStore): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(store));
}

export function getProfile(email: string): UserProfile | null {
  const store = readProfileStore();
  return store[email] ?? null;
}

export function saveProfile(email: string, profile: UserProfile): void {
  const store = readProfileStore();
  const next: ProfileStore = { ...store, [email]: profile };
  writeProfileStore(next);
}

export function hasProfile(email: string): boolean {
  return getProfile(email) !== null;
}
