import { describe, expect, it } from "vitest";
import { approvedEmails, isApprovedEmail } from "@/lib/admin";

const LIST = "owner@example.com, Editor@Example.com ,";

describe("admin allowlist", () => {
  it("parses and normalizes the list", () => {
    expect(approvedEmails(LIST)).toEqual(["owner@example.com", "editor@example.com"]);
  });
  it("admits approved addresses in any letter case", () => {
    expect(isApprovedEmail("OWNER@example.com", LIST)).toBe(true);
    expect(isApprovedEmail(" editor@example.com ", LIST)).toBe(true);
  });
  it("refuses everyone else", () => {
    expect(isApprovedEmail("stranger@example.com", LIST)).toBe(false);
    expect(isApprovedEmail("owner@example.com.evil.test", LIST)).toBe(false);
    expect(isApprovedEmail("", LIST)).toBe(false);
    expect(isApprovedEmail(null, LIST)).toBe(false);
  });
  it("refuses everyone when the list is empty or unset", () => {
    expect(isApprovedEmail("owner@example.com", "")).toBe(false);
    expect(isApprovedEmail("owner@example.com", undefined)).toBe(false);
  });
});
