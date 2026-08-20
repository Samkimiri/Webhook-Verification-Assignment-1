const STEPS = [
  { title: "1. Receive", description: "Webhook request arrives" },
  { title: "2. Sign", description: "Generate expected HMAC signature" },
  { title: "3. Compare", description: "Compare received vs expected signature" },
  { title: "4. Decide", description: "Accept or reject the webhook" },
];

export function LearningSection() {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        How Webhook Verification Works
      </h2>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-stretch">
        {STEPS.map((step, index) => (
          <div key={step.title} className="flex flex-1 items-center gap-3">
            <div className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-sm font-semibold text-slate-800">{step.title}</p>
              <p className="mt-0.5 text-xs text-slate-500">{step.description}</p>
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
