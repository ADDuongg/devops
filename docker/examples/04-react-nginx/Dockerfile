# ============================================================
# Dockerfile: React app — build bằng Node, serve bằng Nginx
# ============================================================

# --- Stage 1: Build (dùng Node để build React) ---
FROM node:20-alpine AS builder

# Chỉ định thư mục làm việc trong container (mọi lệnh sau chạy tại đây)
WORKDIR /app

# Copy riêng file dependency trước → tận dụng cache: chỉ khi đổi package.json mới chạy lại npm ci
COPY package.json package-lock.json* ./

# Cài dependency (kể cả devDependencies vì cần để build). --no-audit --no-fund: bớt log, nhanh hơn
RUN npm ci --no-audit --no-fund

# Copy toàn bộ source (src, public, cấu hình Vite/CRA...)
COPY . .

# Biến build: React thường dùng NODE_ENV=production để tối ưu bundle
ENV NODE_ENV=production

# Chạy lệnh build (Vite: npm run build, CRA: npm run build). Output mặc định thường là dist/ hoặc build/
RUN npm run build

# --- Stage 2: Serve (chỉ dùng Nginx, không giữ Node) ---
FROM nginx:alpine

# Xóa trang mặc định của Nginx để thay bằng app React
RUN rm -rf /usr/share/nginx/html/*

# Copy kết quả build từ stage "builder" vào thư mục Nginx serve
# Vite/CRA mặc định ra dist hoặc build; đổi nếu project bạn khác
COPY --from=builder /app/dist /usr/share/nginx/html

# (Tùy chọn) Copy file cấu hình Nginx nếu cần SPA fallback, header, gzip...
# COPY nginx.conf /etc/nginx/conf.d/default.conf

# Khai báo port container lắng nghe (chỉ metadata; map thật bằng docker run -p)
EXPOSE 80

# Nginx chạy foreground để container không thoát
CMD ["nginx", "-g", "daemon off;"]
