import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";
import { generateSignature } from "../services/signatureService.js";

const app = createApp();
const payload = JSON.stringify({ event: "inventory.updated", product: "laptop", quantity: 20 });
const secret = "my-demo-secret";

describe("POST /api/webhooks/verify", () => {
  it("returns verified: true for a correct payload, secret and signature", async () => {
    const signature = generateSignature(payload, secret);

    const res = await request(app).post("/api/webhooks/verify").send({ payload, secret, signature });

    expect(res.status).toBe(200);
    expect(res.body.verified).toBe(true);
  });

  it("returns verified: false for a wrong signature", async () => {
    const res = await request(app)
      .post("/api/webhooks/verify")
      .send({ payload, secret, signature: "a".repeat(64) });

    expect(res.status).toBe(200);
    expect(res.body.verified).toBe(false);
  });

  it("returns 400 when signature is missing", async () => {
    const res = await request(app).post("/api/webhooks/verify").send({ payload, secret });

    expect(res.status).toBe(400);
    expect(res.body.verified).toBe(false);
  });

  it("returns 400 when secret is missing", async () => {
    const signature = generateSignature(payload, secret);

    const res = await request(app).post("/api/webhooks/verify").send({ payload, signature });

    expect(res.status).toBe(400);
    expect(res.body.verified).toBe(false);
  });

  it("returns 400 when payload is missing", async () => {
    const res = await request(app)
      .post("/api/webhooks/verify")
      .send({ secret, signature: "a".repeat(64) });

    expect(res.status).toBe(400);
    expect(res.body.verified).toBe(false);
  });

  it("returns 400 when payload is not valid JSON", async () => {
    const invalidPayload = "{not valid json";
    const signature = generateSignature(invalidPayload, secret);

    const res = await request(app)
      .post("/api/webhooks/verify")
      .send({ payload: invalidPayload, secret, signature });

    expect(res.status).toBe(400);
    expect(res.body.verified).toBe(false);
  });
});
