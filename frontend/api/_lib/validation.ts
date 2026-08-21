// Mirrors server/src/utils/validation.ts — see signatureService.ts in
// this folder for why this is duplicated rather than imported.

export interface VerifyWebhookRequestBody {
  payload?: string;
  secret?: string;
  signature?: string;
}

export interface ValidationFailure {
  field: "payload" | "secret" | "signature";
  error: string;
}

/**
 * Checks the three inputs a webhook receiver needs before it can even
 * attempt verification. This runs before any HMAC math happens.
 */
export function validateVerifyRequest(body: VerifyWebhookRequestBody): ValidationFailure | null {
  if (typeof body.payload !== "string" || body.payload.trim().length === 0) {
    return { field: "payload", error: "Webhook payload is required." };
  }

  if (typeof body.secret !== "string" || body.secret.length === 0) {
    return { field: "secret", error: "Shared secret is required." };
  }

  if (typeof body.signature !== "string" || body.signature.trim().length === 0) {
    return { field: "signature", error: "Received signature is required." };
  }

  if (!/^[0-9a-fA-F]+$/.test(body.signature.trim())) {
    return { field: "signature", error: "Signature must be a hexadecimal string." };
  }

  return null;
}

export function isValidJson(rawPayload: string): boolean {
  try {
    JSON.parse(rawPayload);
    return true;
  } catch {
    return false;
  }
}
