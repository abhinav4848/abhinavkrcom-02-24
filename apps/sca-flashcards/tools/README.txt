SCA FLASHCARD BROWSER

START HERE
Open index.html or Start Browser.cmd. Both open the bundled browser directly.
To edit synonyms, open tools/config.json and find search.aliases.
To rebuild, check or package the app, see the commands below.
To restore it, use the full ZIP. Keep Original filenames/ for future rebuilds.

The browser runs from disk with index.html and assets/ together. Editing and
rebuilding are separate tasks. Python 3.10+ runs the build and packaging tools.
Node.js runs the checks, with Node 24 used in the GitHub workflow. Both tools
use their standard libraries.

EDIT SEARCH OR TOPIC SETTINGS
1. Open tools/config.json and find search.aliases.
2. Add terms to the same inner list when you want them to match each other.
   For example, the existing group for kidney function includes:

   ["egfr", "gfr", "estimated glomerular filtration rate",
    "glomerular filtration rate"]

   Extend that group for another spelling. Keep each term in one group.
3. From the folder containing index.html, run python tools/build_index.py.
   It reads the editable file and regenerates assets/data/config.js.
4. Refresh the page and try each search term. If an old result persists,
   reload with Ctrl+F5. Run node tools/verify.cjs before repackaging.

The same config file holds topic groups in concepts and systems, connections
in related, and sizing, zoom and footer settings in display and ocr.

SEARCH AND READING
Search titles and all recognised text inside the cards. Every unquoted term
must match; fragments match inside words, so bnp finds NT-proBNP. Put an exact
phrase inside double quotes. Common abbreviations use shared synonym groups.
GFR and eGFR are one group: either search returns cards containing either term,
and matching words are highlighted in both the OCR text and the image.

Filter by collection or clinical topic; sort by relevance, title or sequence.
Contents pages are hidden initially. Saved cards are remembered in this browser
on this device. Night mode follows the device theme initially, then remembers
your choice. It darkens the interface, OCR text and displayed card images.

Use Previous/Next or the left/right keys in the reader. Press / to focus search
and Escape to close the reader. Zoom and Fit keep search highlights aligned.
Thumbnails and the reader hide the bottom branding/footer while retaining all
recognised study text. Open image shows the complete original. Source images
are never edited; cropping and night-mode treatment only affect the display.

RELATED CARDS
Continue this topic prioritises the same condition in other collections.
Explore the connections uses explicit topic links, shared title words and
clinical subject groups. Reasons appear on suggestions. These links help
revision; they are not clinical recommendations or a live AI model.

PROJECT STRUCTURE
assets/js/             Browser code: theme, search, cards and the image viewer.
assets/style.css       Layout and light/dark colour palettes.
assets/data/           Generated browser copies of the settings and catalogue.
assets/images/         Card images, copied without changing their bytes.
assets/ocr/            Per-card word positions for image highlighting.
tools/config.json      Source of truth for search, topic and display settings.
tools/catalog.json     Generated searchable metadata and text for other tools.
tools/ocr-source.jsonl Source OCR text, word boxes and image hashes.
tools/tests/           Expected search and recommendation results.
tools/verify.cjs       Functional and regression checks run with Node.js.
tools/build_index.py   Rebuilds the index and generated settings with Python.
tools/package.py       Refreshes both ZIP files with Python.
.github/               GitHub README and automatic verification workflow.

Edit tools/config.json for settings and tools/ocr-source.jsonl for OCR.
The builder regenerates assets/data/config.js, assets/data/catalog.js,
assets/ocr/ and tools/catalog.json. It also copies missing card images and
cleans the source OCR file. Keep the original image bytes for reliable matching.

REBUILD, VERIFY AND PACKAGE
Run from the folder containing index.html:

  python tools/build_index.py
  node tools/verify.cjs
  python tools/package.py

Run python tools/package.py --check to verify the current files before
packaging. Run the builder first if you changed any source data or settings.
The ZIPs are written next to the browser folder. The full ZIP includes 624
images. The source ZIP omits images, so use node tools/verify.cjs
--without-images when checking that unpacked version.

The builder expects ../Original filenames/ next to this browser folder, with
Data Gathering, Differentials, Explanations and Management inside it.
File names supply card titles and ordering. SHA-256 hashes match image bytes
to the OCR rows in tools/ocr-source.jsonl. If the builder reports missing
folders or OCR, restore the inputs and rerun. For a new or changed image,
generate its OCR separately and add a record with its hash, image size,
recognised lines and word boxes before rebuilding. Use an existing row as
the format example.

Branding, hashtags, disclaimers, logo captions and Source/Details credits are
excluded from OCR text and word boxes. Rebuilds preserve that cleanup.
The checks cover the catalogue, assets, search, recommendations, viewer and
saved preferences. They simulate the browser. Open the page in a real browser
to inspect appearance. If you intentionally change the collection or results,
review and update the expected results in tools/tests/regression.json as needed.

RESTORE AND BACK UP
For a working copy, extract Flashcard-Browser.zip and open its index.html.
For a source-only copy, restore assets/images/ from a matching full ZIP or
rebuild with the original card folders. Keep a copy of Original filenames/
alongside the project and back up tools/config.json and tools/ocr-source.jsonl
with the code. The original card folders sit outside both ZIPs.
Saved cards and theme preferences live in browser storage. A new browser
profile or hosted address has its own preferences.

HOST ON THE HOMEPAGE OR ANOTHER STATIC SITE
Copy index.html and assets/ together into the destination subfolder. For
abhinavkr-homepage, use apps/sca-flashcards/. The existing Publish personal
projects workflow copies this path to public_html/projects/sca-flashcards/.
Open /projects/sca-flashcards/index.html on the configured host. The root
projects index and homepage both include a link to the app. All projects
returns to the projects index when hosted; this link is hidden for file opens.
The app is static HTML, CSS and JavaScript. Its direct-open and hosted routes
work directly. The homepage's local PHP preview router also serves it at
/sca-flashcards/. Deployment copies index.html and assets/ and keeps tools/
and the Windows launcher in the checkout.
The standalone .github workflow checks the app. In the homepage repository,
workflows run from that repository's own .github/workflows/ directory.
The Publish personal projects workflow runs tools/verify.cjs with all images
before it publishes. Run node apps/sca-flashcards/tools/verify.cjs from the
homepage repository root to run the same checks yourself.

The homepage's projects area uses hosting-level access controls. Repository
visibility is configured separately. The card images and OCR text come from
Arora Medical Education. OCR can contain errors, and the cards may reflect
older clinical guidance.
