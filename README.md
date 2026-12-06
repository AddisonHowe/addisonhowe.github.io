# addisonhowe.github.io

Source for my personal website, [addihowe.com](https://addihowe.com). Built with Jekyll,
adapted from
[sbryngelson/academic-website-template](https://github.com/sbryngelson/academic-website-template).

## Local development

Requires the Ruby version in `.ruby-version` (install with `ruby-install ruby 3.4`;
chruby switches to it automatically in this directory) and Bundler.

```sh
bundle install
bundle exec jekyll serve   # or: rake preview
```

Then open <http://localhost:4000>. To build exactly as CI does and check for broken internal
links and images:

```sh
rake test
```

## Deploying

Push to `main`. The [Build and deploy](.github/workflows/deploy.yml) workflow builds the site
in production mode (which enables analytics), runs the link check, and deploys to GitHub
Pages. Pushes to other branches are built and checked but not deployed.

A separate [weekly workflow](.github/workflows/external-links.yml) checks external links and
fails (triggering a GitHub email) if any have gone dead.

## Contact form

The site lists no email address. `/contact/` posts to a small Cloudflare Worker in
[`workers/contact/`](workers/contact/README.md), which emails the message to a private
address. Its README has the one-time Cloudflare setup.

## Where things live

| Path | Contents |
| --- | --- |
| `_data/me.yml` | Name, photo, profile links (sidebar) |
| `_data/education.yml`, `awards.yml`, `affiliations.yml`, `news.yml` | Lists rendered on the home and about pages |
| `_pages/` | One Markdown file per page |
| `_includes/` | Shared HTML: `head`, `header` (navbar), `sidebar` (home profile card), `footer`, `analytics` |
| `_sass/_site.scss` | Site theme: colors for light and dark mode, typography, components |
| `assets/vendor/` | Bootstrap 5 CSS/JS (served from the site, not a CDN) |
| `_config.yml` | Site settings, navbar pages (`nav_pages`), contact form settings, link-preview settings |
| `_data/publications.yml` | Publications on the Research page (title, authors, venue, thumbnail, links) |
| `workers/contact/` | Contact form backend (Cloudflare Worker) |
| `cv/ahowe-cv-public.pdf` | Public CV (no contact details) linked from the sidebar; built in the separate CV project |
| `images/` | Profile photo, research figures (`images/research/`), and the cats gallery |

## Styling

[Bootstrap 5.3](https://getbootstrap.com/docs/5.3/) with the site theme in
`_sass/_site.scss`. Colors are CSS variables defined for both `data-bs-theme="light"` and
`"dark"`; the visitor's system setting picks the initial mode and the navbar button overrides
it (remembered in `localStorage`, see `assets/js/theme.js`).

To update Bootstrap, put the new release's `bootstrap.min.css` and `bootstrap.bundle.min.js`
in a new `assets/vendor/bootstrap-<version>/` folder and update the paths in
`_includes/head.html` and `_includes/footer.html`.
