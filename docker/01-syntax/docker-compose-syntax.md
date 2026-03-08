# Docker Compose – Cú pháp

Docker Compose mô tả nhiều **services** (container) trong file YAML, thường đặt tên `docker-compose.yml`.

**Cú pháp có dấu `-` trong YAML:** Trong file compose, các mục trong danh sách (ports, volumes, environment...) thường viết bằng dấu **`-`** (dash) – đó là cú pháp **list** trong YAML. Ví dụ `- "8080:80"` là một phần tử trong list `ports`.

---

## File cơ bản

```yaml
services:
  web:
    image: nginx:alpine
    ports:
      - "8080:80"
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
```

- `services`: danh sách các service.
- Mỗi service có thể dùng `image:` (có sẵn) hoặc `build:` (build từ Dockerfile).

---

## Các trường thường dùng

### `image` và `build`

```yaml
services:
  # Dùng image có sẵn
  nginx:
    image: nginx:alpine

  # Build từ Dockerfile trong thư mục hiện tại
  app:
    build: .

  # Build từ thư mục và file Dockerfile khác
  api:
    build:
      context: ./backend
      dockerfile: Dockerfile.prod
```

### `ports` – map port host:container

```yaml
ports:
  - "8080:80"      # host:container
  - "127.0.0.1:3000:3000"  # chỉ bind localhost
```

### `environment` và `env_file`

```yaml
environment:
  - NODE_ENV=production
  - PORT=3000
env_file:
  - .env
```

### `volumes` – gắn volume

```yaml
volumes:
  - ./data:/app/data           # bind mount: thư mục host
  - dbdata:/var/lib/postgresql  # named volume
  - ./static:/usr/share/nginx/html:ro   # :ro = read-only, container chỉ đọc
volumes:
  dbdata:   # khai báo named volume
```

### `depends_on` – thứ tự khởi động

```yaml
services:
  db:
    image: postgres:16-alpine
  app:
    build: .
    depends_on:
      - db
```

Compose sẽ start `db` trước, sau đó `app`. **Lưu ý:** không đảm bảo DB đã sẵn sàng nhận kết nối, chỉ đảm bảo container đã start.

### `networks` – mạng riêng

```yaml
services:
  web:
    image: nginx:alpine
    networks:
      - front
  app:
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

---

## Ví dụ đầy đủ: web + API + DB

```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: mydb
    volumes:
      - dbdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      timeout: 5s
      retries: 5

  api:
    build: ./api
    environment:
      DATABASE_URL: postgres://app:secret@db:5432/mydb
    depends_on:
      db:
        condition: service_healthy
    ports:
      - "3000:3000"

  web:
    image: nginx:alpine
    volumes:
      - ./static:/usr/share/nginx/html:ro
    ports:
      - "8080:80"
    depends_on:
      - api

volumes:
  dbdata: {}
```

---

## Override với `docker-compose.override.yml`

Compose tự đọc thêm `docker-compose.override.yml` (nếu có) để ghi đè/ bổ sung. Ví dụ dùng cho dev:

```yaml
# docker-compose.override.yml (dev)
services:
  api:
    build: ./api
    volumes:
      - ./api/src:/app/src   # live reload
    environment:
      NODE_ENV: development
```

Chạy: `docker compose up` sẽ merge file gốc + override.

---

## Lệnh tương ứng

```bash
docker compose up -d      # -d = detach: chạy nền
docker compose ps        # Trạng thái
docker compose logs -f   # -f = follow: theo dõi log liên tục
docker compose down      # Dừng và xóa container
docker compose down -v   # -v = volumes: xóa cả volumes
```

Xem ví dụ trong [../examples/](../examples/).
