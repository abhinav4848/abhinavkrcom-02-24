# abhinavkr.com homepage

Source files for the homepage at <https://abhinavkr.com/>.

## Design preferences

The homepage follows the Creator direction with readable Manrope sans-serif type, comfortable line spacing, and a persistent light/dark theme toggle. Avoid the crowded, decorative serif typography used in the earlier Editorial and Personal desk concepts.

Order the gallery: In Scotland (abhinav2), On camera (abhinav3), Studio, Med school days (med-school-days.jpg). Keep the salary video first with its supplied junior-doctor-salary.png thumbnail and 400k+ views label. The journey video comes second, titled "My Full Journey to Becoming a Doctor in UK as an IMG", with the supplied full-journey-img-doctor.png thumbnail. Keep @drabhinavkr clearly labelled as the main YouTube channel and @DrAbhinavLifestyle as the second, travel/lifestyle channel.

Use the selected lime accent (#7FFF09) for primary actions while keeping the light/dark palettes and each social network's brand colours and icons. Preserve every social, writing, and project link. Order the coloured dropdowns: visiting card, writing, projects, then email updates. Keep the original QR card and Kit signup.

Keep newsletter signup in a closed-by-default dropdown so it does not take up a full section of the homepage.

Keep the bottom no-nonsense About me section linked from the top navigation. It covers medicine in India and the UK, PLAB videos, the salary video's 400k+ views, other creative interests, and Google Street View uploads with a 360 camera. Writing and project links use a coloured glow and shadow on hover and keyboard focus, without an underline.

## Folder structure

```text
homepage/
  index.htm
  css/
  image/
apps/
schemas/
scripts/
  deploy-homepage.sh
  configure-site-routing.py
  deploy-projects.sh
  stamp-site.mjs
.github/workflows/
```

Edit `homepage/index.htm` for the landing page, `homepage/css/style.css` for its styling, and `homepage/css/formkit.css` for the Kit newsletter embed. The image and icon files are under `homepage/image/`.

The server layout is:

```text
public_html/
  .htaccess
  homepage/
    index.htm
    css/
    image/
  projects/
  wordpress/
    blog/
    musings/
    personal/
    spsdarj/
```

Apache's root `.htaccess` serves `homepage/index.htm` at `/` and maps `/css/` and `/image/` to the homepage's asset folders. `/blog/`, `/musings/`, `/personal/`, and `/spsdarj/` map to their installations in `wordpress/`. Visitors keep the existing public addresses. Projects use `/projects/` and their existing login.

`scripts/configure-site-routing.py` maintains a marked block in the root `.htaccess` and preserves the hosting account's PHP directives. Each WordPress installation also has routing for its clean public address. WordPress files, uploads, settings, and databases are managed on the host.

## Working copy

```sh
git clone https://github.com/abhinav4848/abhinavkrcom-02-24.git abhinavkr-homepage
cd abhinavkr-homepage
```

Use this checkout for future edits. The older `D:\abhinavkr.com\02_24` copy is replaced by `D:\abhinavkr.com\homepage`. Its previous contents are preserved in `D:\abhinavkr.com backups\homepage-before-reorganization-2026-12-01`.

## Preview locally

```sh
python -m http.server --directory homepage 8000
```

Open <http://localhost:8000/index.htm>. This previews the static homepage and its assets. An Apache server using the root routing is needed to preview the combined homepage, projects, and WordPress URLs.

## Save changes to GitHub

```sh
git status
git diff
git add homepage
git commit -m "Update homepage"
git push origin main
```

When changing a workflow, deployment script, or documentation, stage those named files too.

## Automatic publishing

The **Publish homepage** workflow runs for pushes to `main` that change `homepage/`, its publishing tools, or its workflow. It checks and stamps the update date, uploads assets before `index.htm`, and configures root routing.

| Repository source | Hosting destination | Public URL |
| --- | --- | --- |
| `homepage/index.htm` | `public_html/homepage/index.htm` | `/` |
| `homepage/css/` | `public_html/homepage/css/` | `/css/` |
| `homepage/image/` | `public_html/homepage/image/` | `/image/` |
| `apps/` | `public_html/projects/` | `/projects/` |

The **Publish personal projects** workflow handles app changes. See `apps/README.md` for databases and app setup. Extra files on the host are retained by routine uploads. The homepage workflow updates its managed root routing block on each run.

The Bookmarks app lives in `apps/bookmarks/` and publishes at `/projects/bookmarks/`. Its existing bookmarks are stored privately in `bookmarks.sqlite`, with configuration in `config/bookmarks/.env` inside the data directory. New installs create an empty database automatically from `schemas/bookmarks.sql`. GitHub contains the source and schema; database backups stay private.

The matching local copy is `D:\abhinavkr.com\projects\bookmarks`, with data under `D:\abhinavkr.com\private-data`. The original standalone `D:\abhinavkr.com\sites` files are preserved in `D:\abhinavkr.com backups\sites-before-project-integration-2026-12-01`. Make ongoing source changes in this repository.

The temporary address is <http://sh00003.bigrock.tempwebhost.net/~sa1792ca/>. Internal routing supports its `/~sa1792ca/` prefix. Publishing and folder changes do not change public DNS.

## Automatic update date

Before publication, `scripts/stamp-site.mjs` stamps `homepage/index.htm` with the latest commit date affecting `homepage/`, in UK time. Run `node --test scripts/stamp-site.test.mjs` to check this behavior. To generate a local preview, use `node scripts/stamp-site.mjs --output .deploy/stamped-preview.html`.

## Repository settings

Under **Settings → Secrets and variables → Actions**:

| Kind | Name | Value or purpose |
| --- | --- | --- |
| Variable | `HOMEPAGE_SSH_HOST` | `66.116.209.33` |
| Variable | `HOMEPAGE_SSH_PORT` | `22` |
| Variable | `HOMEPAGE_SSH_USER` | `sa1792ca` |
| Variable | `HOMEPAGE_DIRECTORY` | `/home1/sa1792ca/public_html` |
| Variable | `HOMEPAGE_AUTO_DEPLOY` | `true` enables automatic publishing |
| Secret | `HOMEPAGE_SSH_KEY` | Dedicated deployment private key |
| Secret | `HOMEPAGE_KNOWN_HOSTS` | Pinned SSH host identity |

`HOMEPAGE_DIRECTORY` identifies the web root. The homepage script appends `/homepage` and the projects script appends `/projects`. The local credentials are under the Git-ignored `.deploy/` folder. Keep a private backup of those files.

## Preview or publish manually

Open **Actions → Publish homepage → Run workflow** on `main`. Leave **dry_run** checked to preview transfers and routing changes. Uncheck it to publish.

Setting `HOMEPAGE_AUTO_DEPLOY` to `false` pauses automatic publishing. Manual homepage runs remain available. The projects workflow requires this setting to be `true` for its manual runs too.

One-time reorganization backups are stored privately under the hosting account's `homepage-backups/` folder. Routine publishing preserves them.
