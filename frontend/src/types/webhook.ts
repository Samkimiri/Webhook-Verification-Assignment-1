export type VerificationField = "payload" | "secret" | "signature" | "server" | "network";

export interface VerifySuccessResponse {
  verified: boolean;
  message: string;
  algorithm: "HMAC-SHA256";
  expectedSignature: string;
  receivedSignature: string;
  verificationTimeMs: number;
}

export interface VerifyErrorResponse {
  verified: false;
  error: VerificationField;
  message: string;
}

export type VerifyResponse = VerifySuccessResponse | VerifyErrorResponse;

export function isVerifySuccessResponse(response: VerifyResponse): response is VerifySuccessResponse {
  return "algorithm" in response;
}

export interface TestScenario {
  id: "valid" | "invalid-signature" | "modified-payload";
  label: string;
  description: string;
  payload: string;
  secret: string;
  signature: string;
}
