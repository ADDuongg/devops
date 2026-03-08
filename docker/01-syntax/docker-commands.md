# Lệnh docker thường dùng

Cú pháp chung: `docker <lệnh> [tùy chọn]`.

- **Một dấu `-`** (ví dụ `-d`, `-p`): tùy chọn **ngắn** (short option).
- **Hai dấu `--`** (ví dụ `--name`, `--rm`): tùy chọn **dài** (long option), thường dễ nhớ hơn.

---

## Giải thích các tùy chọn có dấu `-` / `--`

| Tùy chọn | Viết đầy đủ | Ý nghĩa |
|----------|-------------|---------|
| `-t` | `--tag` | Gắn tên (và tag) cho image khi build: `docker build -t myapp:1.0 .` |
| `-f` | `--file` | Chỉ định file Dockerfile khác (ví dụ `-f Dockerfile.prod`). Với `docker logs`: **follow** (theo dõi log liên tục). |
| `-d` | `--detach` | Chạy container **nền** (detached), không chiếm terminal. |
| `-p` | `--publish` | Map port **host:container** (ví dụ `-p 8080:80` = port 8080 trên máy bạn → 80 trong container). |
| `--name` | — | Đặt tên cho container (dễ gọi `docker logs web` thay vì ID). |
| `-i` | `--interactive` | Giữ stdin mở (nhập lệnh tương tác). Thường dùng cùng `-t`. |
| `-t` (trong run/exec) | `--tty` | Cấp pseudo-TTY (terminal giả), để shell hiển thị đúng. Dùng với `-i` → `-it` khi vào shell. |
| `-v` | `--volume` | Gắn volume: `-v tên_hoặc_đường_dẫn_host:đường_dẫn_trong_container`. |
| `-e` | `--env` | Truyền biến môi trường: `-e KEY=value`. Có thể lặp: `-e A=1 -e B=2`. |
| `--rm` | — | **Remove**: tự xóa container khi thoát (dùng cho lệnh chạy một lần). |
| `-a` | `--all` | **All**: với `docker ps -a` = liệt kê cả container đã dừng. |
| `-v` (với compose down) | `--volumes` | Xóa cả **volumes** khi `docker compose down -v`. |

**Lưu ý:** Cùng ký tự `-f` có nghĩa khác tùy lệnh: `docker build -f` = file Dockerfile, `docker logs -f` = follow.

---

## Image

| Lệnh | Ý nghĩa | Ví dụ |
|------|---------|--------|
| `docker build` | Build image từ Dockerfile | `docker build -t myapp:1.0 .` |
| `docker images` | Liệt kê image trên máy | `docker images` |
| `docker pull` | Tải image từ registry | `docker pull nginx:alpine` |
| `docker rmi` | Xóa image | `docker rmi myapp:1.0` |
| `docker tag` | Gắn thêm tên/tag | `docker tag myapp:1.0 myapp:latest` |

**Ví dụ build và tag:**

```bash
# Build từ thư mục hiện tại, tag là myapp:1.0
docker build -t myapp:1.0 .

# Build với file Dockerfile khác
docker build -f Dockerfile.prod -t myapp:prod .
```

---

## Container

| Lệnh | Ý nghĩa | Ví dụ |
|------|---------|--------|
| `docker run` | Tạo và chạy container | `docker run -d -p 8080:80 nginx:alpine` |
| `docker ps` | Liệt kê container đang chạy | `docker ps` |
| `docker ps -a` | Liệt kê tất cả (kể cả đã dừng) | `docker ps -a` |
| `docker stop` | Dừng container | `docker stop <container_id>` |
| `docker start` | Chạy lại container đã dừng | `docker start <container_id>` |
| `docker rm` | Xóa container | `docker rm <container_id>` |
| `docker logs` | Xem log | `docker logs -f <container_id>` |
| `docker exec` | Chạy lệnh trong container đang chạy | `docker exec -it <id> sh` |

**Ví dụ `docker run` hay dùng:**

```bash
# Chạy nền (-d), map port host:container (-p), đặt tên (--name)
docker run -d -p 8080:80 --name web nginx:alpine

# Chạy interactive + TTY (shell trong container)
docker run -it alpine:3.19 sh

# Gắn volume: thư mục host vào container
docker run -d -v /data:/app/data myapp:1.0

# Truyền biến môi trường
docker run -d -e NODE_ENV=production -e PORT=3000 myapp:1.0

# Xóa container khi thoát (--rm)
docker run --rm alpine:3.19 echo "one-shot"
```

---

## Docker Compose (dùng file YAML)

| Lệnh | Ý nghĩa | Ví dụ |
|------|---------|--------|
| `docker compose up` | Tạo và chạy services | `docker compose up -d` |
| `docker compose down` | Dừng và xóa containers (có thể xóa volumes) | `docker compose down` |
| `docker compose ps` | Liệt kê services | `docker compose ps` |
| `docker compose logs` | Xem log | `docker compose logs -f web` |
| `docker compose exec` | Chạy lệnh trong service | `docker compose exec web sh` |
| `docker compose build` | Build image của services | `docker compose build` |

**Ví dụ workflow:**

```bash
# Chạy nền
docker compose up -d

# Xem log
docker compose logs -f

# Dừng và xóa container (giữ volume)
docker compose down

# Dừng và xóa cả volume
docker compose down -v
```

---

## Dọn dẹp

```bash
# Xóa container đã dừng
docker container prune

# Xóa image không dùng
docker image prune

# Xóa volume không dùng
docker volume prune

# Dọn toàn bộ (containers, networks, images không dùng)
# -a = --all: xóa cả image không bị container nào dùng
docker system prune -a
```

---

## Ví dụ end-to-end

```bash
# 1. Build image
docker build -t hello:1.0 .

# 2. Chạy container
docker run -d --name hello -p 3000:3000 hello:1.0

# 3. Kiểm tra
docker ps
curl http://localhost:3000

# 4. Xem log
docker logs hello

# 5. Dừng và xóa
docker stop hello
docker rm hello
```
