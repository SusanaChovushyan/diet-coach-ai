type StoredUser = { email: string; passwordHash: string };
type StoredSession = { email: string } | null;

const USERS_KEY = "users";
const SESSION_KEY = "session";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function safeJsonParse(input: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(input) as unknown };
  } catch {
    return { ok: false };
  }
}

function readUsers(): StoredUser[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(USERS_KEY);
  if (!raw) return [];

  const parsed = safeJsonParse(raw);
  if (!parsed.ok || !Array.isArray(parsed.value)) return [];

  const users: StoredUser[] = [];
  for (const item of parsed.value) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    if (typeof obj.email !== "string" || typeof obj.passwordHash !== "string") continue;
    users.push({ email: normalizeEmail(obj.email), passwordHash: obj.passwordHash });
  }
  return users;
}

function writeUsers(users: StoredUser[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function writeSession(session: StoredSession): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function readSession(): StoredSession {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;

  const parsed = safeJsonParse(raw);
  if (!parsed.ok) return null;

  if (parsed.value === null) return null;
  if (!parsed.value || typeof parsed.value !== "object") return null;

  const obj = parsed.value as Record<string, unknown>;
  if (typeof obj.email !== "string") return null;
  return { email: normalizeEmail(obj.email) };
}

export function signUp(
  email: string,
  password: string,
): { ok: true } | { error: "Email already registered" } {
  const normalized = normalizeEmail(email);
  const users = readUsers();

  if (users.some((u) => u.email === normalized)) {
    return { error: "Email already registered" };
  }

  // No hashing yet: store password as-is under passwordHash.
  const next: StoredUser[] = [...users, { email: normalized, passwordHash: password }];
  writeUsers(next);
  writeSession({ email: normalized });

  return { ok: true };
}

export function logIn(
  email: string,
  password: string,
): { ok: true } | { error: "Invalid credentials" } {
  const normalized = normalizeEmail(email);
  const users = readUsers();

  const user = users.find((u) => u.email === normalized);
  if (!user || user.passwordHash !== password) {
    return { error: "Invalid credentials" };
  }

  writeSession({ email: normalized });
  return { ok: true };
}

export function logOut(): void {
  writeSession(null);
}

export function getSession(): string | null {
  const session = readSession();
  return session?.email ?? null;
}

export function isLoggedIn(): boolean {
  return getSession() !== null;
}
