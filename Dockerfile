# syntax=docker/dockerfile:1

# ---- 1. Build the React client ----
FROM node:22-alpine AS client
WORKDIR /app/client
COPY client/package.json client/package-lock.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# ---- 2. Install server production dependencies ----
FROM node:22-alpine AS server-deps
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev

# ---- 3. Runtime image: one Node process serves API + built site ----
FROM node:22-alpine
ENV NODE_ENV=production \
    PORT=4000 \
    DB_PATH=/app/server/data/excelwork.db
WORKDIR /app/server
COPY --from=server-deps /app/server/node_modules ./node_modules
COPY server/package.json ./
COPY server/src ./src
COPY --from=client /app/client/dist /app/client/dist
RUN mkdir -p data uploads && chown -R node:node /app/server/data /app/server/uploads
USER node
EXPOSE 4000
VOLUME ["/app/server/data", "/app/server/uploads"]
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4000/api/health || exit 1
CMD ["node", "--disable-warning=ExperimentalWarning", "src/index.js"]
