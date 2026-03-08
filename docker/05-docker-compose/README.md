# 05 – Docker Compose (giải thích và ví dụ)

Docker Compose dùng **một file YAML** để định nghĩa và chạy **nhiều container** cùng lúc (web, API, database, cache…). Thay vì gõ nhiều lệnh `docker run`, bạn chỉ cần `docker compose up`.

## Nội dung

| File | Nội dung |
|------|----------|
| [Docker Compose là gì – Khi nào dùng](./compose-explained.md) | Compose là gì, so sánh với `docker run`, khái niệm: services, networks, volumes, env. |
| [Ví dụ cụ thể – Giải thích từng dòng](./example-walkthrough.md) | Một file `docker-compose.yml` đầy đủ (web + API + DB), giải thích từng block và từng trường. |

## Lệnh thường dùng

```bash
docker compose up -d        # Chạy tất cả services (nền)
docker compose down         # Dừng và xóa containers
docker compose ps           # Xem trạng thái
docker compose logs -f      # Xem log (follow)
docker compose exec <service> sh   # Vào shell của một service
```

Ví dụ chạy được: thư mục [../examples/03-compose/](../examples/03-compose/), [../examples/05-nestjs-nginx/](../examples/05-nestjs-nginx/), [../examples/06-compose-full/](../examples/06-compose-full/).
