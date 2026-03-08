# 04 – Cấu trúc thư mục Docker và lệnh COPY

Phần này gồm:

| File | Nội dung |
|------|----------|
| [Cấu trúc thư mục của Docker](./docker-directories.md) | Docker lưu images, containers, volumes **ở đâu** trên máy: `/var/lib/docker/`, `overlay2/`, `containers/`, `volumes/`… |
| [Lệnh COPY](./copy-command.md) | Giải thích **đầy đủ** lệnh COPY: nguồn (từ context), đích (trong image), `COPY --from` (multi-stage), ví dụ. |
| [Image / Container / Volume](./docker-structure.md) | Build context, layer trong image, filesystem trong container, volume map. |

Đọc xong bạn sẽ rõ: thư mục Docker dùng để lưu gì, và khi viết `COPY` thì file đi từ đâu vào đâu trong image.
