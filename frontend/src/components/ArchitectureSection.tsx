import { useState } from "react";

const FLOW = [
  { label: "Frontend — React + TypeScript", accent: "border-indigo-200 bg-indigo-50 text-indigo-800" },
  { label: "POST /api/webhooks/verify", accent: "border-violet-200 bg-violet-50 text-violet-800" },
  { label: "Express Backend", accent: "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-800" },
  { label: "Node crypto", accent: "border-sky-200 bg-sky-50 text-sky-800" },
  { label: "HMAC-SHA256", accent: "border-amber-200 bg-amber-50 text-amber-800" },
  { label: "Verification Result", accent: "border-emerald-200 bg-emerald-50 text-emerald-800" },
];

export function ArchitectureSection() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="rounded-xl border border-slate-200 border-t-4 border-t-slate-400 bg-white p-6 shadow-sm">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between text-left"
        aria-expanded={isOpen}
      >
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-600">
          <span className="h-2 w-2 rounded-full bg-slate-400" />
          Prototype Architecture
        </h2>
        <span className="text-slate-400">{isOpen ? "−" : "+"}</span>
      </button>

      {isOpen && (
        <div className="mt-4 flex flex-col items-start gap-1.5 font-mono text-xs">
          {FLOW.map((step, index) => (
            <div key={step.label}>
              <span className={`rounded border px-2.5 py-1 ${step.accent}`}>{step.label}</span>
              {index < FLOW.length - 1 && <div className="pl-3 text-slate-300">↓</div>}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
