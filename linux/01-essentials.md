# 01 – Lệnh cơ bản (điều hướng, xem file, tìm kiếm)

Các lệnh dùng hàng ngày khi SSH vào server, xem log, tìm file hoặc nội dung.

---

## Điều hướng và thư mục

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `pwd` | In thư mục hiện tại | `pwd` → `/home/user` |
| `cd` | Đổi thư mục | `cd /var/log`, `cd ..`, `cd ~` |
| `ls` | Liệt kê file/thư mục | `ls -la` (all, long), `ls -lt` (sort theo thời gian) |

**Ví dụ thực tế:**
```bash
cd /var/log/nginx
ls -lt          # File mới nhất trên cùng
ls -la app/     # Xem cả file ẩn trong app/
```

---

## Xem nội dung file

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `cat` | In toàn bộ file | `cat /etc/hostname` |
| `less` | Xem từng trang (scroll, tìm) | `less /var/log/syslog` (thoát: `q`) |
| `head` | In N dòng đầu | `head -n 20 file.log` |
| `tail` | In N dòng cuối | `tail -n 50 file.log` |
| `tail -f` | Theo dõi file (log realtime) | `tail -f /var/log/app.log` |

**DevOps:** Theo dõi log ứng dụng khi deploy hoặc debug:
```bash
tail -f /var/log/nginx/access.log
tail -f /app/logs/app.log
```

---

## Tìm kiếm nội dung (grep)

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `grep "pattern" file` | Tìm dòng chứa pattern | `grep "ERROR" app.log` |
| `grep -r "pattern" dir/` | Tìm đệ quy trong thư mục | `grep -r "api_key" /etc/` |
| `grep -i "error"` | Không phân biệt hoa thường | `grep -i error app.log` |
| `grep -n "pattern"` | In kèm số dòng | `grep -n "ERROR" app.log` |
| `grep -c "pattern"` | Đếm số dòng khớp | `grep -c "200" access.log` |

**Ví dụ:**
```bash
grep -n "ERROR" /var/log/app.log
grep -r "password" /etc/app/ --include="*.conf"
cat access.log | grep " 500 "
```

---

## Tìm file (find)

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `find dir -name "*.log"` | Tìm theo tên | `find /var -name "*.log"` |
| `find dir -type f` | Chỉ file (f), thư mục (d) | `find . -type f -name "*.conf"` |
| `find dir -mmin -60` | File sửa trong 60 phút qua | `find /tmp -mmin -60` |
| `find dir -size +100M` | File lớn hơn 100M | `find /var -size +100M` |
| `find dir -exec cmd {} \;` | Chạy lệnh với từng kết quả | `find . -name "*.log" -exec rm {} \;` (cẩn thận) |

**Ví dụ thực tế:**
```bash
find /var/log -name "*.log" -mtime +7    # Log cũ hơn 7 ngày
find /home -type f -size +500M           # File > 500MB
```

---

## Pipeline và xử lý text

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `|` | Pipe: output lệnh trước → input lệnh sau | `cat log \| grep ERROR` |
| `>` | Ghi đè file | `echo "x" > file.txt` |
| `>>` | Ghi nối vào cuối file | `echo "x" >> file.txt` |
| `wc -l` | Đếm số dòng | `cat log \| wc -l` |
| `sort` | Sắp xếp | `cat list \| sort` |
| `uniq -c` | Loại trùng, đếm | `cat log \| sort \| uniq -c` |
| `awk` | Cắt cột, xử lý theo trường | `awk '{print $1}' file` (cột 1) |
| `xargs` | Đưa output thành tham số lệnh | `find . -name "*.log" \| xargs tail -n 1` |

**Ví dụ:**
```bash
cat access.log | grep " 500 " | wc -l
cat access.log | awk '{print $1}' | sort | uniq -c | sort -rn
```

---

## Một số lệnh khác hay dùng

| Lệnh | Ý nghĩa |
|------|----------|
| `which cmd` | Đường dẫn thực thi của lệnh (vd: `which python3`) |
| `type cmd` | Lệnh là alias/function/file (vd: `type ls`) |
| `echo $VAR` | In biến môi trường |
| `env` | Liệt kê biến môi trường |
| `date` | Ngày giờ hệ thống |
| `history` | Lịch sử lệnh shell |
