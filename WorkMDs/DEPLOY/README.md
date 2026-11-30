# Deploy (Cloudflare Pages)

Merging into `main` publishes the site at sherzybath.in. Day-to-day work stays on `aarkein/playground`.

## How it works
- The domain sherzybath.in is registered at GoDaddy, but its DNS is on **Cloudflare** (nameservers
  margo/gina.ns.cloudflare.com), so all DNS changes happen in Cloudflare, not GoDaddy.
- A **Cloudflare Pages** project is connected to the GitHub repo Sherzybath/Portfolio. On every push
  to `main` it runs `npm run build` (env `CI=false`, so lint warnings don't fail it) and publishes
  `build/`. Pull requests and other branches get preview URLs.
- Pages serves index.html for unknown paths when there's no 404.html, so /gallery and /project work.
  (`public/.htaccess` is only for Apache/cPanel hosting; Pages ignores it.)

## Settings (Cloudflare > Workers & Pages > the project)
Production branch `main`; framework Create React App; build `npm run build`; output `build`;
env var `CI=false`. Custom domains: sherzybath.in and www.sherzybath.in.

## Publishing
Open a pull request `aarkein/playground` -> `main` and merge it. Live in ~2-3 minutes.
