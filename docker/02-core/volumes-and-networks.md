# Volumes và Networks

## Volumes – Lưu dữ liệu bền vững

Container **tạm thời**: khi xóa container, mọi thay đổi trong filesystem của container (file tạo, DB ghi) đều mất. **Volume** là cách lưu dữ liệu **ra ngoài** lifecycle của container.

### Các loại volume

| Loại | Mô tả | Ví dụ |
|------|--------|--------|
| **Named volume** | Docker quản lý, lưu trong thư mục của Docker | `dbdata:/var/lib/postgresql/data` |
| **Bind mount** | Gắn thư mục (hoặc file) từ host vào container | `./data:/app/data` |
| **Anonymous volume** | Volume không đặt tên, vẫn tồn tại sau khi xóa container nếu không dùng `-v` | `-v /app/cache` |

### Ví dụ lệnh

```bash
# Named volume: tạo volume "mydata", gắn vào /app/data trong container
docker run -d -v mydata:/app/data myapp:1.0

# Bind mount: thư mục hiện tại/data trên host → /app/data trong container
docker run -d -v $(pwd)/data:/app/data myapp:1.0
# Windows (PowerShell): -v ${PWD}/data:/app/data
```

### Ví dụ trong Compose

```yaml
services:
  db:
    image: postgres:16-alpine
    volumes:
      - dbdata:/var/lib/postgresql/data
  app:
    build: .
    volumes:
      - ./logs:/app/logs

volumes:
  dbdata:   # named volume
```

**Khi nào dùng gì:** Dữ liệu cần backup/trỏ tới thư mục cố định trên host → bind mount. Dữ liệu chỉ cần “sống” qua các lần recreate container → named volume thường tiện hơn.

---

## Networks – Mạng giữa các container

Mặc định các container có thể giao tiếp qua **network** do Docker tạo. Mỗi network tạo một **DNS nội bộ**: container truy cập nhau bằng **tên service** (trong Compose) hoặc **tên container** (docker run --name).

### Ví dụ: app gọi DB

**Docker run:**

```bash
docker run -d --name db postgres:16-alpine
docker run -d --name app --link db -e DATABASE_URL=postgres://user:pass@db:5432/mydb myapp:1.0
# App kết nối DB qua hostname "db", port 5432
```

**Compose (đơn giản hơn):**

```yaml
services:
  db:
    image: postgres:16-alpine
  app:
    build: .
    environment:
      DATABASE_URL: postgres://user:pass@db:5432/mydb
    depends_on:
      - db
```

Trong Compose, service `app` gọi service `db` qua hostname **`db`**, port 5432. Compose tự tạo network và gán tên.

### Network tùy chỉnh

```yaml
services:
  web:
    image: nginx:alpine
    networks:
      - front
  api:
    build: .
    networks:
      - front
      - back
  db:
    image: postgres:16-alpine
    networks:
      - back

networks:
  front: {}
  back: {}
```

- `web` và `api` cùng `front` → gọi nhau được.
- `api` và `db` cùng `back` → api kết nối db.
- `web` không ở `back` → không kết nối trực tiếp tới `db`.

---

## Tóm tắt

- **Volume:** Giữ dữ liệu khi container bị xóa; dùng named volume hoặc bind mount tùy nhu cầu.
- **Network:** Container gọi nhau bằng tên (service/container name); Compose tự tạo network và DNS.
