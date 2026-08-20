import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { PlaygroundPage } from "./PlaygroundPage";
import * as webhookApi from "../services/webhookApi";

describe("PlaygroundPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("shows the empty state before any verification has run", () => {
    render(<PlaygroundPage />);
    expect(screen.getByText("Ready to verify")).toBeInTheDocument();
  });

  it("shows a VERIFIED result when the API confirms the signature", async () => {
    vi.spyOn(webhookApi, "verifyWebhook").mockResolvedValue({
      verified: true,
      message: "Webhook signature verified successfully.",
      algorithm: "HMAC-SHA256",
      expectedSignature: "abc123",
      receivedSignature: "abc123",
      verificationTimeMs: 1.2,
    });

    render(<PlaygroundPage />);
    fireEvent.change(screen.getByLabelText("Signature"), { target: { value: "abc123" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify Webhook" }));

    await waitFor(() => expect(screen.getByText("✓ VERIFIED")).toBeInTheDocument());
  });

  it("blocks verification and shows an inline error when the signature field is empty", async () => {
    const verifySpy = vi.spyOn(webhookApi, "verifyWebhook");

    render(<PlaygroundPage />);
    fireEvent.click(screen.getByRole("button", { name: "Verify Webhook" }));

    expect(await screen.findByText("Received signature is required.")).toBeInTheDocument();
    expect(verifySpy).not.toHaveBeenCalled();
  });
});
