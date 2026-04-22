export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Diet & Habit Coach</h1>
        <p className="text-slate-600">Track meals and daily habits with simple local storage.</p>
      </header>

      <section className="rounded-lg border border-slate-200 p-4">
        <h2 className="font-medium">Quick links</h2>
        <div className="mt-3 flex flex-col gap-2 text-sm">
          <a className="underline" href="/login">
            Login
          </a>
          <a className="underline" href="/signup">
            Signup
          </a>
          <a className="underline" href="/dashboard">
            Dashboard (protected)
          </a>
          <a className="underline" href="/meals">
            Meals
          </a>
          <a className="underline" href="/habits">
            Habits
          </a>
          <a className="underline" href="/insights">
            Habit analysis
          </a>
        </div>
      </section>
    </main>
  );
}
