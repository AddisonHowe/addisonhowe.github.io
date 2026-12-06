import { test } from "node:test";
import assert from "node:assert/strict";
import { handleContact } from "../src/index.js";

const BASE_ENV = {
  ALLOWED_ORIGIN: "https://addihowe.com",
  SITE_URL: "https://addihowe.com",
  FROM_ADDRESS: "contact-form@addihowe.com",
  DESTINATION_ADDRESS: "me@example.com",
  TURNSTILE_SECRET_KEY: "turnstile-secret",
};

const VALID = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  message: "Hello!\nSecond line.",
  "cf-turnstile-response": "token-123",
};

function makeEnv({ sendError } = {}) {
  const sent = [];
  const env = {
    ...BASE_ENV,
    EMAIL: {
      async send(message) {
        if (sendError) throw sendError;
        sent.push(message);
        return { messageId: "msg-1" };
      },
    },
  };
  return { env, sent };
}

function makeTurnstile(outcome) {
  const calls = [];
  const impl = async (url, init) => {
    calls.push({ url, body: init.body });
    if (outcome instanceof Error) throw outcome;
    return new Response(JSON.stringify(outcome));
  };
  return { impl, calls };
}

function makeRequest(fields, { origin = "https://addihowe.com", json = true, method = "POST", ip } = {}) {
  const headers = new Headers();
  if (origin) headers.set("Origin", origin);
  if (json) headers.set("Accept", "application/json");
  if (ip) headers.set("CF-Connecting-IP", ip);
  let body;
  if (method === "POST") {
    body = new FormData();
    for (const [key, value] of Object.entries(fields)) body.append(key, value);
  }
  return new Request("https://addihowe.com/api/contact", { method, headers, body });
}

async function run(fields, options = {}, { turnstile = { success: true }, sendError } = {}) {
  const { env, sent } = makeEnv({ sendError });
  const ts = makeTurnstile(turnstile);
  const response = await handleContact(makeRequest(fields, options), env, ts.impl);
  return { response, sent, turnstileCalls: ts.calls };
}

test("valid submission sends one email with reply-to set to the visitor", async () => {
  const { response, sent, turnstileCalls } = await run(VALID, { ip: "203.0.113.7" });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, message: "Thanks! Your message has been sent." });
  assert.equal(sent.length, 1);
  const email = sent[0];
  assert.deepEqual(email.from, { email: "contact-form@addihowe.com", name: "addihowe.com contact form" });
  assert.equal(email.to, "me@example.com");
  assert.deepEqual(email.replyTo, { email: "ada@example.com", name: "Ada Lovelace" });
  assert.equal(email.subject, "Website message from Ada Lovelace");
  assert.ok(email.text.startsWith("Hello!\nSecond line."));
  assert.ok(email.text.includes("Ada Lovelace <ada@example.com>"));

  assert.equal(turnstileCalls.length, 1);
  assert.equal(turnstileCalls[0].url, "https://challenges.cloudflare.com/turnstile/v0/siteverify");
  assert.equal(turnstileCalls[0].body.get("secret"), "turnstile-secret");
  assert.equal(turnstileCalls[0].body.get("response"), "token-123");
  assert.equal(turnstileCalls[0].body.get("remoteip"), "203.0.113.7");
});

test("without JavaScript, success redirects back to the contact page", async () => {
  const { response, sent } = await run(VALID, { json: false });
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("Location"), "https://addihowe.com/contact/?status=sent");
  assert.equal(sent.length, 1);
});

test("without JavaScript, errors redirect with status=error", async () => {
  const { response, sent } = await run({ ...VALID, email: "nope" }, { json: false });
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("Location"), "https://addihowe.com/contact/?status=error");
  assert.equal(sent.length, 0);
});

test("filled honeypot pretends success without verifying or sending", async () => {
  const { response, sent, turnstileCalls } = await run({ ...VALID, website: "http://spam.example" });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ok, true);
  assert.equal(sent.length, 0);
  assert.equal(turnstileCalls.length, 0);
});

for (const [label, overrides] of [
  ["missing name", { name: "  " }],
  ["missing message", { message: "" }],
  ["invalid email", { email: "not-an-email" }],
  ["email with header injection", { email: "ada@example.com\nBcc: victim@example.com" }],
  ["name too long", { name: "x".repeat(101) }],
  ["message too long", { message: "x".repeat(5001) }],
]) {
  test(`rejects ${label} with 400`, async () => {
    const { response, sent, turnstileCalls } = await run({ ...VALID, ...overrides });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).ok, false);
    assert.equal(sent.length, 0);
    assert.equal(turnstileCalls.length, 0);
  });
}

test("CRLF line breaks in the message are normalized and not double-counted", async () => {
  const { response, sent } = await run({ ...VALID, message: "a\r\nb\rc" + "\r\n".repeat(2600) + "d" });
  assert.equal(response.status, 200);
  assert.ok(!sent[0].text.includes("\r"));
  assert.ok(sent[0].text.startsWith("a\nb\nc"));
});

test("control characters in the name are stripped", async () => {
  const { response, sent } = await run({ ...VALID, name: "Eve\r\nBcc: victim@example.com" });
  assert.equal(response.status, 200);
  assert.equal(sent[0].replyTo.name, "Eve Bcc: victim@example.com");
  assert.ok(!/[\r\n]/.test(sent[0].subject));
});

test("failed Turnstile check returns 403 and sends nothing", async () => {
  const { response, sent } = await run(VALID, {}, { turnstile: { success: false } });
  assert.equal(response.status, 403);
  assert.equal((await response.json()).ok, false);
  assert.equal(sent.length, 0);
});

test("Turnstile network error returns 403", async () => {
  const { response, sent } = await run(VALID, {}, { turnstile: new Error("network down") });
  assert.equal(response.status, 403);
  assert.equal(sent.length, 0);
});

test("missing Turnstile token returns 403 without calling siteverify", async () => {
  const { "cf-turnstile-response": _omit, ...withoutToken } = VALID;
  const { response, sent, turnstileCalls } = await run(withoutToken);
  assert.equal(response.status, 403);
  assert.equal(sent.length, 0);
  assert.equal(turnstileCalls.length, 0);
});

test("posts from another origin are rejected", async () => {
  const { response, sent } = await run(VALID, { origin: "https://evil.example" });
  assert.equal(response.status, 403);
  assert.equal(sent.length, 0);
});

test("non-POST requests get 405", async () => {
  const { response } = await run({}, { method: "GET" });
  assert.equal(response.status, 405);
});

test("email send failure returns 502", async () => {
  const error = Object.assign(new Error("not verified"), { code: "E_RECIPIENT_PLAN_RESTRICTED" });
  const originalError = console.error;
  console.error = () => {};
  try {
    const { response } = await run(VALID, {}, { sendError: error });
    assert.equal(response.status, 502);
    assert.equal((await response.json()).ok, false);
  } finally {
    console.error = originalError;
  }
});
