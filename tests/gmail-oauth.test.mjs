import test from "node:test";
import assert from "node:assert/strict";
import {
  GMAIL_READ_ONLY_SCOPE,
  isGmailOAuthServerReady,
  normalizeGmailConnectionStatus,
  validateGmailAuthorizationResponse
} from "../gmail-oauth.mjs";

function validOAuthPayload(overrides = {}) {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", "test.apps.googleusercontent.com");
  url.searchParams.set("redirect_uri", "https://mynassistant-server.onrender.com/api/v1/agents/gmail/oauth/callback");
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", GMAIL_READ_ONLY_SCOPE);
  url.searchParams.set("access_type", "offline");
  url.searchParams.set("state", "s".repeat(43));
  url.searchParams.set("code_challenge", "c".repeat(43));
  url.searchParams.set("code_challenge_method", "S256");
  return { authorizationUrl: url.href, ...overrides };
}

test("Gmail OAuth is available only when the backend explicitly reports server setup ready", () => {
  assert.equal(isGmailOAuthServerReady({ id: "gmail", state: "oauth-configured", configured: true }), true);
  assert.equal(isGmailOAuthServerReady({ id: "gmail", state: "oauth-setup-required", configured: false }), false);
  assert.equal(isGmailOAuthServerReady({ id: "gmail", state: "oauth-required", configured: false }), false);
  assert.equal(isGmailOAuthServerReady({ id: "search", state: "oauth-configured", configured: true }), false);
  assert.equal(isGmailOAuthServerReady(null), false);
});

test("OAuth URL accepts only Google's HTTPS authorization endpoint and Gmail read-only scope", () => {
  const url = validateGmailAuthorizationResponse(validOAuthPayload());
  assert.equal(new URL(url).origin, "https://accounts.google.com");
  assert.equal(new URL(url).searchParams.get("scope"), GMAIL_READ_ONLY_SCOPE);
});

test("OAuth URL rejects non-Google hosts and lookalike URLs", () => {
  for (const badUrl of [
    "http://accounts.google.com/o/oauth2/v2/auth",
    "https://accounts.google.com.evil.test/o/oauth2/v2/auth",
    "https://accounts.google.com@evil.test/o/oauth2/v2/auth",
    "https://evil.test/accounts.google.com/o/oauth2/v2/auth"
  ]) {
    assert.throws(() => validateGmailAuthorizationResponse({ authorizationUrl: badUrl }));
  }
});

test("OAuth URL rejects write-capable scopes, weak state, missing PKCE, and non-offline grants", () => {
  const mutations = [
    url => url.searchParams.set("scope", "https://mail.google.com/"),
    url => url.searchParams.set("state", "short"),
    url => url.searchParams.delete("code_challenge"),
    url => url.searchParams.set("code_challenge_method", "plain"),
    url => url.searchParams.set("access_type", "online"),
    url => url.searchParams.set("response_type", "token")
  ];
  for (const mutate of mutations) {
    const payload = validOAuthPayload();
    const url = new URL(payload.authorizationUrl);
    mutate(url);
    assert.throws(() => validateGmailAuthorizationResponse({ authorizationUrl: url.href }));
  }
});

test("OAuth URL rejects malformed server payloads", () => {
  for (const payload of [null, [], {}, { authorizationUrl: 12 }, { authorizationUrl: "x".repeat(8_001) }]) {
    assert.throws(() => validateGmailAuthorizationResponse(payload));
  }
});

test("connected Gmail status requires an account address and returns normalized fields", () => {
  assert.deepEqual(normalizeGmailConnectionStatus({
    connected: true,
    emailAddress: " user@example.com ",
    connectedAt: "2026-12-01T00:00:00Z"
  }), {
    connected: true,
    emailAddress: "user@example.com",
    connectedAt: "2026-12-01T00:00:00Z"
  });
});

test("disconnected Gmail status does not expose stale account metadata", () => {
  assert.deepEqual(normalizeGmailConnectionStatus({
    connected: false,
    emailAddress: "old@example.com",
    connectedAt: "old-date"
  }), {
    connected: false,
    emailAddress: null,
    connectedAt: null
  });
});

test("Gmail status rejects malformed and unbounded account data", () => {
  assert.throws(() => normalizeGmailConnectionStatus(null));
  assert.throws(() => normalizeGmailConnectionStatus({ connected: "true" }));
  assert.throws(() => normalizeGmailConnectionStatus({ connected: true, emailAddress: "" }));
  assert.throws(() => normalizeGmailConnectionStatus({ connected: true, emailAddress: "x".repeat(321) + "@example.com" }));
});
