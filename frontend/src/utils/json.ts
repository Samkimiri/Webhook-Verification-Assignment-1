export interface JsonCheckResult {
  valid: boolean;
  error: string | null;
}

export function checkJson(rawPayload: string): JsonCheckResult {
  if (rawPayload.trim().length === 0) {
    return { valid: false, error: "Payload cannot be empty." };
  }

  try {
    JSON.parse(rawPayload);
    return { valid: true, error: null };
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Unknown JSON error.";
    return { valid: false, error: `Invalid JSON: ${reason}` };
  }
}
