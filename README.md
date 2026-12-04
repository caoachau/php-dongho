# PHP Đồng Hồ

Website bán đồng hồ dùng Laravel API và React/Vite. Repo có schema nghiệp vụ, model và seeder để dựng môi trường phát triển chung.

## Cấu trúc

- `backend/`: Laravel, migration và seeder Admin, danh mục, thương hiệu, đồng hồ mẫu.
- `frontend/`: React + Vite, trang khởi tạo và proxy `/api` tới Laravel.

## Yêu cầu

XAMPP với Apache và PHP 8.4.1+ có `pdo_mysql`, Composer 2, Node.js 20.19+ hoặc 22.12+, và một dịch vụ Aiven for MySQL.

## 1. Cài dự án trên mỗi máy

Nhánh `database` chứa migration và seeder của nhóm. Khi dựng lần đầu từ nhánh này:

```powershell
git clone --branch database https://github.com/caoachau/php-dongho.git
cd php-dongho
```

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

Kiểm tra `php -v` dùng đúng bản PHP của XAMPP và `php -m` có `pdo_mysql`. Nếu máy chưa có lệnh `composer`, dùng đường dẫn tới Composer PHAR đã cài, ví dụ `php F:\ComposerSetup\composer.phar install`.

## 2. Kết nối database Aiven dùng chung

Mở **Aiven Console → Services → dịch vụ MySQL → Overview**. Đợi dịch vụ ở trạng thái **Running** rồi lấy thông tin tại **Connection information**. Tải chứng chỉ **CA Certificate** vào `backend/storage/certs/ca.pem`. [Hướng dẫn tải CA của Aiven](https://aiven.io/docs/platform/concepts/tls-ssl-certificates#download-ca-certificates)

Điền các giá trị sau trong `backend/.env` trên mỗi máy. Các thành viên dùng cùng `DB_HOST`, `DB_PORT` và tên database mà nhóm thống nhất, ví dụ `defaultdb`.

```dotenv
DB_CONNECTION=mysql
DB_HOST=<host_tren_aiven>
DB_PORT=<port_tren_aiven>
DB_DATABASE=<database_cua_nhom>
DB_USERNAME=<user_mysql_duoc_cap>
DB_PASSWORD="<mat_khau_mysql>"
MYSQL_ATTR_SSL_CA="C:/Projects/php-dongho/backend/storage/certs/ca.pem"
```

Thay đường dẫn CA bằng đường dẫn tuyệt đối trên máy bạn. Giữ `APP_KEY` đã có nếu đang dùng lại `.env`. Thông tin đăng nhập lưu trong file local và được Git bỏ qua. Aiven chạy MySQL, nên trên máy chỉ cần chạy Apache của XAMPP.

Từ thư mục `backend`, xác nhận Laravel kết nối được và hiển thị đúng database:

```powershell
php artisan config:clear
php artisan db:show --database=mysql
```

Nếu lỗi phân giải tên miền, kiểm tra lại **Host** và trạng thái dịch vụ. Nếu lỗi chứng chỉ, kiểm tra đường dẫn và tải đúng CA của dịch vụ.

## 3. Tạo bảng và dữ liệu ban đầu

Trên database dùng chung, một người trong nhóm kiểm tra tên database ở bước 2 rồi chạy từ `backend`:

```powershell
php artisan migrate
php artisan db:seed
php artisan migrate:status
```

- Seeder mặc định tạo danh mục và thương hiệu. Để tạo Admin lần đầu, điền cả `SEED_ADMIN_EMAIL` và `SEED_ADMIN_PASSWORD` vào `backend/.env` trước khi seed. Seed lại giữ tài khoản và mật khẩu hiện có.
- Để có 16 đồng hồ mẫu kèm ảnh, đặt `SEED_DEMO_PRODUCTS=true` trên database dành cho phát triển hoặc demo rồi chạy lại `php artisan db:seed`.
- Các thành viên còn lại chạy `php artisan migrate:status` để đối chiếu trạng thái migration. Khi cả nhóm dùng cùng database Aiven, thay đổi dữ liệu lưu vào database đó được dùng chung.

Khi cần dựng lại **database thử nghiệm có thể xóa**, tạo một [database riêng trên Aiven](https://aiven.io/docs/products/mysql/howto/create-database), đổi `DB_DATABASE` sang tên database thử nghiệm và bật `SEED_DEMO_PRODUCTS=true`. Chạy `php artisan config:clear` và `php artisan db:show --database=mysql` để kiểm tra đích trước khi chạy:

```powershell
php artisan migrate:fresh --seed
```

Lệnh này xóa toàn bộ bảng trên database đang kết nối. Chỉ chạy trên database thử nghiệm riêng đã xác nhận có thể xóa.

## 4. Đưa ảnh demo lên từng máy

Aiven lưu thông tin sản phẩm và đường dẫn ảnh. Mỗi máy phục vụ file ảnh từ Laravel Storage của máy đó. Sau khi người phụ trách đã seed các mẫu vào database chung, các máy khác có thể chép ảnh từ repo mà không cần seed lại. Chạy trong thư mục `backend`:

```powershell
$demoImages = 'storage\app\public\products\demo'
New-Item -ItemType Directory -Path $demoImages -Force | Out-Null
Get-ChildItem -LiteralPath 'database\seeders\assets\watches' -Filter '*.webp' -File | ForEach-Object {
    $destination = Join-Path $demoImages $_.Name
    if (-not (Test-Path -LiteralPath $destination)) {
        Copy-Item -LiteralPath $_.FullName -Destination $destination
    }
}
```

Script XAMPP của repo đã phục vụ `/storage/` trực tiếp. Nếu dùng `php artisan serve` hoặc Apache trỏ DocumentRoot tới `backend/public`, chạy `php artisan storage:link` trong thư mục `backend` để tạo đường dẫn công khai tới ảnh.

## 5. Chạy và kiểm tra website

Khởi động website từ thư mục gốc của repo:

```powershell
.\scripts\start-xampp.ps1 -XamppRoot 'F:\xampp' -Build
```

Đổi `F:\xampp` theo thư mục XAMPP của máy bạn. Kiểm tra ba địa chỉ:

- `http://127.0.0.1:8000/` mở giao diện React.
- `http://127.0.0.1:8000/api/health` trả `{"status":"ok"}` khi Laravel chạy. Dùng `php artisan db:show --database=mysql` để kiểm tra riêng kết nối MySQL.
- `http://127.0.0.1:8000/storage/products/demo/classic-silver.webp` mở trực tiếp ảnh sau bước 4.

Dùng `Ctrl+C` để dừng Apache. Khi sửa frontend, dùng `-Build` lần chạy tiếp theo để cập nhật bản build Apache phục vụ.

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
