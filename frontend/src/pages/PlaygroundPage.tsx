import { useMemo, useState } from "react";
import { Header } from "../components/Header";
import { WebhookRequestPanel, type FieldErrors } from "../components/WebhookRequestPanel";
import { VerificationResultPanel } from "../components/VerificationResultPanel";
import { LearningSection } from "../components/LearningSection";
import { QuickTestScenarios } from "../components/QuickTestScenarios";
import { ArchitectureSection } from "../components/ArchitectureSection";
import { checkJson } from "../utils/json";
import { DEFAULT_PAYLOAD, DEFAULT_SECRET } from "../utils/testScenarios";
import { generateSignature, NetworkError, verifyWebhook } from "../services/webhookApi";
import type { TestScenario, VerifyResponse } from "../types/webhook";

export function PlaygroundPage() {
  const [payload, setPayload] = useState(DEFAULT_PAYLOAD);
  const [secret, setSecret] = useState(DEFAULT_SECRET);
  const [signature, setSignature] = useState("");

  const [result, setResult] = useState<VerifyResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const jsonCheck = useMemo(() => checkJson(payload), [payload]);

  function clearOutcome() {
    setResult(null);
    setErrorMessage(null);
  }

  function validateFields(): FieldErrors | null {
    const errors: FieldErrors = {};

    if (!jsonCheck.valid) errors.payload = jsonCheck.error ?? "Payload must be valid JSON.";
    if (secret.trim().length === 0) errors.secret = "Shared secret is required.";
    if (signature.trim().length === 0) errors.signature = "Received signature is required.";

    return Object.keys(errors).length > 0 ? errors : null;
  }

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function handleVerify() {
    clearOutcome();
    const errors = validateFields();
    setFieldErrors(errors ?? {});
    if (errors) return;

    setIsVerifying(true);
    try {
      const response = await verifyWebhook(payload, secret, signature.trim());
      setResult(response);
    } catch (err) {
      const message =
        err instanceof NetworkError
          ? err.message
          : "Something went wrong while verifying the webhook.";
      setErrorMessage(message);
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleGenerateSignature() {
    if (!jsonCheck.valid || secret.trim().length === 0) return;

    setIsGenerating(true);
    clearOutcome();
    try {
      const generated = await generateSignature(payload, secret);
      setSignature(generated);
      setFieldErrors((prev) => ({ ...prev, signature: undefined }));
    } catch (err) {
      const message =
        err instanceof NetworkError ? err.message : "Could not generate a signature.";
      setErrorMessage(message);
    } finally {
      setIsGenerating(false);
    }
  }

  function handleLoadScenario(scenario: TestScenario) {
    setPayload(scenario.payload);
    setSecret(scenario.secret);
    setSignature(scenario.signature);
    setFieldErrors({});
    clearOutcome();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50/40 via-slate-50 to-slate-50">
      <Header />

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <WebhookRequestPanel
            payload={payload}
            secret={secret}
            signature={signature}
            jsonCheck={jsonCheck}
            fieldErrors={fieldErrors}
            isVerifying={isVerifying}
            isGenerating={isGenerating}
            onPayloadChange={(value) => {
              setPayload(value);
              clearOutcome();
            }}
            onSecretChange={(value) => {
              setSecret(value);
              clearOutcome();
            }}
            onSignatureChange={(value) => {
              setSignature(value);
              clearOutcome();
            }}
            onGenerateSignature={handleGenerateSignature}
            onVerify={handleVerify}
          />

          <VerificationResultPanel result={result} errorMessage={errorMessage} />
        </div>

        <div className="mt-6">
          <QuickTestScenarios onLoadScenario={handleLoadScenario} />
        </div>

        <div className="mt-6">
          <LearningSection />
        </div>

        <div className="mt-6 pb-10">
          <ArchitectureSection />
        </div>
      </main>
    </div>
  );
}
