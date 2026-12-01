# speicherstadt.org

The website of the Speicherstadt organization: <https://speicherstadt.org/> (German) and
<https://speicherstadt.org/en/> (English).

Plain HTML and CSS, no build step. GitHub Pages serves this repository as it is; `CNAME` holds the
custom domain. The projects without a domain of their own (Stellwerk, Fixpunkt, Steuerzentrale, Abgeholt) appear below
it as `/stellwerk/`, `/fixpunkt/`, `/steuerzentrale/` and `/abgeholt/`.

- `index.html`, `en/index.html`: the two languages; change both together.
- `assets/style.css`: colours as variables at the top, light and dark mode.
- `assets/img/`: project icons and screenshots (960×600 WebP, `-light` and `-dark`). The screenshots
  come from the apps' own repositories: `scripts/update-screenshots.py` lists the source of each card
  and runs every Monday via `.github/workflows/screenshots.yml` (or by hand with "Run workflow"). It
  only converts a source whose git blob changed, tracked in `assets/img/screenshots.json`.
- Star counts on the cards: `scripts/update-stars.py`, daily via `.github/workflows/stars.yml`.
- `assets/hero.js`, `assets/sky.js`: the animated night in the hero (windows and reflections; the
  WebGL sky). `assets/vendor/` holds three.js r170 (MIT), served from this site as well.
- `assets/fonts/`: Inter and Fraunces, SIL Open Font License 1.1, served from this site so no
  third-party server is contacted.
