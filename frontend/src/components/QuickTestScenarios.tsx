import type { TestScenario } from "../types/webhook";
import { TEST_SCENARIOS } from "../utils/testScenarios";

interface QuickTestScenariosProps {
  onLoadScenario: (scenario: TestScenario) => void;
}

export function QuickTestScenarios({ onLoadScenario }: QuickTestScenariosProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        Quick Test Scenarios
      </h2>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {TEST_SCENARIOS.map((scenario) => (
          <button
            key={scenario.id}
            type="button"
            onClick={() => onLoadScenario(scenario)}
            className="rounded-lg border border-slate-200 px-4 py-3 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/50"
          >
            <p className="text-sm font-semibold text-slate-800">{scenario.label}</p>
            <p className="mt-1 text-xs text-slate-500">{scenario.description}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
