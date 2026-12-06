# Contact form Worker

Backend for the form at [addihowe.com/contact](https://addihowe.com/contact/). It runs on
Cloudflare at `addihowe.com/api/contact`, checks the Cloudflare Turnstile token, and emails
the message to a private address (a GitHub secret, never in this repo). Replies go straight
to the sender because their address is set as Reply-To.

```
browser form ──POST /api/contact──▶ Worker ──Turnstile check──▶ Cloudflare Email Sending ──▶ your inbox
```

Tests: `npm test` (Node's built-in test runner, no dependencies). CI runs them on every change.

## One-time setup

All in the Cloudflare dashboard for the `addihowe.com` account, then GitHub.

Everything lands in your existing personal inbox; no mailbox is hosted anywhere.

- Mail to your public address (e.g. `hello@addihowe.com`) is forwarded by Email Routing.
- Contact-form messages are sent straight to your personal address. They arrive "from"
  `contact-form@addihowe.com`, a send-only label (Cloudflare must send from a domain it
  manages); hitting Reply answers the visitor.

1. **Set up forwarding.** Compute > Email Service > Email Routing:
   - Enable Email Routing for `addihowe.com`. This adds MX, SPF and DKIM records on the root
     domain.
   - Destination Addresses: add your personal email and click the link in the verification
     email.
   - Routing Rules > Custom addresses: create your public address (e.g. `hello`) with action
     "Send to an email" → your personal email. Leave the catch-all disabled to avoid spam.
2. **Onboard the domain for sending.** Compute > Email Service > Email Sending >
   Onboard Domain > `addihowe.com`. This adds bounce/SPF/DKIM records on
   `cf-bounce.addihowe.com` and a DMARC record (`p=reject`) if none exists.
3. **Create a Turnstile widget.** Turnstile > Add widget. Hostname `addihowe.com`, mode
   Managed. Note the **site key** (public) and **secret key** (private).
4. **Create an API token.** My Profile > API Tokens > Create Token > "Edit Cloudflare
   Workers" template, limited to this account and the `addihowe.com` zone. Also copy the
   **Account ID** from the account home page.
5. **Add GitHub secrets** (repo Settings > Secrets and variables > Actions), or run
   `gh secret set <NAME>` and paste each value when prompted:

   | Secret | Value |
   | --- | --- |
   | `CLOUDFLARE_API_TOKEN` | token from step 4 |
   | `CLOUDFLARE_ACCOUNT_ID` | account ID from step 4 |
   | `TURNSTILE_SECRET_KEY` | secret key from step 3 |
   | `CONTACT_DESTINATION_ADDRESS` | your personal email, as verified in step 1 |

6. **Deploy the Worker.** Actions > "Contact worker" > Run workflow (on `main`).
7. **Turn the form on.** Put the Turnstile site key in `_config.yml` under
   `contact.turnstile_site_key` and push. The Contact nav link, sidebar icon and footer
   link appear only once it is set.

## Troubleshooting

Errors are visible in the Cloudflare dashboard under Workers > `addihowe-contact` > Logs.
Email Service error codes:

- `E_SENDER_DOMAIN_NOT_AVAILABLE`: step 2 not done (domain not onboarded for sending).
- `E_RECIPIENT_PLAN_RESTRICTED` / `E_RECIPIENT_NOT_ALLOWED`: the destination address is not
  verified (step 1).
- Turnstile failures return "Verification failed": check the widget's hostname and that the
  site key and secret key belong to the same widget.

The first messages may land in spam; mark them "Not spam" once.

Forwarding is receive-only: replies you write come from your personal address. Sending *as*
`hello@addihowe.com` (e.g. Gmail "Send mail as") would need an outbound mail provider whose
servers are added to the domain's SPF/DKIM; without one, the `p=reject` DMARC record from
step 2 makes those messages bounce.
