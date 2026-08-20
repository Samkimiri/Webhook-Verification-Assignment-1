import type { TestScenario } from "../types/webhook";
import { TEST_SCENARIOS } from "../utils/testScenarios";

interface QuickTestScenariosProps {
  onLoadScenario: (scenario: TestScenario) => void;
}

const SCENARIO_STYLES: Record<TestScenario["id"], string> = {
  valid: "border-l-emerald-400 hover:border-emerald-300 hover:bg-emerald-50/50",
  "invalid-signature": "border-l-red-400 hover:border-red-300 hover:bg-red-50/50",
  "modified-payload": "border-l-amber-400 hover:border-amber-300 hover:bg-amber-50/50",
};

export function QuickTestScenarios({ onLoadScenario }: QuickTestScenariosProps) {
  return (
    <section className="rounded-xl border border-slate-200 border-t-4 border-t-amber-400 bg-white p-6 shadow-sm">
      <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-amber-700">
        <span className="h-2 w-2 rounded-full bg-amber-500" />
        Quick Test Scenarios
      </h2>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {TEST_SCENARIOS.map((scenario) => (
          <button
            key={scenario.id}
            type="button"
            onClick={() => onLoadScenario(scenario)}
            className={`rounded-lg border border-l-4 border-slate-200 px-4 py-3 text-left transition-colors ${SCENARIO_STYLES[scenario.id]}`}
          >
            <p className="text-sm font-semibold text-slate-800">{scenario.label}</p>
            <p className="mt-1 text-xs text-slate-500">{scenario.description}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
