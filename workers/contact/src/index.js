// Contact form backend for addihowe.com.
// Receives the form POST at /api/contact, checks Cloudflare Turnstile, and emails
// the message to DESTINATION_ADDRESS via the Email Service binding. The visitor's
// address is set as Reply-To, so replying in your inbox answers them directly.

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const LIMITS = { name: 100, email: 254, message: 5000 };
const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+$/;
const CONTROL_CHARS = /[\u0000-\u001f\u007f]+/g;

const MESSAGES = {
  sent: "Thanks! Your message has been sent.",
  invalid: "Please fill in your name, a valid email address, and a message.",
  verification: "Verification failed. Please try again.",
  forbidden: "Forbidden.",
  failed: "Sorry, your message could not be sent. Please try again later.",
};

export async function handleContact(request, env, fetchImpl = fetch) {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
  }

  const respond = responder(request, env);

  const origin = request.headers.get("Origin");
  if (origin && origin !== env.ALLOWED_ORIGIN) {
    return respond(403, false, MESSAGES.forbidden);
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return respond(400, false, MESSAGES.invalid);
  }

  // Honeypot: humans never see this field, so anything in it is a bot. Pretend success.
  if (field(form, "website")) {
    return respond(200, true, MESSAGES.sent);
  }

  const name = field(form, "name").replace(CONTROL_CHARS, " ").trim();
  const email = field(form, "email").trim();
  // Form submissions encode line breaks as CRLF; normalize before measuring and sending.
  const message = field(form, "message").replace(/\r\n?/g, "\n").trim();
  const valid =
    name.length > 0 &&
    name.length <= LIMITS.name &&
    email.length <= LIMITS.email &&
    EMAIL_PATTERN.test(email) &&
    message.length > 0 &&
    message.length <= LIMITS.message;
  if (!valid) {
    return respond(400, false, MESSAGES.invalid);
  }

  const token = field(form, "cf-turnstile-response");
  const ip = request.headers.get("CF-Connecting-IP");
  if (!token || !(await verifyTurnstile(token, ip, env, fetchImpl))) {
    return respond(403, false, MESSAGES.verification);
  }

  try {
    await env.EMAIL.send(buildEmail({ name, email, message }, env));
  } catch (error) {
    console.error("Email send failed", error?.code ?? "", error?.message ?? error);
    return respond(502, false, MESSAGES.failed);
  }

  return respond(200, true, MESSAGES.sent);
}

export function buildEmail({ name, email, message }, env) {
  return {
    from: { email: env.FROM_ADDRESS, name: "addihowe.com contact form" },
    to: env.DESTINATION_ADDRESS,
    replyTo: { email, name },
    subject: `Website message from ${name}`,
    text: `${message}\n\n--\nFrom: ${name} <${email}>\nSent with the contact form on addihowe.com`,
  };
}

async function verifyTurnstile(token, ip, env, fetchImpl) {
  const body = new FormData();
  body.append("secret", env.TURNSTILE_SECRET_KEY);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);
  try {
    const response = await fetchImpl(SITEVERIFY_URL, { method: "POST", body });
    const outcome = await response.json();
    return outcome.success === true;
  } catch (error) {
    console.error("Turnstile verification error", error?.message ?? error);
    return false;
  }
}

// JSON for the page's fetch() call; a redirect back to the contact page otherwise.
function responder(request, env) {
  const wantsJson = (request.headers.get("Accept") || "").includes("application/json");
  return (status, ok, message) => {
    if (wantsJson) {
      return new Response(JSON.stringify({ ok, message }), {
        status,
        headers: { "Content-Type": "application/json" },
      });
    }
    const target = new URL("/contact/", env.SITE_URL);
    target.searchParams.set("status", ok ? "sent" : "error");
    return Response.redirect(target.toString(), 303);
  };
}

function field(form, key) {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}

export default {
  fetch(request, env) {
    return handleContact(request, env);
  },
};
