export interface VerifyWebhookRequestBody {
  payload?: string;
  secret?: string;
  signature?: string;
}

export interface VerifyWebhookSuccessResponse {
  verified: boolean;
  message: string;
  algorithm: "HMAC-SHA256";
  expectedSignature: string;
  receivedSignature: string;
  verificationTimeMs: number;
}

export interface VerifyWebhookErrorResponse {
  verified: false;
  error: string;
  message: string;
}
