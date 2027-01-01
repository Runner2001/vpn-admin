import test from "node:test";
import assert from "node:assert/strict";
import { dashboardSetupBase, dashboardSetupLink } from "../lib/staff/setupUrl.js";

test("setup link uses the configured dashboard base and keeps the code in the fragment", () => {
  const base = dashboardSetupBase("https://example.org/vpn-admin/");
  const result = new URL(dashboardSetupLink("https://project.firebaseapp.com/__/auth/action?mode=resetPassword&oobCode=a%2Bb&apiKey=ignored", base));
  assert.equal(result.origin + result.pathname, "https://example.org/vpn-admin/");
  assert.equal(result.search, "");
  assert.equal(result.hash, "#/staff-setup?oobCode=a%2Bb");
});

test("only HTTPS or loopback HTTP dashboard bases are accepted", () => {
  for (const value of [undefined, "", "http://example.org", "https://user:pass@example.org", "https://example.org/#x", "https://example.org/?x=1"]) {
    // An explicit empty value covers missing configuration independently of the environment.
    assert.throws(() => dashboardSetupBase(value ?? ""), { status: 503 });
  }
  assert.equal(dashboardSetupBase("http://localhost:5173/").hostname, "localhost");
});

test("malformed and non-reset actions cannot become setup links", () => {
  for (const link of ["invalid", "https://example.org/?mode=verifyEmail&oobCode=x", "https://example.org/?mode=resetPassword"]) {
    assert.throws(() => dashboardSetupLink(link, "https://example.org/"), { status: 503 });
  }
});
