# NestJS + Nginx — Giải thích từng lệnh Dockerfile

## Ý tưởng

- **NestJS** là server Node (API), không phải file tĩnh → chạy bằng **Node**, không copy vào Nginx.
- **Nginx** đứng phía trước làm **reverse proxy**: nhận request từ client, chuyển tiếp tới container NestJS (vd: `http://nestjs:3000`). Có thể kết hợp serve file tĩnh (frontend) nếu cần.

Dockerfile dưới đây chỉ build và chạy **NestJS**. Nginx chạy container riêng (xem `docker-compose.yml`), dùng file `nginx.conf` để proxy.

---

## Giải thích từng instruction (Dockerfile NestJS)

| Instruction | Ý nghĩa |
|-------------|---------|
| `FROM node:20-alpine AS builder` | Stage build: dùng Node 20 Alpine. `AS builder` đặt tên stage. |
| `WORKDIR /app` | Thư mục làm việc trong container là `/app`. |
| `COPY package.json package-lock.json* nest-cli.json* tsconfig*.json ./` | Copy trước các file cấu hình và dependency để tận dụng cache: chỉ khi đổi chúng mới chạy lại `npm ci`. |
| `RUN npm ci --no-audit --no-fund` | Cài dependency đúng lock file. `--no-audit --no-fund` giảm log. |
| `COPY . .` | Copy toàn bộ source (src, app.module.ts...) vào `/app`. |
| `RUN npm run build` | Build NestJS (ra thư mục `dist/` mặc định). |
| `FROM node:20-alpine` | Stage production: image mới, bỏ source và tool build. |
| `COPY --from=builder /app/dist ./dist` | Lấy thư mục đã build từ stage `builder` → copy vào `/app/dist`. |
| `COPY --from=builder /app/node_modules ./node_modules` | Copy `node_modules` từ stage build (đã có đủ dependency). |
| `COPY --from=builder /app/package.json ./` | Copy package.json để có metadata. |
| `RUN addgroup -g 1001 -S appgroup && adduser -S appuser -u 1001 -G appgroup && chown -R appuser:appgroup /app` | Tạo group và user không phải root; `chown` giao quyền `/app` cho user đó. `-S` = system user. |
| `USER appuser` | Mọi lệnh sau (và process khi chạy container) chạy với `appuser`, không phải root. |
| `ENV NODE_ENV=production` | Chế độ production cho Node. |
| `EXPOSE 3000` | Khai báo app lắng nghe port 3000. |
| `CMD ["node", "dist/main.js"]` | Chạy file entry (NestJS mặc định là `dist/main.js`; có thể là `dist/app.js` tùy project). |

---

## Nginx làm reverse proxy — Giải thích từng dòng (nginx.conf)

| Dòng | Ý nghĩa |
|------|---------|
| `listen 80;` | Nginx lắng nghe port 80. |
| `location /api/` | Mọi request bắt đầu bằng `/api/` sẽ vào block này. |
| `proxy_pass http://nestjs:3000/;` | Chuyển request tới service tên `nestjs` (trong compose), port 3000. Dấu `/` cuối quan trọng: path được chuyển đúng (vd: `/api/users` → `http://nestjs:3000/users`). |
| `proxy_http_version 1.1;` | Dùng HTTP/1.1 khi nói chuyện với backend. |
| `proxy_set_header Host $host;` | Giữ header Host khi proxy (một số app cần). |
| `proxy_set_header X-Real-IP $remote_addr;` | Truyền IP client thật vào backend. |
| `proxy_set_header X-Forwarded-Proto $scheme;` | Truyền scheme (http/https) cho app biết đang chạy sau proxy. |

---

## Chạy với Docker Compose (NestJS + Nginx)

Trong thư mục có Dockerfile và `nginx.conf`, tạo `docker-compose.yml`:

```yaml
services:
  nestjs:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - nestjs
```

- **nestjs:** Build từ Dockerfile, chạy `node dist/main.js`, lắng nghe 3000.
- **nginx:** Dùng `nginx.conf` để proxy (vd: `/api/` → `http://nestjs:3000/`). Client gọi `http://localhost/api/...` sẽ tới NestJS.

---

## Tóm tắt

| | React | NestJS |
|---|--------|--------|
| Build | Node (npm run build) | Node (npm run build) |
| Output | File tĩnh (dist/build) | Thư mục `dist/` (JavaScript) |
| Serve | **Nginx** serve trực tiếp file tĩnh | **Node** chạy `node dist/main.js` |
| Nginx | Trong cùng image (multi-stage) | Container riêng, **reverse proxy** tới NestJS |
