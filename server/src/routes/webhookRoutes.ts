import { Router, type Request, type Response } from "express";
import { generateSignature, verifyWebhookSignature } from "../services/signatureService.js";
import { isValidJson, validateVerifyRequest } from "../utils/validation.js";
import type {
  VerifyWebhookErrorResponse,
  VerifyWebhookRequestBody,
  VerifyWebhookSuccessResponse,
} from "../types/webhook.js";

export const webhookRouter = Router();

interface GenerateSignatureRequestBody {
  payload?: string;
  secret?: string;
}

// Convenience endpoint so the "Generate Valid Signature" button in the UI
// can produce a correct signature using the exact same code path that
// /verify uses to compute the expected signature.
webhookRouter.post(
  "/generate-signature",
  (req: Request<unknown, unknown, GenerateSignatureRequestBody>, res: Response) => {
    const { payload, secret } = req.body ?? {};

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
  },
);

// This is where an incoming webhook verification request enters the app.
webhookRouter.post(
  "/verify",
  (req: Request<unknown, unknown, VerifyWebhookRequestBody>, res: Response) => {
    const startedAt = performance.now();
    const body = req.body ?? {};

    const validationFailure = validateVerifyRequest(body);
    if (validationFailure) {
      const errorResponse: VerifyWebhookErrorResponse = {
        verified: false,
        error: validationFailure.field,
        message: validationFailure.error,
      };
      res.status(400).json(errorResponse);
      return;
    }

    const { payload, secret, signature } = body as Required<VerifyWebhookRequestBody>;

    if (!isValidJson(payload)) {
      const errorResponse: VerifyWebhookErrorResponse = {
        verified: false,
        error: "payload",
        message: "Payload is not valid JSON.",
      };
      res.status(400).json(errorResponse);
      return;
    }

    // The HMAC is computed over the raw payload string and the secret is
    // never included in the response — only the resulting signatures are.
    const outcome = verifyWebhookSignature(payload, secret, signature.trim());
    const verificationTimeMs = Math.round((performance.now() - startedAt) * 100) / 100;

    const response: VerifyWebhookSuccessResponse = {
      verified: outcome.verified,
      message: outcome.verified
        ? "Webhook signature verified successfully."
        : "Webhook signature verification failed.",
      algorithm: outcome.algorithm,
      expectedSignature: outcome.expectedSignature,
      receivedSignature: outcome.receivedSignature,
      verificationTimeMs,
    };

    res.status(200).json(response);
  },
);
