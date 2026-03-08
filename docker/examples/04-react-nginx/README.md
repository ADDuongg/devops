# React + Nginx — Giải thích từng lệnh Dockerfile

## Ý tưởng

- **Stage 1 (builder):** Dùng Node để cài dependency và chạy `npm run build` → ra thư mục static (vd: `dist/`).
- **Stage 2:** Chỉ dùng image Nginx, copy thư mục static vào → Nginx serve file tĩnh. Image cuối không chứa Node → nhỏ và an toàn hơn.

---

## Giải thích từng instruction

| Instruction | Ý nghĩa |
|-------------|---------|
| `FROM node:20-alpine AS builder` | Base image Node 20 (Alpine = nhỏ). `AS builder` đặt tên stage để stage sau dùng `COPY --from=builder`. |
| `WORKDIR /app` | Đặt thư mục hiện tại trong container là `/app`. Các lệnh `COPY`, `RUN` sau đều trong `/app`. |
| `COPY package.json package-lock.json* ./` | Copy file dependency vào `/app`. `package-lock.json*` có `*` để không lỗi khi project chưa có lock file. |
| `RUN npm ci --no-audit --no-fund` | `npm ci` cài đúng version theo lock file (ổn định hơn `npm install`). `--no-audit --no-fund` tắt báo audit/fund cho build nhanh. |
| `COPY . .` | Copy toàn bộ source (src, public, index.html, vite.config...) từ host vào `/app`. |
| `ENV NODE_ENV=production` | Đặt biến môi trường; React/Vite dùng để tối ưu production (minify, tree-shake...). |
| `RUN npm run build` | Chạy script build (Vite/CRA). Output thường là `dist/` hoặc `build/`. |
| `FROM nginx:alpine` | Bắt đầu stage mới; image cuối chỉ chứa Nginx, bỏ hết Node. |
| `RUN rm -rf /usr/share/nginx/html/*` | Xóa nội dung mặc định của Nginx để thay bằng file React. |
| `COPY --from=builder /app/dist /usr/share/nginx/html` | Lấy thư mục đã build từ stage `builder`, copy vào thư mục Nginx serve. `--from=builder` = lấy từ stage tên `builder`. |
| `EXPOSE 80` | Khai báo container lắng nghe port 80 (chỉ metadata; map thật bằng `-p 8080:80`). |
| `CMD ["nginx", "-g", "daemon off;"]` | Chạy Nginx ở chế độ foreground (`daemon off;`) để container không thoát. |

---

## Chạy thử

Cần project React (có `package.json` và script `build`). Ví dụ với Vite:

```bash
# Trong thư mục có package.json (React/Vite)
docker build -t react-nginx:1.0 .
docker run -d -p 8080:80 --name react react-nginx:1.0
# Mở http://localhost:8080
```

Nếu output build không phải `dist/` (vd: `build/`), sửa dòng COPY:

```dockerfile
COPY --from=builder /app/build /usr/share/nginx/html
```
