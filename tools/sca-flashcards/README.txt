SCA FLASHCARD MAINTENANCE

IN THE abhinavkr.com CHECKOUT
Run all commands from the checkout root.

Browser: public_html/projects/sca-flashcards/index.html and assets/
Editable inputs and tools: tools/sca-flashcards/
Original card folders for a full rebuild: local-only/flashcard-originals/
Generated ZIPs: local-only/packages/

Open the browser HTML directly, use the Start Browser.cmd beside this guide,
or visit /projects/sca-flashcards/ on the website. Only the browser HTML and
assets are published. Tools and editable inputs stay outside public_html.

EDIT SEARCH OR TOPIC SETTINGS
Edit tools/sca-flashcards/config.json. The search.aliases arrays group
interchangeable terms, such as egfr, gfr and estimated glomerular filtration
rate. Keep each term in one group. The same file holds topic groups,
recommendation settings, display settings, and OCR cleanup settings.

Full rebuild, with the original image folders restored:
  python tools/sca-flashcards/build_index.py

Verify the bundled browser without rebuilding:
  node tools/sca-flashcards/verify.cjs

Build and verify standalone ZIP packages:
  python tools/sca-flashcards/package.py --check

The builder expects Data Gathering, Differentials, Explanations and Management
inside local-only/flashcard-originals/. SHA-256 hashes match image bytes to
ocr-source.jsonl. The supplied browser already contains its generated index,
OCR assets and card images, so a normal deployment needs no full rebuild.

SOURCE AND GENERATED FILES
config.json       Editable search, topic, recommendation and display settings.
ocr-source.jsonl  Original OCR text, word boxes and image hashes.
catalog.json      Generated metadata for maintenance tools.
tests/            Expected search and recommendation results.
verify.cjs        Node functional and regression checks.
build_index.py    Python standard-library builder.
package.py        Produces the full and source-only standalone ZIPs.
standalone/       GitHub templates used inside the standalone ZIPs.
Start Browser.cmd Windows launcher for this checkout and the standalone ZIP.

The builder regenerates public_html/projects/sca-flashcards/assets/data/ and
assets/ocr/, and catalog.json beside this guide. It copies missing original
images without modifying their bytes. It preserves OCR cleanup that excludes
branding and footer credits. For a new card, generate OCR separately and add
its hash, dimensions, recognised lines and word boxes to ocr-source.jsonl.

SEARCH AND READING
Search supports unquoted terms, quoted phrases, fragments and shared
synonyms. Filter by collection or topic and sort by relevance, title or
sequence. Related cards use configured topic links and shared subjects.
The reader supports highlights, Previous/Next, arrow keys, zoom and Fit.
Press / to focus search and Escape to close the reader. Saved cards and
theme preferences use browser storage and are specific to each browser.

VERIFICATION
The Node checks cover catalogue data, assets, search, recommendations,
viewer highlights, saved-card persistence, themes, and OCR cleanup.
They simulate browser behavior. Open the browser page for visual review.
When intentionally changing expected results, update tests/regression.json.
GitHub Actions runs this verifier before publishing the projects.

STANDALONE ZIP LAYOUT
Exported ZIPs have index.html and assets/ at their root, with tools/ alongside
them and a root Start Browser.cmd. In an extracted standalone ZIP, run:
  node tools/verify.cjs
  python tools/build_index.py
  python tools/package.py

For a source-only ZIP, restore assets/images/ from the full ZIP, or use
node tools/verify.cjs --without-images for source-only verification.
A standalone full rebuild expects ../Original filenames/ beside the extracted
browser folder. The build and verification tools support both layouts.

BACKUP AND RESTORE
Back up the original card folders, config.json and ocr-source.jsonl along
with the code. The originals are excluded from Git and from exported ZIPs.
Restore a full ZIP and open index.html for an offline browser copy. Restore
the entire checkout and its ignored originals for ongoing maintenance.
