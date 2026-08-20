import { useState } from "react";

const FLOW = [
  "Frontend — React + TypeScript",
  "POST /api/webhooks/verify",
  "Express Backend",
  "Node crypto",
  "HMAC-SHA256",
  "Verification Result",
];

export function ArchitectureSection() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between text-left"
        aria-expanded={isOpen}
      >
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Prototype Architecture
        </h2>
        <span className="text-slate-400">{isOpen ? "−" : "+"}</span>
      </button>

      {isOpen && (
        <div className="mt-4 flex flex-col items-start gap-1.5 font-mono text-xs text-slate-600">
          {FLOW.map((step, index) => (
            <div key={step}>
              <span className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1">{step}</span>
              {index < FLOW.length - 1 && <div className="pl-3 text-slate-300">↓</div>}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
