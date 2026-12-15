// Cloudflare Pages Function: same apt-only proxy as netlify/edge-functions/apt.js.
import handler from '../netlify/edge-functions/apt.js';
export const onRequest = (context) => handler(context.request);
