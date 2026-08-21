import { createHmac, timingSafeEqual } from "node:crypto";

// Mirrors server/src/services/signatureService.ts. Duplicated (not
// imported across the frontend/server boundary) so this Vercel function
// has no dependency outside the frontend/ project root — see the
// "Deployment" section in the root README for why.

const ALGORITHM = "HMAC-SHA256";

/**
 * This is the core of webhook verification: the receiver holds the same
 * shared secret as the sender, so it can independently recompute the
 * signature from the raw payload and check that nothing was altered
 * and that the request actually came from a holder of the secret.
 */
export function generateSignature(rawPayload: string, secret: string): string {
  return createHmac("sha256", secret).update(rawPayload).digest("hex");
}

/**
 * A plain `expected === received` check leaks timing information about
 * how many leading characters matched, which an attacker can exploit to
 * guess the signature byte-by-byte. timingSafeEqual compares in constant
 * time regardless of where the strings first differ.
 */
export function isSignatureValid(expectedSignature: string, receivedSignature: string): boolean {
  const expectedBuffer = Buffer.from(expectedSignature, "hex");
  const receivedBuffer = Buffer.from(receivedSignature, "hex");

  // timingSafeEqual throws on mismatched lengths, so unequal-length
  // signatures are simply treated as not valid rather than crashing.
  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, receivedBuffer);
}

export interface VerificationOutcome {
  verified: boolean;
  algorithm: typeof ALGORITHM;
  expectedSignature: string;
  receivedSignature: string;
}

export function verifyWebhookSignature(
  rawPayload: string,
  secret: string,
  receivedSignature: string,
): VerificationOutcome {
  const expectedSignature = generateSignature(rawPayload, secret);

  let verified: boolean;
  try {
    verified = isSignatureValid(expectedSignature, receivedSignature);
  } catch {
    verified = false;
  }

  return {
    verified,
    algorithm: ALGORITHM,
    expectedSignature,
    receivedSignature,
  };
}
