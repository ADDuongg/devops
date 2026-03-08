# Ví dụ 06 – Compose đầy đủ (DB + API + Web)

Ba service: **PostgreSQL**, **API Node**, **Nginx** (file tĩnh). Giải thích từng phần trong [../../05-docker-compose/example-walkthrough.md](../../05-docker-compose/example-walkthrough.md).

## Cấu trúc

```
06-compose-full/
├── docker-compose.yml   # Định nghĩa db, api, web
├── static/              # File tĩnh Nginx serve (bind mount)
│   └── index.html
└── api/                 # Service api (build từ Dockerfile)
    ├── Dockerfile
    ├── package.json
    └── index.js
```

## Chạy

```bash
cd 06-compose-full
docker compose up -d
```

- **Web (Nginx):** http://localhost:8080  
- **API:** http://localhost:3000  
- **DB:** `localhost:5432` (user `app`, password `secret`, db `mydb`)

## Dừng

```bash
docker compose down      # Giữ volume dbdata
docker compose down -v   # Xóa cả volume (mất dữ liệu DB)
```
