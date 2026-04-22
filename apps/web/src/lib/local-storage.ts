import { z } from "zod";

const StorageKeySchema = z.enum([
  "dc.meals.v1",
  "dc.habits.settings.v1",
  "dc.habits.daily.v1",
  "dc.recs.dismissed.v1",
  "dc.recs.tried.v1",
]);

export type StorageKey = z.infer<typeof StorageKeySchema>;

export function readLocalStorageJson<T>(key: StorageKey, schema: z.ZodType<T>): T | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(key);
  if (raw === null) return null;

  const parsedJson = safeJsonParse(raw);
  if (!parsedJson.ok) return null;

  const parsed = schema.safeParse(parsedJson.value);
  if (!parsed.success) return null;
  return parsed.data;
}

export function writeLocalStorageJson<T>(key: StorageKey, value: T): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

type JsonParseOk = { ok: true; value: unknown };
type JsonParseErr = { ok: false };

function safeJsonParse(input: string): JsonParseOk | JsonParseErr {
  try {
    return { ok: true, value: JSON.parse(input) as unknown };
  } catch {
    return { ok: false };
  }
}
