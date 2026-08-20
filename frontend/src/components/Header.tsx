export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
              <path
                d="M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M12 3v3M12 18v3M4.2 7.5l2.6 1.5M17.2 15l2.6 1.5M4.2 16.5l2.6-1.5M17.2 9l2.6-1.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Webhook Verification Playground
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              Learn, test and debug webhook signature verification.
            </p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium tracking-wide text-amber-700">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          LEARNING PROTOTYPE
        </span>
      </div>
    </header>
  );
}
