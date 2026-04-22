"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { logIn } from "@/utils/auth";
import { hasProfile } from "@/utils/profile";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = useMemo(() => searchParams.get("next"), [searchParams]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const result = logIn(email, password);
    if ("error" in result) {
      setError(result.error);
      return;
    }

    if (next) {
      router.replace(next);
      return;
    }

    router.replace(hasProfile(email.trim().toLowerCase()) ? "/dashboard" : "/profile-setup");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-6 px-6 py-12">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Log in</h1>
        <p className="text-sm text-slate-600">Use your email and password.</p>
      </header>

      <form onSubmit={onSubmit} className="space-y-4 rounded-lg border border-slate-200 p-4">
        <label className="block space-y-1">
          <div className="text-sm font-medium">Email</div>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            autoComplete="email"
          />
        </label>

        <label className="block space-y-1">
          <div className="text-sm font-medium">Password</div>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            autoComplete="current-password"
          />
        </label>

        {error ? <div className="text-sm text-red-600">{error}</div> : null}

        <button
          className="w-full rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white"
          type="submit"
        >
          Log in
        </button>
      </form>

      <div className="text-sm text-slate-600">
        No account?{" "}
        <Link className="underline" href="/signup">
          Sign up
        </Link>
      </div>
    </main>
  );
}
