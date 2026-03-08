# 04 – Mạng (networking)

Kiểm tra kết nối, port, DNS, tải file — cần khi debug API, deploy, cấu hình firewall hoặc proxy.

---

## HTTP / tải file

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `curl -I URL` | Chỉ xem header HTTP | `curl -I https://api.example.com` |
| `curl -s URL` | Tải (silent, không progress) | `curl -s https://example.com` |
| `curl -o file URL` | Lưu vào file | `curl -o out.json https://api.example.com/data` |
| `curl -X POST -d '...' URL` | Gửi POST | `curl -X POST -d '{"x":1}' -H "Content-Type: application/json" http://localhost:3000/api` |
| `wget URL` | Tải file (lưu theo tên URL) | `wget https://example.com/file.tar.gz` |
| `wget -O file URL` | Tải và đặt tên file | `wget -O app.jar https://example.com/app.jar` |

**Ví dụ thực tế:**
```bash
curl -s -o /dev/null -w "%{http_code}" https://myapp.com/health
curl -X POST -H "Content-Type: application/json" -d '{"event":"deploy"}' http://localhost:8080/webhook
```

---

## Port và socket (ss, netstat)

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `ss -tlnp` | Socket đang listen (TCP), có PID | `ss -tlnp` |
| `ss -tunlp` | TCP + UDP listen | `ss -tunlp` |
| `netstat -tlnp` | Tương tự (nhiều distro có ss thay netstat) | `netstat -tlnp` |

**Đọc output:** Cột Local (vd `0.0.0.0:80`) = listen mọi interface port 80; Process = process đang giữ port.

```bash
ss -tlnp | grep :80
ss -tlnp | grep nginx
```

---

## Ping, DNS

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `ping -c 3 host` | Kiểm tra kết nối ICMP (3 gói) | `ping -c 3 8.8.8.8` |
| `dig domain` | Truy vấn DNS (A, MX…) | `dig example.com` |
| `nslookup domain` | Tra DNS đơn giản | `nslookup api.example.com` |
| `host domain` | Tra DNS (A record) | `host example.com` |

---

## IP, interface (ip, ifconfig)

| Lệnh | Ý nghĩa | Ví dụ |
|------|----------|--------|
| `ip a` | Địa chỉ IP, interface | `ip a` |
| `ip route` | Bảng routing | `ip route` |
| `ifconfig` | Interface (nếu cài net-tools) | `ifconfig` |

**Ví dụ:** Xem IP server:
```bash
ip -4 a show | grep inet
hostname -I
```

---

## Tóm tắt nhanh

- **Health check / API:** `curl -s -o /dev/null -w "%{http_code}" URL`
- **Port bị chiếm bởi process nào:** `ss -tlnp` hoặc `lsof -i :PORT`
- **DNS:** `dig domain` hoặc `nslookup domain`
- **Kết nối:** `ping`, `curl URL`
