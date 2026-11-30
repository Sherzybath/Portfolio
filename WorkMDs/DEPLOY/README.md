# Deploy (GoDaddy cPanel)

Merging into `main` publishes the site. Day-to-day work stays on `aarkein/playground`.

## How it works
- `.github/workflows/deploy.yml`: on every push to `main` (or "Run workflow" in the Actions tab),
  GitHub builds the app (`npm ci`, `npm run build` with `CI=false`) and uploads `build/` to the
  cPanel hosting over FTP (SamKirkland/FTP-Deploy-Action). Only changed files are uploaded after
  the first run (it keeps a `.ftp-deploy-sync-state.json` on the server; leave it there).
- `public/.htaccess` (copied into the build): sends any non-file address (`/gallery`, `/project`)
  to `index.html` so React Router handles it, and sets caching (index.html never cached, hashed
  assets cached for a year).

## One-time setup
1. **cPanel > Files > FTP Accounts**: create an account (e.g. `deploy`) with its directory set to
   `public_html` (the site root for the main domain). Note the server shown under
   "Configure FTP Client" (usually `ftp.yourdomain.com`).
2. **GitHub repo > Settings > Secrets and variables > Actions > New repository secret**:
   `FTP_SERVER`, `FTP_USERNAME` (the full `deploy@yourdomain.com`), `FTP_PASSWORD`.
3. Back up whatever is in `public_html` now (cPanel File Manager > select all > Compress), since the
   first deploy writes over it.
4. Merge `aarkein/playground` into `main` (pull request), and watch the Actions tab.

## Publishing
Open a pull request `aarkein/playground` -> `main` and merge it. The site updates in ~2-3 minutes.
Hard-refresh the browser if it looks stale.
