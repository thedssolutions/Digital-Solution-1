import assert from "node:assert/strict";
import test from "node:test";
import { normalizeVerificationValue } from "../src/lib/seoVerification.js";

test("keeps a plain verification token unchanged", () => {
  assert.equal(
    normalizeVerificationValue("abc-123_token", "google-site-verification"),
    "abc-123_token",
  );
});

test("extracts a token from the matching provider meta tag", () => {
  assert.equal(
    normalizeVerificationValue(
      '<meta name="google-site-verification" content="abc123" />',
      "google-site-verification",
    ),
    "abc123",
  );
});

test("supports reordered, single-quoted Bing meta attributes", () => {
  assert.equal(
    normalizeVerificationValue(
      "<meta content='bing-token' name='msvalidate.01'>",
      "msvalidate.01",
    ),
    "bing-token",
  );
});

test("does not extract a token from another provider's meta tag", () => {
  const tag = '<meta name="other" content="abc123">';
  assert.equal(
    normalizeVerificationValue(tag, "google-site-verification"),
    tag,
  );
});
