# NHS & PCDS Search

Static condition directory restored from the original GP Leaflets project. The host serves it at `/projects/gpleaflets/` through the existing Projects browser login. The PHP preview router serves `/projects/gpleaflets/`.

`?s=1` selects NHS conditions; `?s=2` selects PCDS, which is also the default. The two bundled JSON lists are in `url_list/`. Update those files to maintain the directory. The app has no database, accounts, or server process of its own.

NHS links open in a new tab. PCDS links use the embedded viewer. **Open selected page in a new tab** remains available because external websites control whether their pages can be embedded. **Copy page link** copies the selected condition's URL.

The archived Node server under the original `dumpyard/` is unnecessary on Apache and is not published. The existing project deployment uploads the HTML, CSS, JavaScript, and JSON.
