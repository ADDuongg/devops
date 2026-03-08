# Docker – Lộ trình học từ cơ bản đến nâng cao

Thư mục này giúp bạn học Docker theo thứ tự: **Cú pháp → Core → Cách hoạt động**, kèm ví dụ thực tế.

## Cấu trúc

| Thư mục | Nội dung |
|--------|----------|
| [01-syntax](./01-syntax/) | Cú pháp Dockerfile, lệnh `docker`, docker-compose |
| [02-core](./02-core/) | Image vs Container, layers, volumes, networks |
| [03-how-it-works](./03-how-it-works/) | Namespaces, cgroups, daemon, runtime |
| [04-directory-structure](./04-directory-structure/) | Cấu trúc **thư mục của Docker** (nơi lưu images/containers/volumes) và giải thích **lệnh COPY** |
| [05-docker-compose](./05-docker-compose/) | **Docker Compose**: giải thích + ví dụ cụ thể (services, volumes, healthcheck, depends_on) |
| [examples](./examples/) | Ví dụ chạy được (Dockerfile, compose) |

## Thứ tự học gợi ý

1. **01-syntax** – Học cách viết Dockerfile và chạy lệnh `docker` / `docker compose`.
2. **02-core** – Hiểu image, container, cache, volume, network.
3. **03-how-it-works** – Hiểu Docker chạy thế nào trên Linux (namespaces, cgroups).
4. **04-directory-structure** – Rõ cấu trúc thư mục Docker và lệnh COPY.
5. **05-docker-compose** – Compose là gì, khi nào dùng, ví dụ từng dòng (DB + API + Web).

Mỗi bài có ví dụ; nên chạy thử trong thư mục `examples/` (vd: `06-compose-full` cho Compose đầy đủ).
