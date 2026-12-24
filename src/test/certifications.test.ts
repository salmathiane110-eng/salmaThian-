import { describe, expect, it } from "vitest";

import { isValidVerificationUrl, validateCertificationFile } from "@/lib/certifications";

describe("certification validation", () => {
  it("accepts optional and valid http(s) verification URLs", () => {
    expect(isValidVerificationUrl("")).toBe(true);
    expect(isValidVerificationUrl("https://example.com/credential/123")).toBe(true);
    expect(isValidVerificationUrl("http://example.com")).toBe(true);
  });

  it("rejects invalid or unsafe verification URLs", () => {
    expect(isValidVerificationUrl("example.com")).toBe(false);
    expect(isValidVerificationUrl("javascript:alert(1)")).toBe(false);
  });

  it("accepts only supported document formats", () => {
    expect(
      validateCertificationFile(new File(["pdf"], "certificate.pdf", { type: "application/pdf" })),
    ).toBeNull();
    expect(
      validateCertificationFile(new File(["jpg"], "certificate.jpg", { type: "image/jpeg" })),
    ).toBeNull();
    expect(
      validateCertificationFile(new File(["png"], "certificate.png", { type: "image/png" })),
    ).toBeNull();
  });

  it("rejects unsupported document formats", () => {
    expect(
      validateCertificationFile(new File(["svg"], "certificate.svg", { type: "image/svg+xml" })),
    ).toContain("PDF");
  });
});
