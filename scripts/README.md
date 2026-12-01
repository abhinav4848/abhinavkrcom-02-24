# Website scripts

Run these from the checkout root. Public files live under `public_html`; private app data lives beside it in `projects-data`.

| Script | Purpose |
| --- | --- |
| `deploy-homepage.sh` | GitHub Actions publishes `public_html/homepage` and applies the source root `.htaccess` routing. |
| `deploy-projects.sh` | GitHub Actions publishes `public_html/projects` and creates missing private databases. |
| `configure-site-routing.py` | Applies the routing block from `public_html/.htaccess` while preserving cPanel directives. |
| `init-project-databases.py` | Creates missing SQLite files and private settings from `database-schemas`. |
| `preview-site.php` | Loopback PHP preview for the homepage and `/projects/` URLs. |
| `stamp-site.mjs` | Sets the homepage update label from its latest Git commit. |
| `verify-projects.cjs` | Checks homepage project destinations, the Projects index, and GP Leaflets interactions. |
| `stamp-site.test.mjs` | Verifies update timestamps and the history used to generate them. |
| `test_configure_site_routing.py` | Checks routing publication preserves hosting settings. |

Flashcard-specific build inputs, checks, and ZIP packaging are in `tools/sca-flashcards`. Generated check results and packages belong in ignored `local-only` folders. GitHub Actions provides SSH credentials through repository secrets; shell publishing scripts use temporary key files and remove them when finished.
