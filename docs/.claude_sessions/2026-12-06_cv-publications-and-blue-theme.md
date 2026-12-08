# 2026-12-06: Public CV, Publications list, link previews, blue theme

Follow-up to [2026-12-05_ruby-upgrade-and-visual-refresh.md](2026-12-05_ruby-upgrade-and-visual-refresh.md).

## Summary

Published the new contact-free CV from the separate CV project, rebuilt the Research page
as a Publications list with small figure thumbnails (adding the bioRxiv preprint and the
PhD dissertation), added link-preview tags and a sitemap, aligned the site's facts with the
CV, switched the accent color from green to blue, and removed the unused jekyll-scholar
plugin. Everything is live.

State before this session: `git checkout 68fb588`

## Commits

| Commit | Change |
| --- | --- |
| `29a3e5d` | Link previews and search (jekyll-seo-tag: Open Graph/Twitter summary card with the headshot, canonical URLs, JSON-LD with profile links, per-page descriptions) and jekyll-sitemap (`sitemap.xml`, `robots.txt`). Contact form's Turnstile widget now re-renders on theme toggle. LICENSE names Addison Howe and the template author. Removed `_layouts/post.html`. First version of the research figures (later replaced) |
| `75be4f5` | Public CV from the CV project (commit `e0afca4`) published as `cv/ahowe-cv-public.pdf`; old `cv/cv.pdf` removed. Verified no email, phone or `mailto` in text, links or metadata before publishing |
| `738d886` | Publications list from `_data/publications.yml` (preprint, dissertation, PRX paper); SIAM 2021–2026, with the About page now rendering closed date ranges correctly |
| `0beacc2` | TA award year 2022; Humphreys title "Adjunct Instructor" (both chosen by the user to match the CV) |
| `5031cc8` | Research page is a single Publications list: thumbnail on the left, title/authors/venue/description/links on the right; dissertation uses an icon tile |
| `5d278c7` | Accent color green → blue (`#0868c8` light, `#4da6ff` dark; favicon hue; WCAG AA) |
| `4797f0b` | Removed jekyll-scholar, its config, `bibtemplate.html`, `cv/ref.bib`, `cv/biblatex.cfg` (17 fewer gems; built site unchanged) |

## Notes

- **CV workflow:** the CV's LaTeX lives in `~/Documents/cv` (separate project, by design).
  To update the site, copy `build/ahowe-cv-public.pdf` to `cv/ahowe-cv-public.pdf`. Never
  copy `build/ahowe-cv.pdf`, which is the private version with email and phone.
- **Publications:** edit `_data/publications.yml`. Thumbnails live in `images/research/`
  (about 320–360 px square WebP). Current ones are cropped from the published figures the user
  downloaded: the orange NarG render from the preprint's Fig. 3D and the landscape surface
  from PRX Fig. 2a.
- **Figure lesson:** my first two picks came from local manuscript/thesis files whose
  numbering doesn't match the published papers, and both were wrong. APS and bioRxiv block
  automated downloads, so when a specific published figure is wanted, ask the user to
  download it.
- **Link previews:** `_config.yml` sets `author`, `social.links`, `twitter.card: summary` and a
  default `image` (the headshot). Pages get previews from their `title`/`description`.

## Decisions

- Old `/cv/cv.pdf` links (e.g. from older CV copies) are left as a 404, by the user's choice.
- The blue favicon stays; the site accent was changed to match it.

## Open items

- ~~**Link-preview image.**~~ Done 2026-12-07: `images/og-card.png` (landscape version), source in
  `docs/og-card/`; previews use the large-image card.
- **Dissertation thumbnail:** uses a graduation-cap tile; swap in a figure if one is chosen.
- **Not started:** notes/blog section with math rendering, interactive landscape demo.
- **Scheduled link check:** GitHub disables scheduled workflows after 60 days without repo
  activity; re-enable from the Actions tab if that happens.
