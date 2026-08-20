import type { VerifyResponse } from "../types/webhook";
import { isVerifySuccessResponse } from "../types/webhook";

interface VerificationResultPanelProps {
  result: VerifyResponse | null;
  errorMessage: string | null;
}

function topBorderFor(result: VerifyResponse | null, errorMessage: string | null): string {
  if (errorMessage) return "border-t-amber-500";
  if (result === null) return "border-t-violet-400";
  if (isVerifySuccessResponse(result)) return result.verified ? "border-t-emerald-500" : "border-t-red-500";
  return "border-t-amber-500";
}

export function VerificationResultPanel({ result, errorMessage }: VerificationResultPanelProps) {
  return (
    <section
      className={`rounded-xl border border-slate-200 border-t-4 bg-white p-6 shadow-sm ${topBorderFor(result, errorMessage)}`}
    >
      <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-violet-700">
        <span className="h-2 w-2 rounded-full bg-violet-500" />
        Verification Result
      </h2>

      <div className="mt-4">
        {errorMessage ? (
          <ResultCard tone="warning" title="Request Failed" body={errorMessage} />
        ) : result === null ? (
          <EmptyState />
        ) : isVerifySuccessResponse(result) ? (
          result.verified ? (
            <ResultCard tone="success" title="✓ VERIFIED" body="Webhook signature is valid." algorithm={result.algorithm} />
          ) : (
            <ResultCard
              tone="failure"
              title="✕ VERIFICATION FAILED"
              body="The received signature does not match the expected signature."
              algorithm={result.algorithm}
            />
          )
        ) : (
          <ResultCard tone="warning" title="Verification Could Not Run" body={result.message} />
        )}
      </div>

      {result && isVerifySuccessResponse(result) && (
        <VerificationDetails result={result} />
      )}
    </section>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-violet-200 bg-violet-50/40 px-6 py-12 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-violet-500">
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
      <p className="mt-3 text-sm font-medium text-slate-600">Ready to verify</p>
      <p className="mt-1 text-sm text-slate-400">
        Send a webhook request to see whether its signature is valid.
      </p>
    </div>
  );
}

const TONE_STYLES = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  failure: "border-red-200 bg-red-50 text-red-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
} as const;

const TONE_ICON_STYLES = {
  success: "bg-emerald-500 text-white",
  failure: "bg-red-500 text-white",
  warning: "bg-amber-500 text-white",
} as const;

function ResultCard({
  tone,
  title,
  body,
  algorithm,
}: {
  tone: keyof typeof TONE_STYLES;
  title: string;
  body: string;
  algorithm?: string;
}) {
  return (
    <div className={`flex items-start gap-3 rounded-lg border px-5 py-4 ${TONE_STYLES[tone]}`}>
      <span
        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm ${TONE_ICON_STYLES[tone]}`}
        aria-hidden
      >
        {tone === "success" ? "✓" : tone === "failure" ? "✕" : "!"}
      </span>
      <div>
        <p className="text-base font-semibold tracking-tight">{title}</p>
        <p className="mt-1 text-sm">{body}</p>
        {algorithm && <p className="mt-2 text-xs font-mono uppercase tracking-wide opacity-75">{algorithm}</p>}
      </div>
    </div>
  );
}

function VerificationDetails({ result }: { result: Extract<VerifyResponse, { algorithm: string }> }) {
  return (
    <div className="mt-6 border-t border-slate-100 pt-5">
      <h3 className="text-sm font-semibold text-slate-700">Verification Details</h3>

      <dl className="mt-3 space-y-3 text-sm">
        <DetailRow label="Algorithm" value={result.algorithm} mono accent="text-indigo-700" />
        <DetailRow label="Received Signature" value={result.receivedSignature} mono truncate />
        <DetailRow label="Expected Signature" value={result.expectedSignature} mono truncate />
        <DetailRow label="Payload Status" value="Valid JSON" accent="text-emerald-700" />
        <DetailRow label="Verification Time" value={`${result.verificationTimeMs} ms`} />
      </dl>

      <p className="mt-4 text-sm text-slate-500">
        {result.verified
          ? "Because the calculated signature matches the received signature, the webhook can be treated as verified."
          : "The signatures do not match. The application should reject the webhook instead of processing the event."}
      </p>
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono = false,
  truncate = false,
  accent,
}: {
  label: string;
  value: string;
  mono?: boolean;
  truncate?: boolean;
  accent?: string;
}) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
      <dd
        className={`mt-0.5 ${accent ?? "text-slate-700"} ${mono ? "font-mono text-xs" : ""} ${truncate ? "break-all" : ""}`}
      >
        {value}
      </dd>
    </div>
  );
}
