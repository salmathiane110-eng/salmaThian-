import { describe, expect, it } from "vitest";

import {
  formatFileSize,
  getLearningResourceFileExtension,
  isValidExternalUrl,
  validateLearningResourceFile,
} from "@/lib/learning-resources";

describe("learning resource validation", () => {
  it("accepts valid http(s) external URLs", () => {
    expect(isValidExternalUrl("https://example.com/course")).toBe(true);
    expect(isValidExternalUrl("http://example.com")).toBe(true);
  });

  it("rejects invalid and unsafe external URLs", () => {
    expect(isValidExternalUrl("example.com")).toBe(false);
    expect(isValidExternalUrl("javascript:alert(1)")).toBe(false);
  });

  it("accepts supported document formats", () => {
    expect(
      validateLearningResourceFile(new File(["pdf"], "course.pdf", { type: "application/pdf" })),
    ).toBeNull();
    expect(
      validateLearningResourceFile(
        new File(["docx"], "course.docx", {
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        }),
      ),
    ).toBeNull();
  });

  it("rejects unsupported formats", () => {
    expect(
      validateLearningResourceFile(new File(["svg"], "course.svg", { type: "image/svg+xml" })),
    ).toContain("Format non pris en charge");
  });

  it("returns file extensions and readable sizes", () => {
    expect(
      getLearningResourceFileExtension(new File(["x"], "course.PDF", { type: "application/pdf" })),
    ).toBe("pdf");
    expect(formatFileSize(1024)).toBe("1 Ko");
    expect(formatFileSize(1024 * 1024)).toBe("1 Mo");
  });
});
