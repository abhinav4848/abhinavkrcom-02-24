# SCA Flashcard Browser

A standalone browser for 624 SCA revision cards, with full-text search, OCR image highlights, related cards, saved cards and night mode. The [maintenance guide](../tools/README.txt) is included in both ZIPs for offline reference.

## Open locally

Open [`index.html`](../index.html) in your browser. On Windows, [`Start Browser.cmd`](../Start%20Browser.cmd) opens the same page. Keep `assets/` alongside `index.html`. The browser runs directly from disk with its bundled files.

## Find the right file

| I want to… | Where to start |
| --- | --- |
| Add or edit search synonyms | [`tools/config.json`](../tools/config.json) → `search.aliases` |
| Change related topics, categories or display settings | [`tools/config.json`](../tools/config.json) |
| Correct recognised card text or word boxes | [`tools/ocr-source.jsonl`](../tools/ocr-source.jsonl) |
| Understand the layout, rebuild commands or restore steps | [`tools/README.txt`](../tools/README.txt) |

Each inner array in `search.aliases` groups interchangeable search terms. For example, `"egfr"` and `"gfr"` belong to the same group. Edit that source file, then run `python tools/build_index.py` from the browser folder and refresh the page. The builder regenerates `assets/data/config.js`, which the browser loads.

## Run the checks

From the folder containing `index.html`, run:

```sh
node tools/verify.cjs
```

Use `node tools/verify.cjs --without-images` with the source-only ZIP. The [GitHub workflow](workflows/verify.yml) runs these checks on Windows and Linux for pushes and pull requests. The [maintenance guide](../tools/README.txt) describes what they cover.

## Restore or host the browser

- `Flashcard-Browser.zip` includes the images and opens after extraction. The source ZIP needs `assets/images/` restored from the full ZIP or regenerated from the original cards. Keep the sibling `Original filenames/` folder and `tools/ocr-source.jsonl` for future rebuilds.
- For static hosting, deploy `index.html` and `assets/` together. In the `abhinavkr.com` repo they fit under `public_html/projects/sca-flashcards/`, which the personal projects workflow maps to `/projects/sca-flashcards/`. The index link and the local legacy PHP preview are separate from that static route. See the [maintenance guide](../tools/README.txt).
- For standalone GitHub Pages hosting, see [GitHub Pages publishing options](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

Card images and their OCR text are from Arora Medical Education. Only publish those materials if you have permission to share them.
