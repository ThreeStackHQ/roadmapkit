export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950">
      <div className="text-center">
        <h1 className="text-6xl font-bold tracking-tight text-white">
          Roadmap<span className="text-violet-500">Kit</span>
        </h1>
        <p className="mt-4 text-xl text-slate-400">
          Public roadmap &amp; feature voting for your product
        </p>
        <div className="mt-8 flex gap-4 justify-center">
          <a
            href="/signup"
            className="rounded-lg bg-violet-500 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-600 transition-colors"
          >
            Get Started
          </a>
          <a
            href="/login"
            className="rounded-lg border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-300 hover:border-slate-600 transition-colors"
          >
            Sign In
          </a>
        </div>
      </div>
    </main>
  );
}
