import type { VercelRequest, VercelResponse } from "@vercel/node";
import { verifyWebhookSignature } from "../_lib/signatureService.js";
import { isValidJson, validateVerifyRequest } from "../_lib/validation.js";
import type { VerifyWebhookRequestBody } from "../_lib/validation.js";

// This is where an incoming webhook verification request enters the app
// (the deployed equivalent of server/src/routes/webhookRoutes.ts's
// POST /verify handler).
export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ verified: false, error: "method", message: "Method not allowed." });
    return;
  }

  const body = (req.body ?? {}) as VerifyWebhookRequestBody;

  const validationFailure = validateVerifyRequest(body);
  if (validationFailure) {
    res.status(400).json({
      verified: false,
      error: validationFailure.field,
      message: validationFailure.error,
    });
    return;
  }

  const { payload, secret, signature } = body as Required<VerifyWebhookRequestBody>;

  if (!isValidJson(payload)) {
    res.status(400).json({ verified: false, error: "payload", message: "Payload is not valid JSON." });
    return;
  }

  // The HMAC is computed over the raw payload string and the secret is
  // never included in the response — only the resulting signatures are.
  const startedAt = performance.now();
  const outcome = verifyWebhookSignature(payload, secret, signature.trim());
  const verificationTimeMs = Math.round((performance.now() - startedAt) * 100) / 100;

  res.status(200).json({
    verified: outcome.verified,
    message: outcome.verified
      ? "Webhook signature verified successfully."
      : "Webhook signature verification failed.",
    algorithm: outcome.algorithm,
    expectedSignature: outcome.expectedSignature,
    receivedSignature: outcome.receivedSignature,
    verificationTimeMs,
  });
}
