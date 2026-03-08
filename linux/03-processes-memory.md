# 03 – Process, bộ nhớ, tài nguyên

Xem process đang chạy, CPU/RAM, kill process, tìm process chiếm port — dùng khi server chậm, OOM, hoặc cần dừng/dịch chuyển service.

---

## Process (ps, top, htop)

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `ps aux` | Liệt kê process (user, PID, %CPU, %MEM, command) | `ps aux` |
| `ps -ef` | Dạng khác (PID, PPID, CMD) | `ps -ef` |
| `ps aux \| grep nginx` | Tìm process theo tên | `ps aux \| grep node` |
| `top` | Xem realtime (CPU, RAM, sort) | `top` (thoát: `q`) |
| `htop` | Top dạng giao diện (nếu cài) | `htop` |

**Trong top:** `P` sort CPU, `M` sort RAM, `k` kill process (nhập PID).

**Ví dụ thực tế:**
```bash
ps aux | grep java
top -p $(pgrep -d',' nginx)
```

---

## Kill process

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `kill PID` | Gửi SIGTERM (thoát sạch) | `kill 1234` |
| `kill -9 PID` | SIGKILL (bắt buộc dừng) | `kill -9 1234` |
| `killall name` | Kill theo tên process | `killall nginx` |
| `pkill -f "pattern"` | Kill process có command khớp pattern | `pkill -f "node app.js"` |

**Thứ tự ưu tiên:** Dùng `kill PID` trước; chỉ dùng `kill -9` khi process không phản hồi.

---

## Bộ nhớ (RAM, swap)

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `free -h` | RAM + swap (human) | `free -h` |
| `vmstat 1 5` | Thống kê (memory, swap, io) mỗi 1s, 5 lần | `vmstat 1 5` |

**Đọc `free -h`:**
- `total` / `used` / `available` (RAM).
- `swap`: dùng nhiều swap = thiếu RAM, cần tăng RAM hoặc giảm process.

---

## Process dùng file / port (lsof)

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `lsof -i :80` | Process đang listen/ dùng port 80 | `lsof -i :80` |
| `lsof -i :3000` | Port 3000 | `lsof -i :3000` |
| `lsof -p PID` | File/port process mở | `lsof -p 1234` |
| `lsof +D /var/log` | Process đang mở file trong thư mục | `lsof +D /var/log` |

**DevOps:** Khi port bị chiếm, cần biết process nào:
```bash
lsof -i :8080
# hoặc
ss -tlnp | grep 8080
```

---

## Nền tảng cho monitoring

- **Prometheus/node_exporter:** Thu thập metric CPU, RAM, disk từ server.
- **Script:** Kết hợp `ps`, `free`, `df` trong cron hoặc health check.
