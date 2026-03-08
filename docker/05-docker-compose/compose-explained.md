# Docker Compose – Giải thích

## Compose là gì?

- **Docker Compose** là công cụ định nghĩa và chạy **nhiều container** từ **một file** (thường `docker-compose.yml`).
- Mỗi “ứng dụng” (web, API, database, queue…) được mô tả thành **một service**. Compose tạo network chung, volume, biến môi trường, và khởi động đúng thứ tự (vd: DB trước, app sau).

---

## Khi nào dùng Compose thay vì `docker run`?

| Tình huống | Dùng gì |
|------------|--------|
| Một container đơn (vd: chạy nginx) | `docker run` hoặc Compose đều được. |
| Nhiều container cần chạy cùng lúc, gọi nhau (app + DB + cache) | **Compose** — một file, một lệnh `up`. |
| Muốn lưu cấu hình (port, volume, env) để share hoặc deploy lại | **Compose** — file YAML là “cấu hình as code”. |
| CI/CD hoặc máy khác cần chạy giống hệt | **Compose** — chỉ cần có file và `docker compose up`. |

**Ví dụ tương đương:**

- Bằng `docker run` (phải nhớ hết port, volume, network):
  ```bash
  docker network create mynet
  docker run -d --name db --network mynet -e POSTGRES_PASSWORD=secret -v dbdata:/var/lib/postgresql/data postgres:16
  docker run -d --name app --network mynet -p 3000:3000 -e DATABASE_URL=postgres://... myapp:1.0
  ```
- Bằng Compose: định nghĩa trong `docker-compose.yml` rồi chạy `docker compose up -d`. Compose tự tạo network, volume, và inject env.

---

## Khái niệm chính

### 1. Service

- **Service** = một “thành phần” chạy trong container (một image hoặc một build).
- Trong file YAML mỗi service có **tên** (vd: `web`, `api`, `db`). Tên này dùng làm **hostname** trong network: container khác gọi `http://api:3000`, `db:5432`.

### 2. Project

- **Project** = tập hợp các service trong một file compose, cùng tên (mặc định là tên thư mục chứa file).
- Container và network do Compose tạo sẽ có prefix tên project (vd: `myapp-db-1`, `myapp_default`).

### 3. Network

- Compose tạo **một network mặc định** cho project; mọi service trong file cùng network → gọi nhau bằng **tên service** (vd: `api`, `db`).
- Có thể khai báo thêm network riêng và gắn service vào (vd: `front` cho web/nginx, `back` cho api/db).

### 4. Volume

- **Named volume** (vd: `dbdata:/var/lib/postgresql/data`): Docker tạo volume, dữ liệu sống qua các lần `down`/`up` (trừ khi `down -v`).
- **Bind mount** (vd: `./data:/app/data`): gắn thư mục trên máy vào container; đổi code/config trên máy có thể áp dụng ngay (dev).

### 5. Biến môi trường

- **environment:** khai báo trực tiếp trong YAML (vd: `NODE_ENV=production`).
- **env_file:** nạp từ file (vd: `.env`) — tiện cho secret hoặc cấu hình theo môi trường.

### 6. Thứ tự khởi động: `depends_on`

- **depends_on:** service A phụ thuộc B → Compose start B trước, rồi mới start A.
- **Lưu ý:** Chỉ đảm bảo **container B đã start**, không đảm bảo **ứng dụng trong B đã sẵn sàng** (vd: PostgreSQL đã mở port). Để chờ DB sẵn sàng nên dùng **healthcheck** + `depends_on: db: condition: service_healthy`.

---

## Cấu trúc file `docker-compose.yml` (tổng quan)

```yaml
services:          # Bắt buộc: danh sách service
  tên-service-1:
    image: ...     # hoặc build: ...
    ports: ...
    environment: ...
    volumes: ...
    depends_on: ...
  tên-service-2:
    ...

volumes:           # Tùy chọn: khai báo named volume
  tên-volume: ...

networks:          # Tùy chọn: khai báo network
  tên-network: ...
```

- Các trường như `ports`, `environment`, `volumes` thường là **list** trong YAML (mỗi dòng bắt đầu bằng `-`).
- Chi tiết từng trường và ví dụ đầy đủ: [Ví dụ cụ thể – Giải thích từng dòng](./example-walkthrough.md).
