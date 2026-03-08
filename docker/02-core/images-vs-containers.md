# Image vs Container

## Image (Hình ảnh)

- **Image** là bản **read-only**: filesystem + metadata (env, CMD, EXPOSE...).
- Được tạo từ Dockerfile (`docker build`) hoặc tải từ registry (`docker pull`).
- Có thể có nhiều **layer** (mỗi instruction trong Dockerfile thường tạo một layer).

**Ví dụ:** Image `nginx:alpine` chứa các layer: base Alpine → cài nginx → copy config → ...

```bash
docker images
# REPOSITORY   TAG     IMAGE ID       SIZE
# nginx        alpine  xxx            40MB
```

---

## Container (Container)

- **Container** là **instance đang chạy** (hoặc đã dừng) của một image.
- Khi `docker run`, Docker tạo một container: thêm một **writable layer** trên image rồi chạy process (CMD/ENTRYPOINT).
- Một image có thể tạo nhiều container.

**So sánh:**

| | Image | Container |
|---|--------|-----------|
| Trạng thái | Read-only, bất biến | Có layer ghi được, có thể start/stop |
| Tạo từ | Dockerfile / pull | `docker run <image>` |
| Số lượng | 1 image → nhiều container | Nhiều container từ 1 image |

**Ví dụ:**

```bash
# Tạo 3 container từ cùng 1 image
docker run -d --name web1 -p 8081:80 nginx:alpine
docker run -d --name web2 -p 8082:80 nginx:alpine
docker run -d --name web3 -p 8083:80 nginx:alpine
# Cả 3 đều dùng image nginx:alpine, nhưng là 3 container độc lập
```

---

## Vòng đời đơn giản

```
Dockerfile  --[docker build]-->  Image  --[docker run]-->  Container (running)
                                      --[docker stop]-->  Container (exited)
                                      --[docker rm]   -->  Container bị xóa
```

Image không đổi khi container chạy; mọi thay đổi trong container (file tạo, cài thêm package) nằm ở **writable layer** của container, mất khi container bị xóa (trừ khi dùng volume).
