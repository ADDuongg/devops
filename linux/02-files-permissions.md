# 02 – File, quyền, dung lượng

Quản lý file/thư mục, phân quyền, xem dung lượng đĩa — cần thiết khi deploy app, cấu hình service, xử lý đầy disk.

---

## Copy, di chuyển, xóa

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `cp src dest` | Copy | `cp app.conf app.conf.bak`, `cp -r dir/ backup/` |
| `mv src dest` | Di chuyển / đổi tên | `mv old.txt new.txt` |
| `rm file` | Xóa file | `rm -f file` (force), `rm -r dir` (đệ quy) |
| `mkdir dir` | Tạo thư mục | `mkdir -p a/b/c` (tạo cả cấp cha) |

**Lưu ý:** `rm -rf` xóa không khôi phục — luôn kiểm tra path trước.

---

## Quyền (permission)

Mỗi file có **owner**, **group**, và quyền **read (r)**, **write (w)**, **execute (x)** cho owner/group/others.

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `chmod mode file` | Đổi quyền | `chmod 755 script.sh`, `chmod +x script.sh` |
| `chown user:group file` | Đổi chủ / group | `chown app:app /app/data` |
| `chgrp group file` | Đổi group | `chgrp www-data /var/www` |
| `umask` | Mặt nạ quyền mặc định khi tạo file | `umask 022` |

**Số quyền (vd 755):**
- 7 = rwx (owner), 5 = r-x (group), 5 = r-x (others)
- 6 = rw-, 4 = r--, 1 = --x

**Ví dụ thực tế:**
```bash
chmod 755 /opt/app/start.sh      # Script chạy được
chown -R nginx:nginx /var/www     # Recursive cho web root
chmod 600 /etc/app/secrets.env    # Chỉ owner đọc/ghi (secret)
```

---

## Dung lượng đĩa và file

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `df -h` | Dung lượng partition (human) | `df -h` |
| `du -sh path` | Dung lượng thư mục (tổng) | `du -sh /var/log` |
| `du -h --max-depth=1 dir` | Dung lượng từng thư mục con (1 cấp) | `du -h --max-depth=1 /var` |
| `ls -lh` | Kích thước file (human) | `ls -lh *.log` |

**Khi disk đầy:** Tìm thư mục chiếm nhiều nhất:
```bash
df -h
du -h --max-depth=1 /var | sort -h
du -sh /var/log/* | sort -h
```

---

## Liên kết (symlink)

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `ln -s target link_name` | Tạo symlink | `ln -s /data/app/logs /var/log/app` |
| `ls -l` | Xem symlink (→ đích) | `ls -l /var/log/app` |

**Ví dụ:** Trỏ log app ra volume/data:
```bash
ln -s /mnt/data/logs /var/log/myapp
```

---

## Một số lệnh bổ sung

| Lệnh | Ý nghĩa |
|------|----------|
| `touch file` | Tạo file rỗng / cập nhật mtime |
| `stat file` | Chi tiết file (quyền, size, mtime, inode) |
| `file path` | Loại file (text, binary, script…) |
