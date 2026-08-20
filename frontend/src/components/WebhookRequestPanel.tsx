import { useState } from "react";
import type { JsonCheckResult } from "../utils/json";

export interface FieldErrors {
  payload?: string;
  secret?: string;
  signature?: string;
}

interface WebhookRequestPanelProps {
  payload: string;
  secret: string;
  signature: string;
  jsonCheck: JsonCheckResult;
  fieldErrors: FieldErrors;
  isVerifying: boolean;
  isGenerating: boolean;
  onPayloadChange: (value: string) => void;
  onSecretChange: (value: string) => void;
  onSignatureChange: (value: string) => void;
  onGenerateSignature: () => void;
  onVerify: () => void;
}

export function WebhookRequestPanel({
  payload,
  secret,
  signature,
  jsonCheck,
  fieldErrors,
  isVerifying,
  isGenerating,
  onPayloadChange,
  onSecretChange,
  onSignatureChange,
  onGenerateSignature,
  onVerify,
}: WebhookRequestPanelProps) {
  const [showSecret, setShowSecret] = useState(false);

  return (
    <section className="rounded-xl border border-slate-200 border-t-4 border-t-indigo-500 bg-white p-6 shadow-sm">
      <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-indigo-700">
        <span className="h-2 w-2 rounded-full bg-indigo-500" />
        Webhook Request
      </h2>

      {/* Payload: this is the raw data the HMAC signature is computed over. */}
      <div className="mt-4">
        <label htmlFor="payload" className="block text-sm font-medium text-slate-700">
          Payload
        </label>
        <textarea
          id="payload"
          value={payload}
          onChange={(e) => onPayloadChange(e.target.value)}
          rows={9}
          spellCheck={false}
          className="mt-1.5 w-full rounded-lg border border-slate-300 border-l-4 border-l-indigo-300 bg-indigo-50/30 p-3 font-mono text-sm text-slate-800 shadow-inner focus:border-l-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
        {!jsonCheck.valid && (
          <p className="mt-1.5 text-sm text-red-600">{jsonCheck.error}</p>
        )}
        {fieldErrors.payload && (
          <p className="mt-1.5 text-sm text-red-600">{fieldErrors.payload}</p>
        )}
      </div>

      {/* Secret: known only to the sender and receiver; never sent to the UI by the server. */}
      <div className="mt-5">
        <label htmlFor="secret" className="block text-sm font-medium text-slate-700">
          Secret
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="secret"
            type={showSecret ? "text" : "password"}
            value={secret}
            onChange={(e) => onSecretChange(e.target.value)}
            placeholder="my-demo-secret"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="button"
            onClick={() => setShowSecret((prev) => !prev)}
            className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            {showSecret ? "Hide" : "Show"}
          </button>
        </div>
        {fieldErrors.secret && <p className="mt-1.5 text-sm text-red-600">{fieldErrors.secret}</p>}
      </div>

      {/* Signature: what a real webhook sender would attach to the request; the app compares this to what it computes itself. */}
      <div className="mt-5">
        <label htmlFor="signature" className="block text-sm font-medium text-slate-700">
          Signature
        </label>
        <input
          id="signature"
          type="text"
          value={signature}
          onChange={(e) => onSignatureChange(e.target.value)}
          placeholder="Received signature (hex)"
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
        {fieldErrors.signature && (
          <p className="mt-1.5 text-sm text-red-600">{fieldErrors.signature}</p>
        )}
        <button
          type="button"
          onClick={onGenerateSignature}
          disabled={isGenerating || !jsonCheck.valid || secret.length === 0}
          className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-800 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isGenerating ? "Generating…" : "Generate Valid Signature"}
        </button>
      </div>

      <button
        type="button"
        onClick={onVerify}
        disabled={isVerifying}
        className="mt-6 w-full rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isVerifying ? "Verifying…" : "Verify Webhook"}
      </button>
    </section>
  );
}
