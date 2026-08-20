import type { VerifyResponse } from "../types/webhook";

const API_BASE = "/api/webhooks";

export class NetworkError extends Error {}

/**
 * Sends the payload, secret and received signature to the backend, which
 * independently recomputes the expected signature and compares the two.
 */
export async function verifyWebhook(
  payload: string,
  secret: string,
  signature: string,
): Promise<VerifyResponse> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payload, secret, signature }),
    });
  } catch {
    throw new NetworkError("Could not reach the verification API. Is the backend running?");
  }

  return (await res.json()) as VerifyResponse;
}

/**
 * Asks the backend to compute the correct signature for a payload + secret
 * pair, using the exact same HMAC code path the /verify endpoint uses.
 */
export async function generateSignature(payload: string, secret: string): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/generate-signature`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payload, secret }),
    });
  } catch {
    throw new NetworkError("Could not reach the signing API. Is the backend running?");
  }

  const body = (await res.json()) as { signature?: string; message?: string };

  if (!res.ok || !body.signature) {
    throw new Error(body.message ?? "Failed to generate signature.");
  }

  return body.signature;
}
