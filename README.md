# Linux in a Tab

Ubuntu 18.04 (i386) with an X11 desktop, running in the browser through the v86 emulator.

## Run on Replit

1. On replit.com: **Create App → Import from GitHub**, paste `https://github.com/zayne-evil-evil/linux-in-a-tab`.
2. Press **Run**. A Webview opens with the page; use its "open in new tab" button for full size.

## Run in GitHub Codespaces

1. On this repo's GitHub page: **Code → Codespaces → Create codespace on main**.
2. Wait for it to start. The page opens in a new tab on its own (port 8080). If it doesn't,
   open the **Ports** tab and click the globe next to port 8080.
3. If you closed it, run `node serve.mjs 8080` in the Codespace terminal and reopen port 8080.

## Deploy on Cloudflare (Workers)

1. Cloudflare dashboard: **Workers & Pages → Create → Import a repository**, pick this repo.
2. Keep the deploy command `npx wrangler deploy`; no build command is needed.
3. `wrangler.jsonc` serves the site as static assets, and `worker.js` adds the `/apt` proxy.

## Deploy on Fly.io

1. fly.io dashboard: **Launch an App → from GitHub**, pick this repo (it reads `fly.toml` and `Dockerfile`).
   Or with the CLI: `fly launch --copy-config --no-deploy`, then `fly deploy`.
2. If the name `linux-in-a-tab` is taken, change `app` in `fly.toml` (or pick a new name in the launcher).
3. Open `https://<app>.fly.dev`. The machine stops when idle and starts on the next visit.

## Deploy on Netlify

1. In Netlify: **Add new site → Import an existing project → GitHub**, pick this repo.
2. Leave the build command empty; publish directory is `.` (set in `netlify.toml`).
3. Open the site. The first start downloads about 225 MB.

## Network

The **Network → Ubuntu packages (apt)** option (on by default outside claude.ai) gives the guest an
emulated Ethernet card. Its HTTP requests go to this site's own `/apt` edge function
(`netlify/edge-functions/apt.js`, also used by `serve.mjs` in Codespaces), which only fetches from Ubuntu's archive servers. So
`apt-get install <package>` works inside Ubuntu; other sites are refused.
