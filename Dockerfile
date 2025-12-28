# استخدم nginx خفيف وسريع
FROM nginx:alpine

# احذف إعدادات nginx الافتراضية
RUN rm /etc/nginx/conf.d/default.conf

# انسخ إعداداتنا
COPY nginx.conf /etc/nginx/conf.d/default.conf

# انسخ ملفات اللعبة داخل مسار nginx
COPY . /usr/share/nginx/html

# افتح المنفذ 80
EXPOSE 80

# شغل nginx
CMD ["nginx", "-g", "daemon off;"]
