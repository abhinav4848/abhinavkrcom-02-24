# abhinavkr.com

Working checkout: `E:\Documents\ChatGPT\Programming\abhinavkr.com`.

The `public_html` folder follows the live server's layout. Homepage and project code publishes through GitHub Actions. WordPress and YOURLS are managed separately through their applications and the hosting account.

## Folder map

```text
abhinavkr.com/
  public_html/                   Website files, arranged like the server
    .htaccess                    Editable website routing
    homepage/                    Landing page, CSS, and images
    projects/                    Personal applications
    wordpress/                   Local copy of all four blogs; ignored by Git
    yourls/                      YOURLS shortener at /s/; ignored by Git
    .well-known/                 Hosting support files; ignored by Git
    cgi-bin/                     Hosting support files; ignored by Git
  projects-data/                 Private SQLite databases and live .env files; ignored by Git
    databases/
    config/
  database-schemas/              Empty database definitions used for new installations
  config-examples/               Example configuration without live credentials
  scripts/                       Publishing, local preview, setup, and checks
  tools/sca-flashcards/          Flashcard build inputs, checks, and ZIP packaging
  docs/                          Deployment guide, project instructions, and asset credits
  local-only/                    Credentials, check results, and generated files; ignored by Git
    credentials/
    check-results/
    build/
    backups/                     Historical local setup files
  .github/workflows/             GitHub Actions definitions
  .git/                          Git's version history; managed by Git
  .gitignore
  .gitattributes
  README.md
```

A fresh Git clone contains the tracked source, examples, schemas, tools, and documentation. Restore the ignored WordPress and YOURLS files, private data, uploads, and credentials from your own backups when you need those local copies. The current checkout includes copies of the server's WordPress and YOURLS files and project uploads. Generated WordPress caches, update staging directories, temporary media uploads, and error logs are omitted from that copy.

## Local paths and server paths

| Local path, relative to this checkout | Server destination | Managed by |
| --- | --- | --- |
| `public_html/homepage/` | `/home1/sa1792ca/public_html/homepage/` | Publish homepage workflow |
| `public_html/.htaccess` | Managed section of `/home1/sa1792ca/public_html/.htaccess` | Publish homepage workflow |
| `public_html/projects/` | `/home1/sa1792ca/public_html/projects/` | Publish personal projects workflow |
| `projects-data/` | `/home1/sa1792ca/projects-data/` | Local setup or private data restore; existing server records retained |
| `public_html/wordpress/` | `/home1/sa1792ca/public_html/wordpress/` | WordPress dashboard, cPanel, or manual restore |
| `public_html/yourls/` | `/home1/sa1792ca/public_html/yourls/` | YOURLS release upload or manual restore; public URLs use `/s/` |
| `public_html/projects/*/files/` and `media/storage/` | Same paths inside server `public_html/projects/` | Application uploads or private restore |
| `local-only/credentials/` | Deployment key also stored in GitHub Actions Secrets | Private local backup and GitHub settings |

`database-schemas/` and the database initializer are sent to a temporary folder outside the server web root during project deployment. They create missing databases, then the temporary folder is removed. Guides, configuration examples, flashcard tools, Git metadata, and local-only files are not published as website files.

The local WordPress and YOURLS copies are snapshots. Updates made on the server stay there until you download another copy. Their MySQL databases are separate from the files and need their own backups. Private SQLite records and uploaded files also need separate backups; GitHub holds their application code. See [YOURLS maintenance](docs/yourls.md) for its settings and clean short-link routing.

## What to edit

- Homepage: `public_html/homepage/index.htm` and its `css/` and `image/` folders.
- Projects: `public_html/projects/<project>/`.
- Root routing: `public_html/.htaccess`, inside the BEGIN/END markers. The publisher preserves cPanel's additional PHP directives on the server.
- Database structure for new installations: `database-schemas/<name>.sql`.
- Flashcard synonyms, OCR inputs, and maintenance: `tools/sca-flashcards/`.
- WordPress content, themes, plugins, and updates: the corresponding WordPress dashboard.

The server-only Projects `.htaccess` protects the applications with the folder login and sets the private data directory. Its downloaded local copy is ignored by Git. A template is in `config-examples/projects.htaccess.example`.

## Save and publish

From this checkout:

```powershell
git status
git diff
git add public_html/homepage
git commit -m "Update homepage"
git push origin main
```

Stage the named project, script, workflow, or documentation files when changing those instead. Git ignores local WordPress files, live databases and `.env` settings, uploads, and `local-only/`.

- **Publish homepage** checks links and update timestamps, uploads homepage assets and HTML, and applies the root routing section.
- **Publish personal projects** checks the applications and fresh database setup, creates missing server databases, and publishes project code. Existing database files, settings, authentication, and uploads are retained.

Both workflows can also run from GitHub's Actions page. The homepage workflow supports a dry run. Their repository variable `HOMEPAGE_DIRECTORY` remains `/home1/sa1792ca/public_html`; renaming this local checkout does not change the hosting destination.

The GitHub repository URL is still `https://github.com/abhinav4848/abhinavkrcom-02-24.git`. The local folder name is independent of the repository's remote name. Clone it with the chosen local name:

```sh
git clone https://github.com/abhinav4848/abhinavkrcom-02-24.git abhinavkr.com
cd abhinavkr.com
```

## Data setup and local preview

Create missing local SQLite databases and settings:

```sh
python scripts/init-project-databases.py
```

This uses `database-schemas/` and writes to `projects-data/`. Existing files are retained. Copy configuration examples from `config-examples/projects/` when customizing settings. `DB_DATABASE` may be absolute or relative to the private `.env` file. Both patient applications share the patients database; the learning examples share the learning database.

With PHP and PDO SQLite available, preview the homepage and projects:

```sh
php -S 127.0.0.1:8001 -t public_html scripts/preview-site.php
```

Open `http://127.0.0.1:8001/` or `http://127.0.0.1:8001/projects/`. This loopback preview supports homepage routing and the personal projects. WordPress preview requires its own MySQL and Apache setup; use the live blogs for normal WordPress work.

For a static homepage preview without PHP:

```sh
python -m http.server --directory public_html/homepage 8000
```

Open `http://127.0.0.1:8000/index.htm`.

## Checks

```sh
node scripts/verify-projects.cjs
node tools/sca-flashcards/verify.cjs
node --test scripts/stamp-site.test.mjs
python -m unittest discover -s scripts -p test_configure_site_routing.py
```

The homepage update time uses the latest commit affecting `public_html/homepage/`, in UK time. To stamp an ignored local preview, run `node scripts/stamp-site.mjs --output local-only/build/homepage-preview.html`.

## Credentials and recovery

Keep a private backup of `local-only/credentials/`, `projects-data/`, uploaded files, and the WordPress files and database exports. The local credentials folder contains the SSH key, its public half, the pinned server identity, and the Projects folder login. None belongs in GitHub source.

GitHub Actions uses its own saved copies of `HOMEPAGE_SSH_KEY` and `HOMEPAGE_KNOWN_HOSTS`. The other settings remain `HOMEPAGE_SSH_HOST=66.116.209.33`, `HOMEPAGE_SSH_PORT=22`, `HOMEPAGE_SSH_USER=sa1792ca`, and `HOMEPAGE_AUTO_DEPLOY=true`.

Use [the illustrated deployment guide](docs/deployment-guide.html), [project setup instructions](docs/projects/README.md), [script reference](scripts/README.md), [design preferences](docs/design.md), and [asset credits](docs/assets.md) for more detail.
