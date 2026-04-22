"use client";

import Link from "next/link";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { getSession, logOut } from "@/utils/auth";

export default function SettingsPage() {
  return (
    <ProtectedRoute>
      <SettingsInner />
    </ProtectedRoute>
  );
}

function SettingsInner() {
  const email = getSession();

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-12">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-slate-600">Signed in as {email}</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Profile</h2>
        <ProfileForm mode="settings" />
      </section>

      <section className="rounded-lg border border-slate-200 p-4 text-sm">
        <div className="flex gap-3">
          <Link className="underline" href="/dashboard">
            Back to dashboard
          </Link>
          <button
            className="underline"
            onClick={() => {
              logOut();
              window.location.href = "/login";
            }}
          >
            Log out
          </button>
        </div>
      </section>
    </main>
  );
}
