import { describe, expect, it } from "vitest";

import { isAdminProfile } from "@/lib/supabase";

describe("administrator profile authorization", () => {
  it("only grants admin access when the RLS-protected profile role is admin", () => {
    expect(isAdminProfile({ role: "admin" })).toBe(true);
    expect(isAdminProfile({ role: "user" })).toBe(false);
    expect(isAdminProfile(null)).toBe(false);
    expect(isAdminProfile(undefined)).toBe(false);
  });
});
