# Sports Tournament Manager - production image
FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

# Install only the runtime dependencies (express). Cached until package files change.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# App code, frontend and the test data used to create db.json on first start.
COPY src ./src
COPY public ./public
COPY scripts ./scripts
COPY data/seed.json ./data/seed.json

# Run as the unprivileged "node" user; it must be able to write data/db.json.
RUN chown -R node:node /app
USER node

ENV PORT=3000
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/health" || exit 1

CMD ["node", "src/server.js"]
