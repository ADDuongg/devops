# Cấu trúc Docker (image, container, volume)

Phần này giải thích **bên trong Docker**: build context, image (layers), container (filesystem + writable layer), volume. Đường dẫn trong image/container dùng thế nào. Nơi Docker **lưu** dữ liệu trên đĩa: [Cấu trúc thư mục của Docker](./docker-directories.md). Chi tiết lệnh **COPY**: [Lệnh COPY](./copy-command.md).

---

## 1. Build context (ngữ cảnh build)

Khi chạy:

```bash
cd docker/examples/01-hello
docker build -t hello:1.0 .
```

- **Dấu `.`** = “thư mục hiện tại” = **build context**.
- Docker daemon nhận **toàn bộ** nội dung thư mục đó (và con). Mọi `COPY` trong Dockerfile chỉ được trỏ tới file **trong context** (hoặc `COPY --from=...` từ stage khác).

**Ví dụ:**

- Context = `01-hello/` (chỉ có Dockerfile, có thể thêm file khác).
- `COPY . .` = copy **toàn bộ** `01-hello/` vào đích trong image (thường là `WORKDIR`).
- Bạn **không** thể `COPY ../../01-syntax/docker-commands.md` — path đó nằm **ngoài** context.

**Tóm tắt:** Cấu trúc local nào bạn muốn “đưa vào” image thì phải nằm trong thư mục làm context (thường là thư mục chứa Dockerfile).

---

## 2. Cấu trúc trong Image (layers)

Image **không** có “một cây thư mục độc lập” như ổ đĩa; nó là **chuỗi các layer read-only** chồng lên nhau. Mỗi instruction trong Dockerfile (FROM, RUN, COPY, …) có thể tạo layer.

**Ví dụ Dockerfile:**

```dockerfile
FROM alpine:3.19
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
CMD ["node", "index.js"]
```

Ý nghĩa từng bước:

| Bước | Layer / thay đổi | Đường dẫn “ảo” sau khi chồng hết |
|------|-------------------|-----------------------------------|
| FROM | Layer base Alpine | Có `/bin`, `/usr`, `/etc`, … |
| WORKDIR /app | Không tạo layer mới; đặt thư mục hiện tại | Các bước sau dùng `/app` |
| COPY package.json ./ | Layer mới: thêm file | `/app/package.json` |
| RUN npm install | Layer mới: thêm `node_modules/` | `/app/node_modules/` |
| COPY . . | Layer mới: thêm source | `/app/index.js`, … |
| CMD | Chỉ metadata (lệnh chạy) | Không thêm file |

**Đường dẫn “trong image”** = đường dẫn sau khi áp dụng **tất cả** layer. Ví dụ: `/app`, `/app/package.json`, `/app/node_modules/`, `/app/index.js` — đều là đường dẫn **Unix**, dấu `/`.

---

## 3. Cấu trúc trong Container (khi chạy)

Khi bạn `docker run ... hello:1.0`:

- Docker tạo **container** từ image đó.
- Container có **filesystem** = image (các layer read-only) + **một layer ghi được** (writable layer) ở trên cùng.
- Process chạy trong container “nhìn thấy” một cây thư mục thống nhất: đọc từ layer read-only, ghi vào writable layer.

**Sơ đồ đơn giản:**

```
Container filesystem (view của process)
─────────────────────────────────────
  [ Writable layer ]     ← ghi/xóa file tại đây (mất khi container xóa)
  ─────────────────
  [ Layer: COPY . . ]
  [ Layer: RUN npm install ]
  [ Layer: COPY package.json ]
  [ Layer: WORKDIR /app ]
  [ Base image (Alpine) ]
─────────────────────────────────────
```

- **WORKDIR /app** → process mặc định chạy tại `/app`.
- **COPY . .** → file từ context vào `/app` (trong image/container).
- File tạo mới khi chạy (log, upload, DB file…) nằm ở **writable layer**. Khi `docker rm` container, layer này mất — muốn giữ phải dùng **volume**.

---

## 4. Volume — ánh xạ Local ↔ Container

Volume gắn **một đường dẫn trên máy bạn** (hoặc volume có tên) với **một đường dẫn trong container**. Hai cấu trúc này “trùng” nội dung.

