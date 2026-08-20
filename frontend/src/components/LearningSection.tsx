const STEPS = [
  { title: "1. Receive", description: "Webhook request arrives", accent: "bg-indigo-500" },
  { title: "2. Sign", description: "Generate expected HMAC signature", accent: "bg-violet-500" },
  { title: "3. Compare", description: "Compare received vs expected signature", accent: "bg-fuchsia-500" },
  { title: "4. Decide", description: "Accept or reject the webhook", accent: "bg-emerald-500" },
];

export function LearningSection() {
  return (
    <section className="rounded-xl border border-slate-200 border-t-4 border-t-sky-500 bg-white p-6 shadow-sm">
      <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-sky-700">
        <span className="h-2 w-2 rounded-full bg-sky-500" />
        How Webhook Verification Works
      </h2>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-stretch">
        {STEPS.map((step, index) => (
          <div key={step.title} className="flex flex-1 items-center gap-3">
            <div className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${step.accent}`} />
                <p className="text-sm font-semibold text-slate-800">{step.title}</p>
              </div>
              <p className="mt-1 text-xs text-slate-500">{step.description}</p>
            </div>
            {index < STEPS.length - 1 && (
              <span className="hidden shrink-0 text-slate-300 sm:block" aria-hidden>
                →
              </span>
            )}
          </div>
        ))}
      </div>

      <p className="mt-5 text-sm text-slate-500">
        Webhook verification helps ensure that incoming events are authentic and have not been
        modified.
      </p>
    </section>
  );
}
