# Dockerfile – Cú pháp cơ bản

Dockerfile là file text chứa các **instruction** (chỉ thị). Mỗi instruction tạo một **layer** trong image.

## Các instruction thường dùng

### 1. `FROM` – Base image (bắt buộc, đặt đầu file)

Chỉ định image nền. Mọi Dockerfile đều bắt đầu bằng `FROM`.

```dockerfile
# Dùng image Alpine (nhỏ, ~5MB)
FROM alpine:3.19

# Dùng image Debian (đầy đủ hơn)
FROM debian:bookworm-slim

# Dùng image có sẵn Node
FROM node:20-alpine
```

**Ví dụ:** Build image từ Alpine rồi chạy `echo`:

```dockerfile
FROM alpine:3.19
RUN echo "Hello from Docker"
```

---

### 2. `RUN` – Chạy lệnh khi build

Chạy lệnh **trong lúc build** image (cài package, tạo file...).

```dockerfile
FROM alpine:3.19
RUN apk add --no-cache curl
RUN echo "build time" > /tmp/build.txt
```

- **`--no-cache`** (apk): cài package không lưu cache index → image nhỏ hơn, build sạch hơn.

**Gộp nhiều lệnh** (giảm số layer, tránh rác):

```dockerfile
RUN apk add --no-cache curl \
    && curl -sSf https://example.com/script.sh -o /script.sh \
    && chmod +x /script.sh
```

- **curl:** `-s` = im lặng, `-S` = vẫn báo lỗi, `-f` = fail khi HTTP lỗi; `-o /script.sh` = ghi output vào file.

---

### 3. `COPY` và `ADD` – Đưa file từ máy host vào image

- **COPY**: Chỉ copy file/thư mục từ build context.

```dockerfile
FROM alpine:3.19
COPY package.json /app/
COPY src/ /app/src/
```

- **ADD**: Giống COPY nhưng có thể dùng URL và tự giải nén `.tar`. Ưu tiên dùng **COPY** trừ khi cần ADD.

```dockerfile
COPY ./app /app
# ADD https://example.com/file.tar.gz /tmp/   # ít dùng
```

**Ví dụ:** Ứng dụng Node đơn giản:

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src/ ./src/
CMD ["node", "src/index.js"]
```

- **`--omit=dev`** (npm): chỉ cài dependency production, bỏ devDependencies → image nhỏ.

---

### 4. `WORKDIR` – Thư mục làm việc

Đặt thư mục hiện tại trong container (giống `cd`). Các lệnh sau (RUN, COPY, CMD...) chạy trong thư mục này.

```dockerfile
FROM alpine:3.19
WORKDIR /app
RUN pwd    # /app
COPY . .   # copy vào /app
```

---

### 5. `ENV` – Biến môi trường

Đặt biến môi trường dùng khi build và khi chạy container.

```dockerfile
FROM node:20-alpine
ENV NODE_ENV=production
ENV PORT=3000
ENV APP_USER=node
```

---

### 6. `EXPOSE` – Khai báo port (chỉ mang tính mô tả)

Không thực sự mở port; chỉ ghi trong metadata để người dùng biết app lắng nghe port nào.

```dockerfile
EXPOSE 3000
# Muốn thật sự map port: dùng docker run -p 3000:3000
```

---

### 7. `CMD` – Lệnh mặc định khi chạy container

Chỉ **một** CMD có hiệu lực (nếu có nhiều thì dòng cuối dùng). Có 2 dạng:

**Exec form (nên dùng):** dạng mảng, không qua shell.

```dockerfile
CMD ["node", "src/index.js"]
CMD ["npm", "start"]
```

**Shell form:** chạy qua `/bin/sh -c`.

```dockerfile
CMD npm start
CMD echo "Hello"
```

**Ví dụ đầy đủ:**

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["node", "index.js"]
```

---

### 8. `ENTRYPOINT` – Điểm vào cố định

Giống CMD nhưng ít bị ghi đè khi `docker run`. Thường kết hợp: ENTRYPOINT là program, CMD là tham số mặc định.

```dockerfile
ENTRYPOINT ["curl"]
CMD ["-s", "https://example.com"]
# docker run myimg           → curl -s https://example.com
# docker run myimg -I https://google.com  → curl -I https://google.com
```

- **`-s`** (curl): silent, không in progress. **`-I`**: chỉ lấy HTTP headers.

---

### 9. Multi-stage build – Nhiều giai đoạn trong một Dockerfile

Dùng nhiều `FROM` để build trong một stage rồi chỉ copy kết quả sang stage cuối → image nhỏ, không chứa tool build.

```dockerfile
# Stage 1: build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: chỉ chạy file đã build
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY package.json ./
RUN npm ci --omit=dev
CMD ["node", "dist/index.js"]
```

- **`--from=builder`** (COPY): lấy file từ **stage khác** (stage tên `builder`) thay vì từ host.

---

## Thứ tự gợi ý trong Dockerfile

1. `FROM`
2. `ENV` / `ARG` (nếu cần)
3. `WORKDIR`
4. `COPY` dependency (package.json, requirements.txt...)
5. `RUN` cài dependency
6. `COPY` source code
7. `RUN` build (nếu có)
8. `EXPOSE`
9. `CMD` hoặc `ENTRYPOINT`

Xem ví dụ chạy được trong [../examples/](../examples/).
