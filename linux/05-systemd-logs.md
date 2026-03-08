# 05 – Systemd và log (service, journalctl)

Trên hầu hết distro Linux hiện đại (Ubuntu, Debian, RHEL, CentOS), **systemd** quản lý service (start/stop/restart) và **journald** lưu log. Lệnh cần nắm khi vận hành server và debug.

---

## systemctl — Quản lý service

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `systemctl start name` | Khởi động service | `systemctl start nginx` |
| `systemctl stop name` | Dừng service | `systemctl stop nginx` |
| `systemctl restart name` | Khởi động lại | `systemctl restart nginx` |
| `systemctl reload name` | Reload config (không restart process) | `systemctl reload nginx` |
| `systemctl status name` | Trạng thái (active/inactive, vài dòng log) | `systemctl status nginx` |
| `systemctl enable name` | Bật auto-start khi boot | `systemctl enable nginx` |
| `systemctl disable name` | Tắt auto-start | `systemctl disable old-service` |
| `systemctl list-units --type=service` | Liệt kê service | `systemctl list-units --type=service` |
| `systemctl is-active name` | Đang chạy hay không (active/failed/inactive) | `systemctl is-active nginx` |

**Ví dụ thực tế:**
```bash
systemctl status nginx
systemctl restart nginx
systemctl enable --now nginx   # Bật và start ngay
```

---

## journalctl — Xem log systemd

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `journalctl -u name` | Log của một service | `journalctl -u nginx` |
| `journalctl -f` | Theo dõi log mới (giống tail -f) | `journalctl -f` |
| `journalctl -u name -f` | Theo dõi log service | `journalctl -u nginx -f` |
| `journalctl -n 100` | 100 dòng cuối | `journalctl -n 100` |
| `journalctl --since "1 hour ago"` | Log 1 giờ qua | `journalctl --since "1 hour ago"` |
| `journalctl --until "2024-01-01"` | Log đến thời điểm | `journalctl --until "2024-01-01"` |
| `journalctl -p err` | Chỉ mức error trở lên | `journalctl -p err` |
| `journalctl -b` | Log từ lần boot hiện tại | `journalctl -b` |

**Ví dụ thực tế:**
```bash
journalctl -u nginx -f
journalctl -u myapp --since "10 min ago" -p err
journalctl -u docker -n 50
```

---

## So sánh với log file truyền thống

- **systemd service** thường ghi log vào **journal** (journalctl). Một số app vẫn ghi ra file (vd `/var/log/nginx/access.log`).
- Vừa dùng `journalctl -u service` vừa dùng `tail -f /var/log/...` tùy app.

---

## Unit file (tham khảo)

- File cấu hình service: `/etc/systemd/system/name.service` hoặc `/lib/systemd/system/`.
- Sau khi sửa unit: `systemctl daemon-reload` rồi `systemctl restart name`.
