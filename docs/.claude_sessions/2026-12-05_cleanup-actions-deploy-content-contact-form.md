# 2026-12-05: Site cleanup, Actions deploy, content refresh, contact form

## Summary

First Claude session on the site. Fixed template bugs and leaked files, then found that
GitHub Pages had been building `main` all along (the `rake publish` → `deploy-branch` flow
never reached the live site), so deployment moved to GitHub Actions with link checking.
The content was updated for the PhD (2026) and the new role at Natural Machine, the email
address was removed from the site, and a contact form backed by a Cloudflare Worker went
live and was confirmed working end to end.

State before the session: `git checkout 86aa556`

## Commits

| Commit | Change |
| --- | --- |
| `44a30fc` | Bug fixes and template cleanup: exclude typo that published `update_bootstrap.sh`; dead Universal Analytics/GTM; Bootstrap compiled twice (CSS 374 → 206 KB); broken Font Awesome 4/5 mix (footer icon); invalid nav markup; accessibility (alt text, aria labels, `lang`); safer `rake publish` |
| `ce9a7b3` | `.github/workflows/deploy.yml` (build, html-proofer, deploy to Pages on `main`), weekly `external-links.yml`, `rake test`, `.ruby-version` (3.1), https links |
| `4eba2b2` | Content refresh: role, PhD 2026, new headshot, research and teaching pages, no email on site, footer location removed |
| `3acec69` | Contact form: `_pages/contact.html`, `workers/contact/` (Worker, tests, `wrangler.toml`, setup README), `contact-worker.yml`; links hidden until a Turnstile key is set |
| `59d13b4` | Teaching: Math Place Tutor 2020–2025 |
| `677f573` | Worker: normalize CRLF line breaks (caught by CI) |
| `6439079` | Turnstile site key added; contact form enabled |

## Changes outside the repo

- **GitHub:** Pages source switched from legacy build to "GitHub Actions". Branches
  `deploy-branch`, `develop` (fully merged) and the temporary `actions-deploy` deleted.
  Secrets added: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `TURNSTILE_SECRET_KEY`,
  `CONTACT_DESTINATION_ADDRESS`.
- **Cloudflare** (the domain's DNS is proxied through it): "Always Use HTTPS" enabled
  (GitHub's "Enforce HTTPS" can't work behind the proxy); Email Routing with a forwarding
  alias to the personal inbox; Email Sending onboarded (adds DMARC `p=reject`); Turnstile
  widget; Workers API token scoped to `addihowe.com`.

## Notes

- **How to publish:** push `main`. `rake test` locally reproduces the CI build and link check.
- **html-proofer is pinned to 4.x.** 5.x silently checks nothing on Ruby 3.1 (its async file
  processing returns no results), so even deliberately broken links passed.
- **Contact flow:** form → `addihowe.com/api/contact` (Worker) → Turnstile siteverify →
  Cloudflare Email Sending → personal inbox, with Reply-To set to the visitor. The destination
  address exists only as a GitHub secret.
- **Email alias is receive-only.** Sending *as* the alias would need an outbound provider;
  without one the DMARC `p=reject` record makes such mail bounce.

## Open items / not done

- ~~**CV PDF** still shows the gmail address and "PhD Candidate".~~ Closed 2026-12-06: the CV project (commit `e0afca4`) now builds separate public and private PDFs; the public one, with no email or phone, is published as `cv/ahowe-cv-public.pdf` (old `cv/cv.pdf` removed).
- ~~**Upgrades** and a **visual refresh** are next.~~ Done later the same day; see
  [2026-12-05_ruby-upgrade-and-visual-refresh.md](2026-12-05_ruby-upgrade-and-visual-refresh.md).
- **Not started:** Publications page from `ref.bib` (jekyll-scholar is configured but
  `ref.bib` is empty and the `shb` citation style file is missing), SEO/link-preview tags
  and sitemap, a research figure, a notes/blog section, an interactive landscape demo.
- **Intentionally left:** `images/myphoto.JPG` kept; News list empty for now; commit
  author email unchanged (user is fine with it).
- **Scheduled link check:** GitHub disables scheduled workflows after 60 days without
  repo activity; re-enable from the Actions tab if that happens.
