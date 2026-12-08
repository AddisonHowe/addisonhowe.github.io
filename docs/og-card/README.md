# Link-preview card

`images/og-card.png` (1200×630) is the image shown when addihowe.com is shared on LinkedIn,
Slack, X and similar. It's set as the default `image` in `_config.yml`.

To change it, edit `card.html` (text, photo, colors) and re-render it with headless Chrome
from the repo root:

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
  --force-device-scale-factor=1 --virtual-time-budget=6000 --window-size=1200,630 \
  --screenshot="$PWD/images/og-card.png" "file://$PWD/docs/og-card/card.html"
```

Sites cache previews; LinkedIn's Post Inspector can force a refresh after a change.
