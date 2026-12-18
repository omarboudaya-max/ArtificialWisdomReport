import assert from "node:assert/strict";
import { test } from "node:test";
import { callbackErrorFor, safeNext } from "./auth-redirect";

test("keeps paths on this site, with query and hash", () => {
  assert.equal(safeNext("/app"), "/app");
  assert.equal(safeNext("/app/systems?tab=1#x"), "/app/systems?tab=1#x");
});

test("falls back to /app when next is missing", () => {
  assert.equal(safeNext(null), "/app");
  assert.equal(safeNext(undefined), "/app");
  assert.equal(safeNext(""), "/app");
});

test("refuses every form that leaves this site", () => {
  for (const bad of [
    "//evil.example", "/\\evil.example", "\\\\evil.example", "https://evil.example", "javascript:alert(1)",
    "/\t/evil.example", "/\n/evil.example", "/.//evil.example", "/a/..//evil.example", "evil.example",
  ]) assert.equal(safeNext(bad), "/app", JSON.stringify(bad));
});

test("refuses a repeated next parameter instead of crashing", () => {
  assert.equal(safeNext(["/a", "/b"]), "/app");
});

test("a link with no code is expired or already used", () => {
  assert.equal(callbackErrorFor(null, "/app"), "link_expired");
});

test("blames another browser only when the verifier cookie is missing", () => {
  assert.equal(callbackErrorFor("abc", "/app", "pkce_code_verifier_not_found"), "other_browser");
  assert.equal(callbackErrorFor("abc", "/app", "bad_code_verifier"), "link_failed");
  assert.equal(callbackErrorFor("abc", "/app"), "link_failed");
});

test("every failed reset link asks for a new reset link", () => {
  assert.equal(callbackErrorFor(null, "/reset-password"), "reset_failed");
  assert.equal(callbackErrorFor("abc", "/reset-password", "pkce_code_verifier_not_found"), "reset_failed");
});
