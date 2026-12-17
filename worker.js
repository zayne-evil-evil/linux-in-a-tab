// Cloudflare Workers entry: static files come from assets; /apt is the apt-only proxy.
import apt from './netlify/edge-functions/apt.js';
export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/apt') return apt(request);
    return env.ASSETS.fetch(request);
  },
};
