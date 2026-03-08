# Linux – Lệnh thực tế cho DevOps và quản lý server

Thư mục này tập trung vào **các lệnh Linux hay dùng** khi làm DevOps, vận hành server, debug và giám sát. Mỗi bài có ví dụ ngắn, sát thực tế.

## Cấu trúc

| File | Nội dung |
|------|----------|
| [01-essentials](./01-essentials.md) | Điều hướng, xem file, tìm kiếm: `ls`, `cd`, `cat`, `grep`, `find`, `tail -f` |
| [02-files-permissions](./02-files-permissions.md) | File, quyền, dung lượng: `chmod`, `chown`, `df`, `du`, `ln` |
| [03-processes-memory](./03-processes-memory.md) | Process, CPU, RAM: `ps`, `top`, `htop`, `kill`, `free`, `lsof` |
| [04-networking](./04-networking.md) | Mạng: `curl`, `wget`, `ss`, `ping`, `ip`, `dig` |
| [05-systemd-logs](./05-systemd-logs.md) | Service, log: `systemctl`, `journalctl` |
| [06-server-devops](./06-server-devops.md) | User, SSH, cron, disk, firewall, bảo mật server |

## Ghi chú

- Lệnh dùng trên **Linux** (Debian/Ubuntu, RHEL/CentOS). Một số khác nhau giữa distro (vd: `apt` vs `yum`).
- Trong DevOps: hay kết hợp với **Docker**, **CI/CD**, **monitoring** — nền tảng là shell và các lệnh này.
