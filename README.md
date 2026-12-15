# PHP Đồng Hồ

Bộ khởi tạo Laravel API + React/Vite cho nhóm phát triển website bán đồng hồ. Chưa triển khai chức năng nghiệp vụ hoặc dữ liệu mẫu.

## Cấu trúc

- `backend/`: Laravel, cấu hình ứng dụng và migration mặc định cho users, cache, jobs.
- `frontend/`: React + Vite, trang khởi tạo và proxy `/api` tới Laravel.

Trong `frontend/src`, `App.jsx` khai báo route. Mã nguồn được chia theo vai trò:

- `pages/` chứa các trang theo route.
- `components/` chứa các phần giao diện như phần giới thiệu và danh sách sản phẩm.
- `layouts/` chứa bố cục chung và thanh điều hướng.
- `services/` chứa API client và các hàm gọi API.
- `hooks/` chứa logic React như tải và thử lại khi lấy danh sách sản phẩm.
- `utils/` chứa các hàm hỗ trợ như chuyển lỗi API thành thông báo hiển thị.

[Style guide frontend](docs/frontend-style-guide.md) ghi lại bảng màu, kiểu chữ, khoảng cách và breakpoint cho UI kit.

## Yêu cầu

PHP 8.4.1+, Composer 2, Node.js 20.19+ hoặc 22.12+, MySQL.

## Chạy backend

```powershell
cd backend
composer install
if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
    php artisan key:generate
}
php artisan serve --host=127.0.0.1 --port=8000
```

Nếu máy chưa có lệnh `composer`, dùng `php F:\ComposerSetup\composer.phar install`.

Giữ nguyên `.env` và `APP_KEY` nếu đã có. Khi cần database, tạo database mới, cấu hình `DB_*` trong `.env`, rồi chạy `php artisan migrate`. Repo chỉ chứa migration khởi tạo; nhóm sẽ tự xây dựng schema nghiệp vụ. Không chạy `migrate:fresh` trên database đang có dữ liệu.

API kiểm tra: `http://127.0.0.1:8000/api/health`.

## Chạy frontend

Mở terminal thứ hai:

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1
```

Mở `http://127.0.0.1:5173`. Vite chuyển các request `/api` tới `http://127.0.0.1:8000`; có thể đổi bằng `DEV_API_TARGET` trong `frontend/.env.local`.

Trang chủ gọi `GET /api/products` với thời gian chờ 10 giây. API client dùng `/api` mặc định. Nếu frontend gọi trực tiếp một máy chủ API khác, đặt `VITE_API_BASE_URL` thành URL đầy đủ có tiền tố `/api`.

Danh sách nhận mảng sản phẩm trực tiếp hoặc mảng trong trường `data` của phản hồi Laravel. Mỗi sản phẩm cần `id` và `name`. Khi endpoint chưa có, trang hiển thị lỗi HTTP 404 và nút thử lại.

Thẻ sản phẩm đọc thêm `price` (VND), `stock` (số lượng tồn kho) và `image_url` (URL ảnh hoặc đường dẫn trên đĩa `public` của Laravel Storage). Vite chuyển yêu cầu `/storage` đến cùng máy chủ Laravel. Khi dùng ảnh trên đĩa `public`, Laravel cần liên kết được tạo bởi `php artisan storage:link`; khi triển khai cùng origin, máy chủ cần phục vụ `/storage` từ Laravel. Trang `/products/:productId` lấy sản phẩm tương ứng từ danh sách API.

## Kiểm tra frontend

```powershell
cd frontend
npm.cmd run lint
npm.cmd run build
```

File `.env`, chứng chỉ và thư mục dependency không được đưa lên Git.
