# 06 – Server và DevOps (user, SSH, cron, disk, firewall)

Các lệnh và khái niệm quan trọng khi quản lý server: user/group, SSH, cron, disk, firewall, bảo mật cơ bản.

---

## User và group

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `id` | User hiện tại, group, UID/GID | `id` |
| `whoami` | Tên user hiện tại | `whoami` |
| `useradd -m -s /bin/bash user` | Tạo user (có home, shell) | `useradd -m -s /bin/bash deploy` |
| `usermod -aG group user` | Thêm user vào group | `usermod -aG docker deploy` |
| `passwd user` | Đổi mật khẩu user | `passwd deploy` |
| `cat /etc/passwd` | Danh sách user (đọc) | `cat /etc/passwd` |
| `groups user` | Các group của user | `groups deploy` |

**DevOps:** Tạo user deploy, thêm vào group `docker` để chạy Docker không cần sudo:
```bash
useradd -m -s /bin/bash deploy
usermod -aG docker deploy
```

---

## sudo

| Lệnh | Ý nghĩa |
|------|----------|
| `sudo cmd` | Chạy lệnh với quyền root |
| `sudo -u user cmd` | Chạy lệnh với quyền user khác |
| `sudo -i` hoặc `sudo su -` | Chuyển sang shell root (cẩn thận) |

- Cấu hình sudo: `/etc/sudoers` (dùng `visudo` để sửa). Ví dụ cho phép user `deploy` chạy một số lệnh không hỏi pass: thêm dòng trong sudoers.

---

## SSH

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `ssh user@host` | Đăng nhập SSH | `ssh deploy@192.168.1.10` |
| `ssh -i key.pem user@host` | Dùng key riêng | `ssh -i ~/.ssh/deploy.pem ubuntu@server` |
| `scp file user@host:path` | Copy file lên server | `scp app.jar deploy@host:/opt/app/` |
| `scp user@host:path file` | Copy từ server về | `scp deploy@host:/var/log/app.log .` |
| `ssh-copy-id user@host` | Copy public key lên server (đăng nhập bằng key) | `ssh-copy-id deploy@host` |

- Cấu hình SSH server: `/etc/ssh/sshd_config` (sau sửa: `systemctl restart sshd`). Nên: tắt root login bằng password, dùng key.

---

## Cron (chạy lệnh theo lịch)

| Lệnh | Ý nghĩa |
|------|----------|
| `crontab -e` | Sửa crontab của user hiện tại |
| `crontab -l` | Xem crontab hiện tại |
| `cat /etc/crontab` hoặc `/etc/cron.d/` | Cron hệ thống (tùy distro) |

**Định dạng crontab:** `phút giờ ngày tháng thứ tuần lệnh`
- Ví dụ: `0 2 * * * /opt/backup.sh` = 2h sáng mỗi ngày chạy backup.
- Ví dụ: `*/5 * * * * curl -s https://myapp.com/health` = mỗi 5 phút gọi health check.

---

## Disk và partition (khi mở rộng, mount volume)

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `lsblk` | Cây block device (disk, partition) | `lsblk` |
| `fdisk -l` | Liệt kê partition (cần root) | `sudo fdisk -l` |
| `mount` | Các filesystem đang mount | `mount` |
| `mount /dev/sdb1 /data` | Mount partition vào thư mục | `mount /dev/sdb1 /data` |
| `umount /data` | Gỡ mount | `umount /data` |

- Mount lâu dài: thêm vào `/etc/fstab`. Sau khi thêm disk/partition, có thể cần `resize2fs` (ext4) hoặc `xfs_growfs` (XFS) nếu partition đã mở rộng.

---

## Firewall (ufw, iptables cơ bản)

**ufw (Ubuntu/Debian):**

| Lệnh | Ý nghĩa |
|------|----------|
| `ufw status` | Trạng thái firewall |
| `ufw allow 22` | Cho phép port 22 (SSH) |
| `ufw allow 80/tcp` | Cho phép HTTP |
| `ufw enable` | Bật firewall |
| `ufw reload` | Áp dụng lại rule |

**Ví dụ:** Mở SSH, HTTP, HTTPS rồi bật:
```bash
ufw allow 22
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

**iptables:** Nhiều distro dùng iptables (hoặc nftables) trực tiếp; ufw là lớp trên iptables. Khi cần rule phức tạp có thể chỉnh `iptables` / `nft`.

---

## Một số lệnh bảo mật / vận hành

| Lệnh | Ý nghĩa |
|------|----------|
| `last` | Lịch sử đăng nhập |
| `lastb` | Đăng nhập thất bại (nếu log có) |
| `fail2ban-client status` | Trạng thái fail2ban (chặn brute-force) |
| `uname -a` | Kernel, hostname |
| `hostname` | Tên máy |
| `uptime` | Thời gian chạy, load average |

---

## Tóm tắt theo tình huống

- **Tạo user deploy, chạy Docker:** `useradd`, `usermod -aG docker`, (tùy chọn) `ssh-copy-id`.
- **Xem/restart service:** `systemctl status`, `systemctl restart`, `journalctl -u name -f`.
- **Chạy lệnh định kỳ:** `crontab -e`.
- **Kiểm tra port / process:** `ss -tlnp`, `lsof -i :port`.
- **Disk đầy:** `df -h`, `du -sh`, tìm file lớn hoặc xóa/rotate log.
- **Mở port cho app:** `ufw allow port`, `ufw enable`.
