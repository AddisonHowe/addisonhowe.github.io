# addisonhowe.github.io

Source for my personal website, [addihowe.com](https://addihowe.com). Built with Jekyll and
[jekyll-scholar](https://github.com/inukshuk/jekyll-scholar), adapted from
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
| `_data/footer.yml` | Footer text |
| `_pages/` | One Markdown file per page |
| `_includes/` | Shared HTML: `head`, `header` (navbar), `sidebar`, `footer`, `analytics` |
| `_config.yml` | Site settings, navbar pages (`nav_pages`), contact form settings, jekyll-scholar config |
| `workers/contact/` | Contact form backend (Cloudflare Worker) |
| `cv/cv.pdf` | CV linked from the sidebar |
| `images/` | Profile photo and the cats gallery |

## Styling

`_sass/bootstrap.scss` is a compiled [Bootswatch](https://bootswatch.com/4/) theme (currently
Darkly). Swap themes with `./switch_theme.sh <theme-name>`. Site-specific overrides go in
`_sass/SHB_css.scss`.
