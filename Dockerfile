# Linux in a Tab on Fly.io (or any container host): static page + /apt proxy via serve.mjs.
FROM node:22-alpine
WORKDIR /app
COPY index.html libv86.js v86.wasm *.b64.txt serve.mjs ./
COPY netlify/edge-functions/apt.js netlify/edge-functions/apt.js
ENV NODE_ENV=production
EXPOSE 8080
USER node
CMD ["node", "serve.mjs", "8080"]
