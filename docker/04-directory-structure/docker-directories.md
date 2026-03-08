# Cấu trúc thư mục của Docker (nơi Docker lưu dữ liệu)

Docker daemon lưu images, containers, volumes, cache… ở **một thư mục gốc** trên máy. Phần này mô tả cấu trúc đó (trên **Linux**; Windows/Mac dùng máy ảo nên đường dẫn nằm **trong** máy ảo).

---

## Thư mục gốc của Docker (Linux)

Mặc định Docker dùng:

```
/var/lib/docker/
```

Mọi thứ Docker tạo ra (image, container, volume, network metadata) đều nằm dưới đây. User thường **không** cần chỉnh trực tiếp; chỉ cần hiểu để biết “file đi đâu”.

---

## Cây thư mục chính dưới `/var/lib/docker/`

| Thư mục | Ý nghĩa |
|---------|----------|
| **buildkit/** | Cache và dữ liệu build (BuildKit). |
| **containers/** | Metadata và writable layer của **container** (theo từng container ID). |
| **image/** | Metadata của **image** (driver, layer chain). Không chứa nội dung file thô; nội dung nằm trong `overlay2/`. |
| **overlay2/** | **Layers** thực sự của image (filesystem). Mỗi layer có một thư mục con; image = nhiều layer chồng lên nhau. |
| **volumes/** | Dữ liệu **named volume**. Mỗi volume có một thư mục con (tên hoặc ID). |
| **network/** | Metadata **network** (bridge, overlay…). |

---

## Giải thích từng phần

### 1. `overlay2/` — Nơi chứa layer của image

- Mỗi **layer** (từ FROM, RUN, COPY…) được lưu dưới `overlay2/<layer-id>/`.
- Mỗi thư mục layer có `diff/` (nội dung thay đổi của layer đó), `link`, metadata.
- **Image** = danh sách layer ID; khi chạy container, Docker “chồng” các layer này lên nhau (union filesystem) rồi thêm một layer ghi được cho container.

Bạn không cần sửa gì trong đây; chỉ cần biết: **COPY** và **RUN** trong Dockerfile tạo ra các layer nằm trong `overlay2/`.

### 2. `containers/` — Metadata và writable layer của container

- Mỗi container có thư mục: `containers/<container-id>/`.
- Bên trong có:
  - Metadata (config, log…).
  - **Writable layer** của container: mọi file process **tạo hoặc sửa** trong container (không dùng volume) được lưu ở đây. Khi `docker rm` container, thư mục này bị xóa.

### 3. `volumes/` — Named volume

- Khi tạo **named volume** (vd: `docker volume create mydata` hoặc trong compose `volumes: dbdata:`), Docker tạo thư mục dưới `volumes/`.
- Ví dụ: `volumes/mydata/_data/` chứa file bạn ghi trong container tại đường dẫn đã mount (vd: `/app/data`).
- **Bind mount** (vd: `-v /home/user/data:/app/data`) **không** nằm trong `volumes/`; Docker chỉ trỏ tới thư mục bạn chỉ định trên máy.

### 4. `image/` — Metadata image

- Lưu thông tin image (driver overlay2, danh sách layer, config). Nội dung file thật nằm ở `overlay2/`.

---

## Luồng với lệnh COPY

- Bạn chạy `docker build .` → Docker nhận **build context** (thư mục bạn chỉ định, thường là `.`).
- Trong Dockerfile, `COPY package.json ./` → Docker lấy file `package.json` từ context, tạo **một layer mới** và ghi nội dung vào layer đó. Layer này được lưu dưới `overlay2/<id>/diff/` (và đường dẫn trong “cây ảo” của image là `/app/package.json` nếu WORKDIR là `/app`).
- Kết quả: file từ máy bạn (trong context) thành **một phần của image** và nằm trong thư mục Docker tại `overlay2/`.

Chi tiết cú pháp và cách dùng COPY: [Lệnh COPY](./copy-command.md).

---

## Windows / Mac (Docker Desktop)

- Docker chạy trong **máy ảo** (WSL2 trên Windows, hoặc VM nhẹ trên Mac).
- Thư mục gốc của Docker (tương đương `/var/lib/docker`) nằm **trong** máy ảo đó, không phải `C:\` hay thư mục Mac trực tiếp.
- Trên Windows với WSL2, bạn có thể vào WSL và xem (chỉ đọc):  
  `wsl -d docker-desktop` (hoặc distro Docker dùng) rồi `ls /var/lib/docker` — tùy phiên bản Docker Desktop.

---

## Tóm tắt

| Docker lưu gì | Nằm ở đâu (Linux) |
|---------------|--------------------|
| Layer của image (nội dung từ COPY, RUN) | ` /var/lib/docker/overlay2/` |
| Metadata image | `/var/lib/docker/image/` |
| Writable layer của container | `/var/lib/docker/containers/<id>/` |
| Named volume | `/var/lib/docker/volumes/` |
| Build cache | `/var/lib/docker/buildkit/` (và có thể cache cũ trong `overlay2`) |

Tiếp theo: [Lệnh COPY – giải thích chi tiết](./copy-command.md).
