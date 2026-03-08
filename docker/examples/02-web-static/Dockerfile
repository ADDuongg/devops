# Ví dụ 2: Web tĩnh với Nginx
# Mục đích: COPY file vào image, EXPOSE, chạy nginx

FROM nginx:alpine
# Xóa trang mặc định, copy trang của chúng ta
RUN rm -rf /usr/share/nginx/html/*
COPY index.html /usr/share/nginx/html/
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
