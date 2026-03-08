# Daemon và runtime

## Kiến trúc tổng quan

```
  docker run / docker build (client)
           |
           v
  Docker Daemon (dockerd)  <-- chạy nền trên host
           |
           +-- Quản lý images, containers, volumes, networks
           +-- Gọi runtime (containerd → runc) để tạo container
           |
           v
  containerd  -->  runc  -->  container (process + namespaces + cgroups)
```

- **Client** (`docker` CLI): gửi lệnh tới daemon (qua socket hoặc TCP).
- **Dockerd**: build image, quản lý container/volume/network, gọi runtime.
- **containerd**: runtime quản lý vòng đời container (start/stop/exec...).
- **runc**: thư viện thực thi OCI, tạo process với namespaces + cgroups.

---

## Daemon (dockerd)

- Chạy nền trên host (service).
- Lắng nghe socket (Unix hoặc TCP) để nhận lệnh từ client.
- Trên Windows: Docker Desktop chạy Linux VM (WSL2/Hyper-V), daemon chạy **trong** VM đó, không chạy trực tiếp trên Windows kernel.

**Một số việc daemon làm:**

- Parse Dockerfile, build image (layer, cache).
- Tạo container: chuẩn bị filesystem (image layers + writable layer), cấu hình network, gọi containerd/runc.
- Quản lý volume, network (driver bridge, overlay...).

---

## Runtime – runc và OCI

- **OCI (Open Container Initiative)** định nghĩa chuẩn “container”: image format (OCI image) + runtime spec (chạy container thế nào).
- **runc** là implementation phổ biến: đọc config (namespaces, cgroups, mounts...), tạo process trong môi trường đã cô lập.

Luồng khi `docker run`:

1. Client gửi “run image X” tới daemon.
2. Daemon chuẩn bị filesystem (image + writable layer), config network, cgroups.
3. Daemon gọi containerd → runc.
4. runc tạo process (CMD/ENTRYPOINT) với namespaces và cgroups đã cấu hình.
5. Container “sống” như process trên host, bị cô lập bởi namespaces và giới hạn bởi cgroups.

---

## Ví dụ: điều gì xảy ra khi `docker run -d -p 8080:80 nginx:alpine`

1. **Client** gửi request tới daemon.
2. **Daemon** kiểm tra đã có image `nginx:alpine` chưa; nếu chưa thì pull.
3. Tạo **container** (filesystem từ image + writable layer, network namespace, port map 8080→80).
4. Cấu hình **cgroups** (nếu có limit).
5. **runc** start process (nginx) trong môi trường đó.
6. **Port mapping** do daemon/proxy (ví dụ iptables) chuyển traffic host:8080 → container:80.

Kết quả: một process nginx chạy trên host, trong namespace riêng, filesystem và network riêng, có thể bị giới hạn CPU/RAM qua cgroups.
