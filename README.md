# PHP Đồng Hồ

Bộ khởi tạo Laravel API + React/Vite cho nhóm phát triển website bán đồng hồ. Chưa triển khai chức năng nghiệp vụ hoặc dữ liệu mẫu.

## Cấu trúc

- `backend/`: Laravel, cấu hình ứng dụng và migration mặc định cho users, cache, jobs.
- `frontend/`: React + Vite, trang khởi tạo và proxy `/api` tới Laravel.

## Yêu cầu

XAMPP với Apache và PHP 8.4.1+ có `pdo_mysql`, Composer 2, Node.js 20.19+ hoặc 22.12+, và một dịch vụ Aiven for MySQL.

## Chạy với XAMPP và Aiven

Từ thư mục gốc của repo, cài dependency và tạo `.env` nếu chưa có:

```powershell
cd backend
composer install
if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
    php artisan key:generate
}
cd ../frontend
npm.cmd ci
cd ..
```

Nếu máy chưa có lệnh `composer`, dùng `php F:\ComposerSetup\composer.phar install`.

Trong Aiven Console, lấy Host, Port, Database, User và Password của dịch vụ MySQL để điền vào các biến `DB_*` ở `backend/.env`. Tải CA của project vào `backend/storage/certs/ca.pem` và điền đường dẫn tuyệt đối vào `MYSQL_ATTR_SSL_CA`. Giữ `APP_KEY` đang dùng nếu đã có `.env`. Mỗi máy chạy Apache của XAMPP và kết nối trực tiếp tới Aiven bằng TLS.

Khởi động website từ thư mục gốc của repo:

```powershell
.\scripts\start-xampp.ps1 -XamppRoot 'F:\xampp' -Build
```

Mở `http://127.0.0.1:8000`. Apache phục vụ bản build React và chuyển `/api` sang Laravel. `http://127.0.0.1:8000/api/health` kiểm tra Laravel đang phản hồi. Dùng `Ctrl+C` để dừng Apache. Khi sửa frontend, dùng `-Build` lần chạy tiếp theo để cập nhật bản build Apache phục vụ.

## Chạy frontend khi đang viết code

Khi Apache đang chạy, mở terminal thứ hai để dùng Vite:

```powershell
cd frontend
npm.cmd run dev -- --host 127.0.0.1
```

Mở `http://127.0.0.1:5173`. Vite chuyển các request `/api` tới `http://127.0.0.1:8000`; có thể đổi bằng `DEV_API_TARGET` trong `frontend/.env.local`.

## Kiểm tra frontend

```powershell
cd frontend
npm.cmd run lint
npm.cmd run build
```

File `.env`, chứng chỉ và thư mục dependency không được đưa lên Git.
