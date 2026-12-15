# Linux in a Tab

Ubuntu 18.04 (i386) with an X11 desktop, running in the browser through the v86 emulator.

## Deploy on Netlify

1. In Netlify: **Add new site → Import an existing project → GitHub**, pick this repo.
2. Leave the build command empty; publish directory is `.` (set in `netlify.toml`).
3. Open the site. The first start downloads about 225 MB.

## Network

The **Network → Ubuntu packages (apt)** option (on by default on Netlify) gives the guest an
emulated Ethernet card. Its HTTP requests go to this site's own `/apt` edge function
(`netlify/edge-functions/apt.js`), which only fetches from Ubuntu's archive servers. So
`apt-get install <package>` works inside Ubuntu; other sites are refused.
