# YOURLS short links

The files live in `public_html/yourls/` locally and `/home1/sa1792ca/public_html/yourls/` on BigRock. Root Apache routing preserves the public address `https://abhinavkr.com/s/`. The administration login is at `https://abhinavkr.com/s/admin/`.

Like WordPress, the runtime folder is ignored by Git. GitHub maintains the root routing and these instructions. YOURLS files, user settings, plugins, and MySQL data are managed separately. Publishing the homepage or personal projects preserves them.

## Configuration and credentials

The standard YOURLS configuration is `public_html/yourls/user/config.php`. It contains the database connection, site URL, cookie key, and the admin username/password hash. This file stays out of GitHub. The database and user are both `sa1792ca_yourls`, hosted on `localhost`; existing table names use the `yprexe_` prefix.

The database password is separate from the YOURLS administrator password. The existing admin account is `abhinav4848`. Its saved password is hashed and cannot be read back as plain text. Migration preserves that hash and the cookie key.

## Maintenance and backups

The old installation was YOURLS 1.8.1. The migrated runtime uses the official 1.10.6 release, with the original user configuration, plugins, and custom pages retained. The table upgrade adds the upstream URL index and records the new application/database version.

The new database already contained the imported 138 links and 4,320 click records. Both tables were fingerprinted before and after the upgrade to verify preservation. The incompatible legacy Import/Export plugin was removed from the active plugin list and kept in private backups. Hyphen support, lowercase handling, long-URL fixes, and random backgrounds remain active. Use MySQL backups for export and recovery; the legacy importer is not installed in the public runtime.

Before an upgrade, export the MySQL database and back up `user/`. Download the official release, overwrite its runtime files while preserving user settings, then follow the admin upgrade procedure. See the [official upgrade instructions](https://yourls.org/docs/guide/upgrade).

Migration backups are under `local-only/backups/yourls/` on this computer and `/home1/sa1792ca/yourls-backups/migration-2026-12-01/` on the server. These backups contain private settings and are outside the published web root.

The original D drive installation lost three duplicated supporting files during duplicate cleanup. Those files were recovered from their verified E drive copies using the deletion manifest before migration.
