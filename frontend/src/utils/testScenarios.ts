import type { TestScenario } from "../types/webhook";

export const DEFAULT_PAYLOAD = JSON.stringify(
  { event: "inventory.updated", product: "laptop", quantity: 20 },
  null,
  2,
);

export const DEFAULT_SECRET = "my-demo-secret";

// Precomputed with HMAC-SHA256(DEFAULT_SECRET, DEFAULT_PAYLOAD) so the demo
// scenarios work instantly without a round trip to the backend.
const VALID_SIGNATURE = "d57d5660b53c082b6bb61b5e81775f605718eb1fface8ad756d7319e02b3610b";

const MODIFIED_PAYLOAD = JSON.stringify(
  { event: "inventory.updated", product: "laptop", quantity: 999 },
  null,
  2,
);

export const TEST_SCENARIOS: TestScenario[] = [
  {
    id: "valid",
    label: "Valid Webhook",
    description: "Payload, secret and signature all match — verification should pass.",
    payload: DEFAULT_PAYLOAD,
    secret: DEFAULT_SECRET,
    signature: VALID_SIGNATURE,
  },
  {
    id: "invalid-signature",
    label: "Invalid Signature",
    description: "Same payload and secret, but the signature has been tampered with.",
    payload: DEFAULT_PAYLOAD,
    secret: DEFAULT_SECRET,
    signature: VALID_SIGNATURE.slice(0, -4) + "0000",
  },
  {
    id: "modified-payload",
    label: "Modified Payload",
    description: "A valid signature, but the payload was changed after it was signed.",
    payload: MODIFIED_PAYLOAD,
    secret: DEFAULT_SECRET,
    signature: VALID_SIGNATURE,
  },
];
