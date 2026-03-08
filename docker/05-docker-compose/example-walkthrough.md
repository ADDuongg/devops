# Ví dụ Docker Compose – Giải thích từng dòng

Dưới đây là một file `docker-compose.yml` mẫu (web + API + DB), giải thích **từng block** và **từng trường** để bạn áp dụng vào project thật.

---

## File đầy đủ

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
      test: ["CMD-SHELL", "pg_isready -U app -d mydb"]
      interval: 10s
      timeout: 5s
      retries: 5

  api:
    build: ./api
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://app:secret@db:5432/mydb
    ports:
      - "3000:3000"
    depends_on:
      db:
        condition: service_healthy

  web:
    image: nginx:alpine
    ports:
      - "8080:80"
    volumes:
      - ./web/static:/usr/share/nginx/html:ro
    depends_on:
      - api

volumes:
  dbdata:
```

---

## Giải thích từng phần

### 1. `services:`

- **Ý nghĩa:** Bắt đầu khai báo danh sách **service** (mỗi service = một container khi chạy).
- Mỗi key con (`db`, `api`, `web`) là **tên service**. Tên này dùng làm **hostname** trong network: `api` gọi DB qua `db:5432`, không cần IP.

---

### 2. Service `db`

```yaml
  db:
    image: postgres:16-alpine
```
- **db:** Tên service. Container khác kết nối DB qua hostname **`db`** (vd: `db:5432`).
- **image:** Dùng image có sẵn, không build. PostgreSQL 16, bản Alpine (nhỏ).

```yaml
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: mydb
```
- **environment:** Biến môi trường cho container. Image `postgres` đọc các biến này để tạo user, password và database khi lần đầu chạy.

```yaml
    volumes:
      - dbdata:/var/lib/postgresql/data
```
- **volumes:** Gắn volume vào container.
- **dbdata:** Tên volume (sẽ khai báo ở cuối file). Dữ liệu PostgreSQL ghi vào `/var/lib/postgresql/data` → thực tế lưu trong volume `dbdata`, không mất khi xóa container.

```yaml
    ports:
      - "5432:5432"
```
- **ports:** Map port máy host : port trong container. `5432:5432` = từ máy bạn có thể `psql -h localhost -p 5432` để vào DB (tiện cho dev/debug). Production có thể bỏ dòng này, chỉ cho app (api) kết nối qua network nội bộ.

```yaml
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d mydb"]
      interval: 10s
      timeout: 5s
      retries: 5
```
- **healthcheck:** Compose/ Docker dùng để biết container “đã sẵn sàng chưa”.
- **test:** Lệnh chạy trong container. `pg_isready -U app -d mydb` kiểm tra PostgreSQL đã nhận kết nối được chưa.
- **interval:** Cách 10s chạy một lần.
- **timeout:** Mỗi lần chạy tối đa 5s.
- **retries:** Thử 5 lần thất bại thì container bị đánh dấu unhealthy.
- **Tác dụng:** Service `api` dùng `depends_on: db: condition: service_healthy` → Compose chỉ start `api` khi `db` đã **healthy**, tránh app kết nối DB lúc DB chưa mở port.

---

### 3. Service `api`

```yaml
  api:
    build: ./api
```
- **api:** Tên service (hostname = `api`). Service `web` có thể gọi `http://api:3000`.
- **build:** Build image từ Dockerfile trong thư mục `./api` (relative to file compose). Khi `docker compose up`, Compose sẽ `docker build ./api` nếu chưa có image.

```yaml
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://app:secret@db:5432/mydb
```
- **DATABASE_URL:** Ứng dụng dùng biến này để kết nối DB. Chú ý **host = `db`** (tên service), không phải `localhost` — vì chạy trong container, `localhost` là chính container đó.

```yaml
    ports:
      - "3000:3000"
```
- Map port 3000 của máy → port 3000 trong container. User truy cập `http://localhost:3000` để gọi API.

```yaml
    depends_on:
      db:
        condition: service_healthy
```
- **depends_on:** Compose start `db` trước, rồi mới start `api`.
- **condition: service_healthy:** Chờ đến khi `db` qua **healthcheck** (healthy) mới start `api` — tránh app chạy lúc DB chưa sẵn sàng.

---

### 4. Service `web`

```yaml
  web:
    image: nginx:alpine
    ports:
      - "8080:80"
    volumes:
      - ./web/static:/usr/share/nginx/html:ro
    depends_on:
      - api
```
- **web:** Nginx serve file tĩnh hoặc làm reverse proxy.
- **image:** Dùng image Nginx có sẵn.
- **ports:** `8080:80` — truy cập từ máy: `http://localhost:8080`.
- **volumes:** Bind mount thư mục trên máy (vd: `./web/static` hoặc trong ví dụ [06-compose-full](../examples/06-compose-full/) dùng `./static`) vào `/usr/share/nginx/html` trong container. **:ro** = read-only, Nginx chỉ đọc.
- **depends_on: - api:** Chỉ đảm bảo `api` container đã **start** (không đợi app trong api sẵn sàng). Nếu cần, có thể thêm healthcheck cho `api` rồi dùng `condition: service_healthy`.

---

### 5. `volumes:` (cuối file)

```yaml
volumes:
  dbdata:
```
- **volumes:** Khai báo **named volume** dùng trong phần `services`.
- **dbdata:** Tên volume. Docker tạo và lưu ở thư mục của Docker (vd: `/var/lib/docker/volumes/...`). Service `db` dùng `dbdata:/var/lib/postgresql/data` nên dữ liệu DB nằm trong volume này.

---

## Tóm tắt luồng chạy

1. **docker compose up -d**
2. Compose tạo network (mặc định), volume `dbdata` (nếu chưa có).
3. Start **db** → chạy healthcheck; khi healthy →
4. Start **api** (build nếu cần) → app kết nối `db:5432`.
5. Start **web** (sau api) → Nginx serve file từ `./web/static` hoặc proxy tới `api`.

Truy cập:
- Web: `http://localhost:8080`
- API: `http://localhost:3000`
- DB (từ máy): `localhost:5432` (user `app`, password `secret`, db `mydb`).

Ví dụ chạy được tương tự: [../examples/06-compose-full/](../examples/06-compose-full/).
