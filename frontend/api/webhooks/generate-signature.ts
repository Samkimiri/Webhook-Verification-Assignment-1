import type { VercelRequest, VercelResponse } from "@vercel/node";
import { generateSignature } from "../_lib/signatureService.js";
import { isValidJson } from "../_lib/validation.js";

interface GenerateSignatureRequestBody {
  payload?: string;
  secret?: string;
}

// Convenience endpoint so the "Generate Valid Signature" button in the UI
// can produce a correct signature using the exact same code path that
// /verify uses to compute the expected signature.
export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "method", message: "Method not allowed." });
    return;
  }

  const { payload, secret } = (req.body ?? {}) as GenerateSignatureRequestBody;

  if (typeof payload !== "string" || payload.trim().length === 0) {
    res.status(400).json({ error: "payload", message: "Webhook payload is required." });
    return;
  }

  if (typeof secret !== "string" || secret.length === 0) {
    res.status(400).json({ error: "secret", message: "Shared secret is required." });
    return;
  }

  if (!isValidJson(payload)) {
    res.status(400).json({ error: "payload", message: "Payload is not valid JSON." });
    return;
  }

  res.status(200).json({ signature: generateSignature(payload, secret) });
}
