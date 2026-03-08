# Lệnh COPY – Giải thích chi tiết

`COPY` là lệnh trong Dockerfile dùng để **đưa file từ build context** (thư mục khi bạn chạy `docker build`) **vào bên trong image**, tạo ra một **layer** mới.

---

## Cú pháp

```dockerfile
COPY [--chown=<user>:<group>] [--from=<stage>] <nguồn>... <đích>
```

- **Nguồn (source):** đường dẫn **tương đối** so với **build context** (thư mục bạn chỉ khi `docker build .`). Không dùng `..` ra ngoài context.
- **Đích (destination):** đường dẫn **trong image** (thường tính từ `WORKDIR` nếu dùng đường dẫn tương đối). Luôn dùng dấu `/` (Unix).

---

## 1. COPY từ build context (không dùng `--from`)

### Nguồn (source) — lấy từ đâu

- Build context = thư mục bạn truyền cho `docker build`, ví dụ:

  ```bash
  cd /path/to/myapp
  docker build -t myimg .
  ```

  Context = `/path/to/myapp` (và mọi thư mục con bên trong).

- Mọi đường dẫn trong `COPY` đều **nằm trong context**:
  - `COPY package.json ./` → file `package.json` phải có trong context (vd: `myapp/package.json`).
  - `COPY src/ ./src/` → thư mục `src/` phải nằm trong context.
  - `COPY . .` → copy **toàn bộ** context vào đích (thường là `WORKDIR`).

- **Không** được viết:
  - `COPY ../../other/project/file.txt ./` — path ra ngoài context là **không hợp lệ**.

### Đích (destination) — ghi vào đâu trong image

- Đích là đường dẫn **trong filesystem của image** (sau khi đã có các layer trước: FROM, WORKDIR, v.v.).
- Nếu đích kết thúc bằng `/` (vd: `./` hoặc `/app/`), Docker coi là **thư mục**: file được copy **vào trong** thư mục đó, giữ tên file.
- Nếu không kết thúc bằng `/`, Docker có thể coi là **tên file**: copy nội dung vào đúng tên đó (ghi đè nếu đã có).

**Ví dụ (WORKDIR /app):**

| Lệnh                      | Nguồn (trong context) | Đích (trong image)                    |
| ------------------------- | --------------------- | ------------------------------------- |
| `COPY package.json ./`    | `package.json`        | `/app/package.json`                   |
| `COPY package.json /app/` | `package.json`        | `/app/package.json`                   |
| `COPY src/ ./src/`        | Cả thư mục `src/`     | `/app/src/` (giữ cấu trúc con)        |
| `COPY . .`                | Toàn bộ context       | `/app/` (mọi file/thư mục vào `/app`) |

---

## 2. COPY với nhiều nguồn

Có thể liệt kê nhiều nguồn; đích **bắt buộc** là thư mục (kết thúc bằng `/`):

```dockerfile
COPY package.json package-lock.json ./
COPY src/ public/ ./
```

- `./` = thư mục hiện tại trong image (vd: `/app` nếu `WORKDIR /app`). Các file và thư mục được copy **vào trong** đó.

---

## 3. COPY từ stage khác (`--from`)

Trong **multi-stage build**, có thể lấy file từ **image của stage trước** thay vì từ build context:

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
RUN npm run build
# → trong image "builder", có /app/dist

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
```

- **`--from=builder`**: lấy từ stage có tên `builder` (stage đó đã có sẵn `/app/dist`).
- **Nguồn:** `/app/dist` — đường dẫn **trong image của stage builder**.
- **Đích:** `/usr/share/nginx/html` — đường dẫn **trong image của stage hiện tại** (Nginx).

Có thể dùng `--from=0` (stage đầu) hoặc `--from=<tên_image>` (image có sẵn, vd: `--from=node:20-alpine`).

---

## 4. Quy tắc và hành vi

- **Quyền file:** Mặc định file trong image giữ permission giống trong context. Có thể đổi chủ bằng `--chown=<user>:<group>` (vd: `COPY --chown=node:node . ./`).
- **.dockerignore:** File/thư mục liệt kê trong `.dockerignore` (ở **gốc context**) bị loại khỏi context → `COPY` không thấy chúng (ví dụ: `node_modules`, `.git`).
- **Tạo layer:** Mỗi lệnh `COPY` tạo **một layer** mới trong image. Layer này được Docker lưu dưới thư mục của nó (trên Linux thường trong `/var/lib/docker/overlay2/`), và khi chạy container thì đường dẫn đích nằm trong “cây thư mục” mà process trong container nhìn thấy.

---

## 5. Ví dụ tóm tắt

```dockerfile
WORKDIR /app

# Một file → đích là thư mục ./
COPY package.json ./
# Trong image: /app/package.json

# Cả thư mục
COPY src/ ./src/
# Trong image: /app/src/... (giữ cấu trúc)

# Toàn bộ context vào WORKDIR
COPY . .
# Trong image: /app/ có đủ file giống context (trừ .dockerignore)

# Từ stage khác
COPY --from=builder /app/dist ./dist
# Trong image: /app/dist/ (lấy từ image builder)
```

---

## Liên quan đến “thư mục Docker”

- File bạn COPY **không** nằm ở thư mục project trên máy mãi; chúng được **nhúng vào image** dưới dạng layer.
- Layer đó được Docker lưu trong **thư mục của Docker** (vd: `overlay2/`). Khi `docker run`, container “nhìn” các layer chồng lên nhau và thấy đúng đường dẫn đích (vd: `/app/package.json`). Chi tiết nơi Docker lưu: [Cấu trúc thư mục của Docker](./docker-directories.md).
