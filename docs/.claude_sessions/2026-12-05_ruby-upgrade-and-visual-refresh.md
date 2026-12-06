# 2026-12-05 (part 2): Ruby/Jekyll upgrade and visual refresh

Follow-up to [2026-12-05_cleanup-actions-deploy-content-contact-form.md](2026-12-05_cleanup-actions-deploy-content-contact-form.md).

## Summary

Upgraded the toolchain (Ruby 3.1 → 3.4, Jekyll 4.3 → 4.4, LibSass → Dart Sass,
html-proofer 4 → 5) with no visual change, then replaced Bootstrap 4 + Bootswatch Darkly +
jQuery with Bootstrap 5.3 and a new design that has light and dark modes. After user
feedback the name was removed from the navbar and profile card, the current role became the
first credential, and the profile icons were boxed and spaced out. Everything is live.

State before this part: `git checkout 6439079`

## Commits

| Commit | Change |
| --- | --- |
| `f254359` | Ruby 3.4 (`.ruby-version`), Jekyll 4.4.1, Dart Sass (jekyll-sass-converter 3), html-proofer 5.2; lockfile regenerated for `arm64-darwin` + `x86_64-linux-gnu` only. Pixel-identical screenshots before/after |
| `ec3aa7e` | Session note for part 1 |
| `353e197` | Visual refresh: Bootstrap 5.3.9 served from `assets/vendor/`, `_sass/_site.scss` theme (CSS variables per `data-bs-theme`), `assets/js/theme.js` toggle, new navbar/profile card/cards/gallery/footer, Inter font, Font Awesome 7 and academicons with SRI, page titles as `<h1>`, HTML-only pages renamed `.md` → `.html`. Removed 107 Bootstrap 4/jQuery/Bootswatch files, `switch_theme.sh`, `update_bootstrap.sh`, `_data/footer.yml` |
| `e1235eb` | `ruby "~> 3.4"` in the Gemfile (see "Preview incident" below) |
| `1975cd0` | Name removed from navbar and profile card; role (`me.yml`: `role`, `organization`) shown above the PhD; boxed 40px icons with 12px gaps; wider sidebar (`col-md-5`) |

## Design notes

- **Light/dark:** an inline script in `<head>` sets `data-bs-theme` from `localStorage`
  (`theme`) or the system preference before first paint, so there's no flash of the wrong
  theme. The navbar button toggles and stores the choice; with no stored choice the site
  follows system changes live.
- **Colors** live in `_sass/_site.scss` as `--site-*` and overridden `--bs-*` variables for
  each theme. Green accent kept from the old site (`#0a7a5a` light, `#2fca9b` dark); all
  text/background pairs checked for WCAG AA.
- **Turnstile** picks light/dark from the site theme when the contact page loads; toggling
  afterwards doesn't restyle it until reload.
- **Updating Bootstrap:** drop the new release's `bootstrap.min.css` and
  `bootstrap.bundle.min.js` into `assets/vendor/bootstrap-<version>/` and update the paths
  in `_includes/head.html` and `_includes/footer.html` (README has this too). The 5.3.9 files
  were checked byte-identical between jsDelivr and cdnjs.

## Local environment changes (outside the repo)

- Ruby 3.4.13 installed with `ruby-install ruby 3.4 -- --with-openssl-dir="$(brew --prefix openssl@3)"`.
  Homebrew's default OpenSSL 4 breaks Ruby 3.4's `openssl` extension.
- Command Line Tools updated 26.6 → 27.2 (Homebrew refused the old version).
- Removed a stale `/Library/Developer/CommandLineTools/usr/include/c++` (three files from
  2022) that shadowed the SDK's C++ headers; with it present, Ruby's build recorded
  `CXX = false` and C++ gems like `eventmachine` failed to compile.
- `chruby` + `.ruby-version` switch this repo to 3.4; the shell default stays 3.1.3.

## Preview incident

The first local preview of the redesign ran in a terminal opened before Ruby 3.4 existed, so
chruby couldn't switch and Bundler ran under Ruby 3.1. It silently re-resolved
`Gemfile.lock` to LibSass, which doesn't understand `@use`, so the compiled `main.css` was
just `@use "site";` and the page rendered with no site styling. The lockfile was restored
and the Gemfile now requires Ruby 3.4, so this fails with a clear error. After installing a
new Ruby, open a new terminal and check `ruby -v` in the repo.

## Decisions

- **Repo stays public.** On GitHub Free, Pages only works with public repos; GitHub Pro or
  moving hosting to Cloudflare were offered and declined. No secrets are in the repo.
- **Design direction (b):** refreshed look with light/dark modes. The chess.com box became
  an icon in the profile row; the footer is one line (© / Contact / About this site); the
  navbar "AH" logo was dropped (favicon unchanged).

## Open items

- ~~**CV PDF** still shows the gmail address and "PhD Candidate".~~ Closed 2026-12-06: the CV project (commit `e0afca4`) now builds separate public and private PDFs; the public one, with no email or phone, is published as `cv/ahowe-cv-public.pdf` (old `cv/cv.pdf` removed).
- **`_layouts/bibtemplate.html`** still uses Bootstrap 4 button classes; redo it with the
  Publications page.
- **Not started:** Publications page from `ref.bib` (`shb` citation style file missing),
  link-preview/SEO tags and sitemap, research figure, notes/blog section, interactive
  landscape demo.
- **Unused files** left in place: `images/placeholder.png`, `images/myphoto.JPG` (kept on
  purpose), `_layouts/post.html`.
