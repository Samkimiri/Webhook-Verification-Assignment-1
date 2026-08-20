import { describe, expect, it } from "vitest";
import { checkJson } from "./json";

describe("checkJson", () => {
  it("accepts valid JSON", () => {
    expect(checkJson('{"a":1}')).toEqual({ valid: true, error: null });
  });

  it("rejects empty input", () => {
    const result = checkJson("   ");
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/empty/i);
  });

  it("rejects malformed JSON", () => {
    const result = checkJson("{not valid json");
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/invalid json/i);
  });
});
