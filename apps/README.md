# Personal projects

The PHP projects use PHP 8.4 with PDO SQLite. Smart Search's importer also uses PHP's DOM extension. SCA Flashcards is a static app with bundled images and search data. Preview the apps locally with the included router. Projects and the homepage publish through separate GitHub Actions workflows.

## Fresh installation

From a new checkout, run:

```sh
python scripts/init-project-databases.py
```

The script creates all eleven empty SQLite databases from the checked-in `schemas/` files and adds missing local `.env` settings. Run it again if needed. Existing records and settings are retained. To use a different data folder, pass `--data-dir /path/to/private-data` and set `LEGACY_PROJECT_DATA` to that directory for PHP.

From the repository in PowerShell, use the downloaded local PHP runtime if present:

```powershell
& .deploy/php-runtime/php.exe -n -d extension_dir=.deploy/php-runtime/ext -d extension=pdo_sqlite -d extension=mbstring -d extension=gd -S 127.0.0.1:8001 -t apps scripts/preview-legacy-apps.php
```

With PHP already installed and those extensions enabled, run:

```sh
php -S 127.0.0.1:8001 -t apps scripts/preview-legacy-apps.php
```

Open <http://127.0.0.1:8001/fuel/> to start. Other routes include `/search/`, `/bookmarks/`, `/lexicon/`, `/edfed/`, `/patients/`, `/patients-legacy/`, `/media/`, `/twitter/`, `/diary/`, `/learning/210-mini-signup.php`, and `/learning-names/`.

SCA Flashcards is available at `/sca-flashcards/` through this router. You can also open `apps/sca-flashcards/index.html` directly from disk.

Keep these previews on loopback. The original projects include old authentication, file upload and session code and would need a separate review before being exposed on a public server.

## Configuration and data

Copy the project's `.env.example` to `private-data/config/<database-name>/.env` if setting up another checkout. Set `DB_DATABASE` to an absolute path or a path relative to that `.env` file. On a server, use a private directory outside its document root and set the PHP process environment variable `LEGACY_PROJECT_DATA` to that directory. Both patient versions use `config/patients/.env`. The learning pages and names example share `config/learning/.env`.

`private-data/databases/` holds eleven one-file SQLite databases. The databases and live configuration are ignored by Git. Lexicon and Media attachments use the applications' existing ignored `files/` and `storage/` paths. Back up attachments separately from their databases. Saturnalia has a database and sample configuration only. Its PHP source was absent from the reviewed folders.

EDFED's optional administrator override uses `ADMIN_OVERRIDE` in its private `.env` and defaults to disabled. Diary and Twitter keep support for their old password hashes. New signups use PHP's password hashing API.

## Database backups

To back up a database while it is open, use the SQLite backup API or the SQLite command-line shell's `.backup` command. Restore a backup into a new directory, then point the appropriate configuration at the restored file. Restore uploaded attachments alongside their database records.

## Staging deployment

The **Publish personal projects** workflow updates the existing password-protected `public_html/projects/` folder. It runs the initializer against `projects-data/` beside the web root. The workflow uploads committed app files and schema definitions. Existing SQLite files, `.env` settings, server access settings and attachments stay in place. The same hosting settings and deployment key used for the homepage also serve this workflow.

On a new host, set up the protected projects folder first and set Apache's `LEGACY_PROJECT_DATA` environment variable to the absolute path of your private `projects-data` directory. Then run the workflow. To move existing records or attachments to a new host, restore them separately from private backups.

In Smart Search, use **Export engines** to download the engine settings and **Import engines** to restore them. The import accepts older exports too and skips matching engine identifiers.

## SCA Flashcards

The homepage and Projects list link to `/projects/sca-flashcards/` on the host. It uses the Projects browser login. Its `index.html` and `assets/` are ready to publish. The workflow runs `node apps/sca-flashcards/tools/verify.cjs` before deploying to check the card catalogue, images, search, viewer, and saved preferences.

Saved cards and theme preferences use browser storage and are specific to the browser and device. The app's bundled card content is shared through deployment. Its build tools, OCR source, and Windows launcher stay in GitHub and the local checkout. The deployment copies the runtime page and assets.

For search synonyms, edit `apps/sca-flashcards/tools/config.json`. The maintenance and rebuild instructions are in `apps/sca-flashcards/tools/README.txt`. Rebuilding the full index requires the original card folders described there. The supplied index works with the bundled images.

## Bookmarks

The bookmark directory is at `/projects/bookmarks/` and uses the existing Projects login. Search matches website titles, notes, and categories. **Export Bookmarks** downloads a JSON copy. Its private `bookmarks.sqlite` database and `.env` follow the same installation, backup, and deployment rules as the other PHP apps. See `bookmarks/README.md` for restoration details.

## NHS & PCDS Search

GP Leaflets is at `/projects/gpleaflets/` and uses the Projects login. It is a static app with bundled NHS and PCDS condition lists. Both lists, scripts, and styles publish through GitHub Actions. It needs no SQLite database or Node server. See `gpleaflets/README.md` for its source selector, viewer, and maintenance instructions.