### 4.1. Bind mount (thư mục local cụ thể)

```bash
docker run -d -v C:\Users\Admin\data:/app/data myimg
# Linux/Mac: -v /home/user/data:/app/data
```

| Phía | Đường dẫn | Ý nghĩa |
|------|-----------|---------|
| Local | `C:\Users\Admin\data` (Windows) hoặc `/home/user/data` (Linux) | Thư mục thật trên máy |
| Container | `/app/data` | Process trong container đọc/ghi tại đây; thực chất là thư mục máy |

- Tạo file trong container tại `/app/data` → thấy ngay trên máy tại thư mục đã mount.
- Xóa container → dữ liệu trên máy **vẫn còn**.

### 4.2. Named volume (Docker quản lý)

```bash
docker run -d -v mydata:/app/data myimg
```

- `mydata`: tên volume (Docker tạo và lưu ở thư mục của Docker, không cần bạn chỉ đường dẫn).
- Trong container vẫn là `/app/data`.
- Cấu trúc **trong container** giống nhau; khác là dữ liệu nằm trong volume, không nằm trong writable layer của container.

### 4.3. Trong docker-compose

```yaml
services:
  app:
    image: myimg
    volumes:
      - ./logs:/app/logs      # bind mount: thư mục hiện tại/logs
      - dbdata:/app/db        # named volume
volumes:
  dbdata:
```

- **Local:** `./logs` = thư mục `logs` bên cạnh file `docker-compose.yml`.
- **Container:** `/app/logs`, `/app/db` — app đọc/ghi tại đó; `./logs` và `dbdata` là “đích” lưu thật.

---

## 5. Bảng so sánh đường dẫn

| Ngữ cảnh | Ví dụ đường dẫn | Ghi chú |
|----------|------------------|--------|
| **Build context** | Thư mục khi chạy `docker build .` | Chỉ file trong đây mới COPY được (xem [COPY](./copy-command.md)). |
| **Trong Dockerfile / image / container** | `/app`, `/usr/share/nginx/html` | Luôn dùng **Unix**, dấu `/`. |
| **Volume trong container** | `/app/data`, `/app/logs` | Process thấy đường dẫn này; thực tế map ra host hoặc named volume. |
| **Trên đĩa (Docker lưu)** | `/var/lib/docker/overlay2/`, `volumes/` | Chi tiết: [Cấu trúc thư mục của Docker](./docker-directories.md). |

---

## 6. Ví dụ end-to-end (React + Nginx)

**Local:**

```
docker/examples/04-react-nginx/
├── Dockerfile
├── package.json
├── src/
└── public/
```

- Build: `cd docker/examples/04-react-nginx` → `docker build -t react:1.0 .`  
- Context = `04-react-nginx/`.  
- `COPY . .` trong Dockerfile = copy toàn bộ thư mục này vào `WORKDIR` trong image (vd `/app`).  
- `RUN npm run build` tạo `dist/` **trong image** tại `/app/dist`.  
- Stage 2: `COPY --from=builder /app/dist /usr/share/nginx/html` → trong **image cuối**, file tĩnh nằm ở `/usr/share/nginx/html`.

**Trong container khi chạy:**

- Process Nginx đọc file từ `/usr/share/nginx/html` (đã có index.html, JS, CSS từ build).
- Không có volume → mọi thứ chỉ trong image + writable layer; không có đường dẫn “trùng” với thư mục máy (trừ khi bạn `-v`).

---

## Tóm tắt Docker structure

- **Build context** = thư mục bạn chỉ khi `docker build .`; mọi `COPY` đều từ đây.
- **Image** = stack layers read-only; “cấu trúc thư mục” là cây đường dẫn Unix sau khi chồng hết layer.
- **Container** = image + 1 writable layer; process thấy một cây thư mục, ghi vào writable layer (mất khi xóa container).
- **Volume** = map đường dẫn local (hoặc named volume) với đường dẫn trong container; dữ liệu sống ngoài lifecycle container.

Đường dẫn trong Dockerfile và trong container **luôn dùng dấu `/`** (Unix); không dùng `C:\` hay `\` của Windows.
