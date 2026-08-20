export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Webhook Verification Playground
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Learn, test and debug webhook signature verification.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium tracking-wide text-amber-700">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          LEARNING PROTOTYPE
        </span>
      </div>
    </header>
  );
}
