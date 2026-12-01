# Configuration examples

`projects/<name>.env.example` contains sample settings for each application. The actual files live in `projects-data/config/<database-name>/.env`, outside `public_html`, and are ignored by Git. The database initializer creates missing working settings automatically.

Both patient applications use `config/patients/.env`; the learning applications use `config/learning/.env`. Examples identify the SQLite path and optional settings without containing live credentials.

`projects.htaccess.example` documents the server-only Projects folder login and private-data setting. Replace its account paths for a new host and let cPanel Directory Privacy create the password file. The existing server configuration is retained during deployment.
