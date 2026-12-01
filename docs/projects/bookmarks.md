# Bookmarks

A searchable directory of websites, grouped by category, with notes and a JSON export.

Open `/projects/bookmarks/` on the host or `/projects/bookmarks/` with the repository's PHP preview router. It uses the existing Projects browser login on the host.

Run `python scripts/init-project-databases.py` from the repository root for a fresh installation. This creates the empty Bookmarks database and its `.env` settings alongside the other projects. The database schema lives in `database-schemas/bookmarks.sql`; the app reads its settings through `public_html/projects/_shared/database.php`.

The local database is `projects-data/databases/bookmarks.sqlite`, configured by `projects-data/config/bookmarks/.env`. The host uses `projects-data/databases/bookmarks.sqlite` and `projects-data/config/bookmarks/.env`, outside `public_html`. These files are ignored by Git and retained across deployments.

To restore existing bookmarks, use a SQLite backup of `bookmarks.sqlite` in the configured database location. The original `bookmarks.db` has the same schema and can also be restored as `bookmarks.sqlite`. Back up an open database using SQLite's backup API or `.backup` command. The initializer creates missing databases and keeps existing ones.

**Export Bookmarks** downloads a UTF-8 `bookmarks.json` containing a flat `bookmarks` array with `title`, `url`, `notes`, and `category` fields. Keep that export privately with your backups. The SQLite backup preserves the database directly.

The original destructive `setup.php`, static `sites.htm`, data JSON, and public database are unnecessary for deployment. Fresh setup is handled by the common initializer, and the saved data lives outside the web root.
