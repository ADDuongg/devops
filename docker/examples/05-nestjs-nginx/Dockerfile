# ============================================================
# Dockerfile: NestJS app — build bằng Node, chạy bằng Node;
# Nginx chạy riêng (compose) làm reverse proxy.
# ============================================================

# --- Stage 1: Build ---
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json* nest-cli.json* tsconfig*.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# --- Stage 2: Production (chỉ chạy file đã build) ---
FROM node:20-alpine

WORKDIR /app

# Chỉ copy thư mục đã build và file cần chạy
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./

# User không root (bảo mật)
RUN addgroup -g 1001 -S appgroup && adduser -S appuser -u 1001 -G appgroup && chown -R appuser:appgroup /app
USER appuser

ENV NODE_ENV=production
EXPOSE 3000

# NestJS thường chạy: node dist/main.js (hoặc dist/app.js tùy project)
CMD ["node", "dist/main.js"]
