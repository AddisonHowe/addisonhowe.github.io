# addisonhowe.github.io

Source for my personal website, [addihowe.com](https://addihowe.com). Built with Jekyll and
[jekyll-scholar](https://github.com/inukshuk/jekyll-scholar), adapted from
[sbryngelson/academic-website-template](https://github.com/sbryngelson/academic-website-template).

## Local development

Requires Ruby and Bundler.

```sh
bundle install
bundle exec jekyll serve   # or: rake preview
```

Then open <http://localhost:4000>.

## Deploying

The site is served from `deploy-branch`, not `main`, because GitHub Pages' built-in Jekyll
does not support jekyll-scholar. To publish, commit your changes on `main` and run:

```sh
rake publish
```

This builds the site in production mode (enabling analytics), copies `_site/` onto
`deploy-branch`, commits, pushes, and returns to `main`. It refuses to run with a dirty
working tree.

## Where things live

| Path | Contents |
| --- | --- |
| `_data/me.yml` | Name, photo, profile links (sidebar) |
| `_data/education.yml`, `awards.yml`, `affiliations.yml`, `news.yml` | Lists rendered on the home and about pages |
| `_data/footer.yml` | Footer text |
| `_pages/` | One Markdown file per page |
| `_includes/` | Shared HTML: `head`, `header` (navbar), `sidebar`, `footer`, `analytics` |
| `_config.yml` | Site settings, navbar pages (`nav_pages`), jekyll-scholar config |
| `cv/cv.pdf` | CV linked from the sidebar |
| `images/` | Profile photo and the cats gallery |

## Styling

`_sass/bootstrap.scss` is a compiled [Bootswatch](https://bootswatch.com/4/) theme (currently
Darkly). Swap themes with `./switch_theme.sh <theme-name>`. Site-specific overrides go in
`_sass/SHB_css.scss`.
