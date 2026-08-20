import { describe, expect, it } from "vitest";
import { generateSignature, verifyWebhookSignature } from "./signatureService.js";

const payload = JSON.stringify({ event: "inventory.updated", product: "laptop", quantity: 20 });
const secret = "my-demo-secret";

describe("signatureService", () => {
  it("verifies successfully when payload, secret and signature all match", () => {
    const validSignature = generateSignature(payload, secret);

    const result = verifyWebhookSignature(payload, secret, validSignature);

    expect(result.verified).toBe(true);
  });

  it("fails when the signature is wrong", () => {
    const wrongSignature = "a".repeat(64);

    const result = verifyWebhookSignature(payload, secret, wrongSignature);

    expect(result.verified).toBe(false);
  });

  it("fails when the payload was modified after signing", () => {
    const validSignature = generateSignature(payload, secret);
    const tamperedPayload = JSON.stringify({ event: "inventory.updated", product: "laptop", quantity: 999 });

    const result = verifyWebhookSignature(tamperedPayload, secret, validSignature);

    expect(result.verified).toBe(false);
  });

  it("fails when the secret used to verify differs from the one used to sign", () => {
    const validSignature = generateSignature(payload, secret);

    const result = verifyWebhookSignature(payload, "a-different-secret", validSignature);

    expect(result.verified).toBe(false);
  });

  it("does not throw when the received signature has a different length than expected", () => {
    const result = verifyWebhookSignature(payload, secret, "abcd");

    expect(result.verified).toBe(false);
  });

  it("produces a deterministic hex digest for the same payload and secret", () => {
    const first = generateSignature(payload, secret);
    const second = generateSignature(payload, secret);

    expect(first).toBe(second);
    expect(first).toMatch(/^[0-9a-f]{64}$/);
  });
});
