import { describe, expect, it } from "vitest";

import { isMaintenanceExemptPath, renderMaintenancePage } from "@/lib/maintenance-page";
import {
  getProfessionalStatusLabel,
  isProfessionalStatus,
  professionalStatusOptions,
} from "@/lib/professional-status";

describe("maintenance server helpers", () => {
  it("exempts admin and required site resources", () => {
    expect(isMaintenanceExemptPath("/admin/settings")).toBe(true);
    expect(isMaintenanceExemptPath("/admin/login")).toBe(true);
    expect(isMaintenanceExemptPath("/_serverFn")).toBe(true);
    expect(isMaintenanceExemptPath("/images/SALMA.png")).toBe(true);
  });

  it("only intercepts public portfolio paths", () => {
    expect(isMaintenanceExemptPath("/")).toBe(false);
    expect(isMaintenanceExemptPath("/a-propos")).toBe(false);
    expect(isMaintenanceExemptPath("/projets/kaddu")).toBe(false);
  });

  it("escapes the custom maintenance message", () => {
    const page = renderMaintenancePage("<script>alert('x')</script>");
    expect(page).toContain("&lt;script&gt;");
    expect(page).not.toContain("<script>");
  });
});

describe("professional status helpers", () => {
  it("accepts all four persisted statuses", () => {
    expect(professionalStatusOptions.map((option) => option.value)).toEqual([
      "in_post",
      "internship",
      "available",
      "freelance",
    ]);
    professionalStatusOptions.forEach((option) => {
      expect(isProfessionalStatus(option.value)).toBe(true);
      expect(getProfessionalStatusLabel(option.value)).toBe(option.label);
    });
  });

  it("rejects unknown statuses", () => {
    expect(isProfessionalStatus("unknown")).toBe(false);
  });
});
