"use client";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ProfileForm } from "@/components/profile/ProfileForm";

export default function ProfileSetupPage() {
  return (
    <ProtectedRoute>
      <main className="mx-auto flex min-h-screen max-w-md flex-col gap-6 px-6 py-12">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Profile setup</h1>
          <p className="text-sm text-slate-600">Complete this once to get your calorie target.</p>
        </header>

        <ProfileForm mode="profile-setup" />
      </main>
    </ProtectedRoute>
  );
}
