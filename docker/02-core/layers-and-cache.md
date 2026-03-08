# Layers và cache

## Layer là gì?

Mỗi **instruction** trong Dockerfile (trừ một số như LABEL, ENV có thể gộp) tạo ra **một layer** trong image. Image là stack các layer read-only.

**Ví dụ Dockerfile:**

```dockerfile
FROM alpine:3.19        # layer 1: base
RUN apk add curl       # layer 2: cài curl
COPY app /app          # layer 3: copy code
CMD ["/app/run"]       # layer 4: metadata (CMD)
```

Khi chạy container, Docker thêm **một layer ghi được** trên cùng; mọi thay đổi trong container ghi vào layer này.

---

## Cache build

Khi `docker build`, Docker **tái sử dụng layer** đã build trước đó nếu instruction và context không đổi. Khi gặp instruction thay đổi, từ đó trở đi **cache bị invalid** và mọi layer sau đều build lại.

**Ví dụ:**

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci                    # Layer A: cài dependency
COPY . .                      # Layer B: copy code
CMD ["node", "index.js"]
```

- Lần 1: build hết → A, B đều chạy.
- Sửa `index.js`, build lại: A **cache** (package.json không đổi), chỉ B chạy lại.
- Sửa `package.json`, build lại: A và B đều chạy lại.

**Quy tắc:** Đặt instruction **ít thay đổi** (COPY dependency, RUN cài package) **trước**, instruction **hay thay đổi** (COPY source) **sau** để tận dụng cache.

---

## Ví dụ tối ưu thứ tự

**Kém:** Mọi lần sửa code đều chạy lại `npm install`:

```dockerfile
COPY . .
RUN npm install    # Cache invalid mỗi khi file bất kỳ đổi
CMD ["node", "index.js"]
```

**Tốt:** Chỉ khi đổi dependency mới cài lại:

```dockerfile
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
CMD ["node", "index.js"]
```

---

## Xem layers của một image

```bash
docker history <image_name>
# Hoặc
docker image inspect <image_name> --format '{{.RootFS.Layers}}'
```

Giúp hiểu image gồm những layer nào và kích thước từng bước.
