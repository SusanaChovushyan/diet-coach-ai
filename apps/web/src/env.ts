import { z } from "zod";

const clientSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_APP_NAME: z.string().min(1),
});

const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]),
  NEXTAUTH_SECRET: z.string().min(32),
  NEXTAUTH_URL: z.string().url(),
  DATABASE_URL: z.string().min(1),
});

function formatZodIssues(issues: z.ZodIssue[]): string {
  const lines = issues.map((issue) => {
    const path = issue.path.join(".") || "(root)";
    return `- ${path}: ${issue.message}`;
  });
  return lines.join("\n");
}

function parseOrThrow<T extends z.ZodTypeAny>(
  schema: T,
  envSource: Record<string, string | undefined>,
  label: string,
): z.infer<T> {
  const parsed = schema.safeParse(envSource);
  if (parsed.success) return parsed.data;

  const message = [
    `Invalid environment variables (${label}).`,
    "Fix your .env file (start from .env.example).",
    "",
    formatZodIssues(parsed.error.issues),
  ].join("\n");

  throw new Error(message);
}

const client = parseOrThrow(clientSchema, process.env, "client");

const server =
  typeof window === "undefined"
    ? parseOrThrow(serverSchema, process.env, "server")
    : (() => {
        throw new Error(
          "Server environment variables were accessed in the browser. Import client env only.",
        );
      })();

export const env = {
  client,
  server,
} as const;

export type Env = typeof env;
