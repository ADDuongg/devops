# Namespaces và cgroups

Docker (trên Linux) dựa trên hai cơ chế kernel: **namespaces** (cô lập) và **cgroups** (giới hạn tài nguyên). Container thực chất là process trên host, nhưng bị “nhốt” và giới hạn bởi hai cơ chế này.

---

## Namespaces – Cô lập

**Namespace** khiến process “nhìn thấy” một phần thế giới riêng: riêng PID, network, mount, hostname, user... Container nghĩ nó chạy một mình, thực tế vẫn là process trên host.

Các namespace chính:

| Namespace | Tác dụng | Ví dụ trong container |
|-----------|----------|-------------------------|
| **PID** | Cây process riêng | `ps` chỉ thấy process trong container, PID có thể bắt đầu từ 1 |
| **Network** | Stack mạng riêng (interface, routing, port) | Có `lo`, `eth0` riêng, port 80 chỉ “trong” container |
| **Mount** | Cây filesystem riêng | `/` là root của container, không thấy toàn bộ host |
| **UTS** | Hostname riêng | `hostname` trả về tên container |
| **IPC** | Bộ nhớ dùng chung (shared memory) riêng | Tránh container khác đụng vào |
| **User** | Map UID/GID | Process chạy với user trong container, không nhất thiết root trên host |

**Ví dụ kiểm tra PID namespace:**

Trên host:

```bash
# Chạy container chạy sleep
docker run -d --name demo alpine:3.19 sleep 3600

# Trong container, PID 1 là sleep
docker exec demo ps
# PID   USER     TIME  COMMAND
# 1     root     0:00  sleep 3600

# Trên host, process đó có PID khác (ví dụ 12345)
ps aux | grep sleep
```

Container “nghĩ” PID 1 là sleep; host thấy cùng process với PID khác. Đó là PID namespace.

---

## cgroups – Giới hạn tài nguyên

**cgroups** (control groups) giới hạn và đếm tài nguyên (CPU, RAM, I/O) cho nhóm process. Docker dùng cgroups để đặt limit cho container.

**Ví dụ giới hạn khi chạy:**

```bash
# Giới hạn 512MB RAM, 0.5 CPU
docker run -d --memory=512m --cpus=0.5 --name limited myapp:1.0
```

Trong Compose:

```yaml
services:
  app:
    image: myapp:1.0
    deploy:
      resources:
        limits:
          memory: 512M
          cpus: '0.5'
```

**Kiểm tra (trên Linux):**

```bash
docker inspect <container_id> --format '{{.HostConfig.Memory}}'
# 536870912 (bytes)
```

Cgroup tương ứng nằm dưới `/sys/fs/cgroup/` (v2) hoặc `/sys/fs/cgroup/memory/docker/...` (v1).

---

## Tóm tắt

- **Namespaces:** Cô lập process (PID, network, filesystem, hostname...) → container có “thế giới” riêng.
- **cgroups:** Giới hạn CPU, RAM, I/O → container không chiếm hết tài nguyên host.

Container = process(es) trên host + namespaces + cgroups + root filesystem (image layers + writable layer).
