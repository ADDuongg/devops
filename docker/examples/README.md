# Examples – Ví dụ chạy được

Các ví dụ trong thư mục này có thể build và chạy trực tiếp.

## 1. Hello – Dockerfile đơn giản

```bash
cd 01-hello
docker build -t hello:1.0 .
docker run --rm hello:1.0
# In ra: Hello from Docker
```

## 2. Web tĩnh – Nginx + file HTML

```bash
cd 02-web-static
docker build -t web-static:1.0 .
docker run -d -p 8080:80 --name web web-static:1.0
# Mở http://localhost:8080
docker stop web && docker rm web
```

## 3. Compose – Nginx + app đơn giản

```bash
cd 03-compose
docker compose up -d
# App: http://localhost:3000  |  Nginx: http://localhost:8080
docker compose down
```

## 4. React + Nginx (multi-stage, Nginx serve file tĩnh)

Cần project React (Vite/CRA) có `npm run build`. Xem giải thích từng lệnh trong [04-react-nginx/README.md](04-react-nginx/README.md).

```bash
cd 04-react-nginx
# Copy project React vào đây hoặc chỉnh Dockerfile trỏ đúng context
docker build -t react-nginx:1.0 .
docker run -d -p 8080:80 --name react react-nginx:1.0
```

## 5. NestJS + Nginx (multi-stage, Nginx reverse proxy)

Cần project NestJS có `npm run build`. Nginx chạy riêng, proxy tới NestJS. Xem [05-nestjs-nginx/README.md](05-nestjs-nginx/README.md).

```bash
cd 05-nestjs-nginx
docker compose up -d
# Nginx: http://localhost:8080  → proxy /api/ tới NestJS
docker compose down
```

## 6. Compose đầy đủ (DB + API + Web)

PostgreSQL + API Node + Nginx. Có healthcheck và `depends_on` với `service_healthy`. Xem giải thích từng dòng trong [05-docker-compose/example-walkthrough.md](../05-docker-compose/example-walkthrough.md).

```bash
cd 06-compose-full
docker compose up -d
# Web: http://localhost:8080  |  API: http://localhost:3000  |  DB: localhost:5432
docker compose down
```

---

Chạy compose từ thư mục `docker` gốc:

```bash
docker compose -f examples/03-compose/docker-compose.yml up -d
```
