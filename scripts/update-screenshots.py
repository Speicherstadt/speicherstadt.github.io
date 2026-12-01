#!/usr/bin/env python3
"""Refresh the card screenshots in assets/img/ from the apps' own repositories.

Run weekly by .github/workflows/screenshots.yml. SOURCES names the screenshot each card
uses, light and dark. A source is only fetched and converted when its git blob changed
since the last run (recorded in assets/img/screenshots.json), so the WebP files only
change, and only get committed, when an app updated its screenshot.

Conversion: scale to 960 px wide, keep the top 600 px (16:10), save as WebP.
"""
import io, json, os, urllib.request
from PIL import Image

SOURCES = {
    "haben":          ("haben", "docs/screenshot-belege.png", "docs/screenshot-belege-dunkel.png"),
    "belegt":         ("belegt", "docs/assets/screenshot-archiv.png", "docs/assets/screenshot-archiv-dunkel.png"),
    "kontext":        ("kontext", "docs/screenshots/calendar.png", "docs/screenshots/calendar-dark.png"),
    "schreibzeug":    ("schreibzeug", "docs/screenshots/editor-light.png", "docs/screenshots/editor-dark.png"),
    "stellwerk":      ("stellwerk", "docs/screenshot.png", "docs/screenshot-dark.png"),
    "kennwort":       ("kennwort", "docs/assets/screenshots/entries-desktop-light.webp",
                       "docs/assets/screenshots/entries-desktop-dark.webp"),
    "soll":           ("soll", "docs/assets/screenshots/heute-light-desktop.png",
                       "docs/assets/screenshots/heute-dark-desktop.png"),
    "steuerzentrale": ("steuerzentrale", "docs/assets/screenshots/uebersicht-hell.webp",
                       "docs/assets/screenshots/uebersicht-dunkel.webp"),
    "abgeholt":       ("abgeholt", "docs/assets/screenshots/rechnungen-hell.png",
                       "docs/assets/screenshots/rechnungen-dunkel.png"),
}
WIDTH, HEIGHT = 960, 600


def api(path, raw=False):
    req = urllib.request.Request(f"https://api.github.com/repos/Speicherstadt/{path}",
                                 headers={"Accept": "application/vnd.github.raw" if raw else "application/vnd.github+json"})
    if os.environ.get("GITHUB_TOKEN"):
        req.add_header("Authorization", f"Bearer {os.environ['GITHUB_TOKEN']}")
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read() if raw else json.load(r)


def convert(data, out):
    im = Image.open(io.BytesIO(data)).convert("RGB")
    w, h = im.size
    im = im.resize((WIDTH, round(h * WIDTH / w)), Image.LANCZOS)
    if im.height < HEIGHT:
        raise SystemExit(f"{out}: source is wider than 16:10, cannot fill {WIDTH}x{HEIGHT}")
    im.crop((0, 0, WIDTH, HEIGHT)).save(out, "WEBP", quality=82, method=6)


def main():
    img = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "img")
    state_path = os.path.join(img, "screenshots.json")
    state = json.load(open(state_path)) if os.path.exists(state_path) else {}
    for app, (repo, light, dark) in SOURCES.items():
        for mode, src in (("light", light), ("dark", dark)):
            key = f"{repo}/{src}"
            sha = api(f"{repo}/contents/{src}")["sha"]
            out = os.path.join(img, f"{app}-{mode}.webp")
            if state.get(key) == sha and os.path.exists(out):
                continue
            convert(api(f"{repo}/contents/{src}", raw=True), out)
            state[key] = sha
            print(f"updated {app}-{mode}.webp from {key}")
    with open(state_path, "w") as f:
        json.dump(dict(sorted(state.items())), f, indent=2)
        f.write("\n")


if __name__ == "__main__":
    main()
