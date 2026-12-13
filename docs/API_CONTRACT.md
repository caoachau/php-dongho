# API contract — bản dự thảo

Đối chiếu ngày 12/12/2026 với nhánh `backend` hiện tại, `origin/frontend` (services/products.js, member.js, catalogFilters.js) và migrations trên `origin/database`. Đây chưa phải thỏa thuận đã được frontend xác nhận. Schema catalog và user mở rộng chưa có trong migrations của nhánh backend; các API catalog cần migration từ nhóm database. Một số nội dung dưới đây vẫn là đề xuất chưa được frontend xác nhận.

## Kết nối và quy ước

- Local base URL: `http://127.0.0.1:8000/api`; frontend có thể dùng `/api` qua Vite proxy. Gửi `Accept: application/json`, `Content-Type: application/json` khi có JSON body. Các API có xác thực sau này cần thống nhất Sanctum cookie/CSRF hoặc bearer token; không gửi cả hai một cách mặc định.
- GET đọc, POST tạo, PATCH cập nhật một phần, PUT thay thế, DELETE xóa. Các phương thức cụ thể cho API tương lai cần xác nhận.
- HTTP 200 thành công, 201 tạo mới, 204 không có body, 401 chưa xác thực, 403 không có quyền, 404 không tìm thấy, 422 validation, 500 lỗi hệ thống. API lỗi hiện trả JSON `{"message":"Resource not found."}` hoặc `{"message":"Internal server error."}`; 422 trả thêm `errors` theo field. Status thực được giữ nguyên; lỗi server được ghi log Laravel và không lộ chi tiết trong response.
- Thành công: health giữ JSON trực tiếp; đề xuất resource đơn `{"data": {...}}`, danh sách `{"data": [...], "links": {...}, "meta": {...}}`. Các API catalog đã có được mô tả chi tiết ở phần Catalog bên dưới.
- Tên field theo snake_case trong database/JSON. ID là số nguyên dương, slug là chuỗi duy nhất. Database dùng `decimal(15,2)` cho price; đề xuất JSON dùng chuỗi thập phân như `"1500000.00"` để tránh sai số, đơn vị VND, không có dấu phân cách. Frontend cần xác nhận kiểu chuỗi, tiền tệ và làm tròn; frontend hiện chấp nhận id số hoặc chuỗi.

## Health — đã triển khai

`GET /health` → HTTP 200 `{"status":"ok"}`. `GET /health?verbose=1` → HTTP 200 `{"status":"ok","service":"Watch Store API"}`. `verbose` chấp nhận 0, 1, false, true theo quy tắc boolean Laravel. `GET /health?verbose=abc` → HTTP 422, ví dụ:

```json
{"message":"The given data was invalid.","errors":{"verbose":["The verbose field must be true or false."]}}
```

## Truy vấn catalog nâng cao — đề xuất, chưa triển khai

`GET /products?page=1&per_page=12&q=watch&category_id=1&brand_id=1&min_price=0&max_price=5000000&gender=male&sort=price&direction=asc`. Frontend cũng gửi `category` và `brand` theo slug nếu không có ID; sort có thể là `created_at`, `price`, `name`, direction `asc`/`desc`. Cần xác nhận phạm vi tìm kiếm, bộ lọc, giá trị mặc định, giới hạn `per_page`, whitelist sort và chính sách giá. Frontend hiện nhận mảng hoặc `data`, và đọc `meta.current_page`, `meta.last_page`, `meta.total` (hoặc cùng field ở cấp gốc).

```json
{"data":[],"links":{"first":"/api/products?page=1","last":"/api/products?page=1","prev":null,"next":null},"meta":{"current_page":1,"last_page":1,"per_page":12,"total":0}}
```

## Ví dụ đối tượng dự kiến

Các field catalog sau có trong migration `origin/database`; user mở rộng chưa được hợp nhất. Các ví dụ không hàm ý endpoint đã tồn tại. Không trả `password` hoặc `remember_token`.

```json
{"id":1,"name":"An","email":"an@example.com","email_verified_at":null}
{"id":1,"name":"Đồng hồ nam","slug":"dong-ho-nam","description":null,"status":"active"}
{"id":1,"name":"Brand A","slug":"brand-a","description":null,"logo_path":null,"status":"active"}
{"id":1,"category_id":1,"brand_id":1,"name":"Watch A","slug":"watch-a","sku":"WA-1","gender":"unisex","movement":"quartz","price":"1500000.00","stock":5,"status":"active"}
```

Schema database nhánh database còn có phone, gender, birth_date, address, avatar_url, role, status ở user; không tự cho phép gán role/status qua mass assignment. Cần thống nhất field public và kiểm soát quyền trước khi mở API.

## Trạng thái endpoint

- Đã có: `GET /api/health`, các API auth/profile và catalog mô tả bên dưới; `GET /sanctum/csrf-cookie` do Sanctum cung cấp.
- Chưa có trên backend hiện tại: `GET /api/products/{slug}`, `GET /api/user`, giỏ hàng và đơn hàng. Tên và phương thức chỉ là dự kiến; frontend nhánh riêng đang tham chiếu một số endpoint này.
- Cần frontend xác nhận: bao response, kiểu ID/price và VND, pagination, query, hình ảnh (`image_path`/URL), chi tiết auth, và các field user. Cần nhóm database xác nhận DB-01.02 và thời điểm hợp nhất migrations. Không coi FE-01.04 đã thống nhất khi chưa có xác nhận.

## Auth SPA và profile (PL-61–PL-69)

Các endpoint dưới đây đã triển khai trên nhánh backend hiện tại. Chọn Sanctum SPA session cookie và CSRF, không phát bearer token. Đăng ký không tự đăng nhập. Cấu hình local: dùng frontend `http://localhost:5173` và backend `http://localhost:8000`, cùng hostname; giữ `SESSION_DOMAIN` trống, `SESSION_SECURE_COOKIE=false` khi dùng HTTP local, stateful domains gồm `localhost:5173`, CORS credentials được bật. Production cần HTTPS, cookie secure và cấu hình domain/origin thực tế.

Trình duyệt trước hết GET `/sanctum/csrf-cookie` với credentials, rồi gửi cookie cùng header `X-XSRF-TOKEN` (giá trị URL-decoded của cookie XSRF-TOKEN) cho các POST/PATCH. Axios cần `withCredentials: true`, `withXSRFToken: true`. Sau login session được tái tạo; logout hủy session và tái tạo CSRF token.

| Method | Endpoint | Quyền | Body / response |
| --- | --- | --- | --- |
| POST | `/api/register` | guest | `{ "name":"An", "email":"an@example.com", "password":"password123", "password_confirmation":"password123" }` → 201 `{ "data": { "id": 1, "name": "An", "email": "an@example.com", ... } }`; role client bị bỏ qua. |
| POST | `/api/login` | guest | `{ "email":"an@example.com", "password":"password123" }` → 200 user resource; sai thông tin → 422 với thông báo chung trong `errors.email`. |
| POST | `/api/logout` | session | → 200 `{ "message":"Logged out." }`. |
| GET | `/api/me` | session | → 200 user resource; guest → 401. |
| PATCH | `/api/me` | session | `{ "name":"An", "email":"an@example.com" }` → 200 user resource; chỉ sửa user hiện tại. Không chấp nhận cập nhật role, password hoặc user ID. |

Password tối thiểu 8 ký tự, xác nhận trùng; email phải duy nhất. PATCH email loại trừ chính user và xóa xác nhận email khi thay đổi. Các trường phone và profile mở rộng chờ migration của nhóm. Admin Gate `can:admin` chỉ cho user có role thực tế là `admin`; route quản trị sau này phải dùng `auth:sanctum` trước `can:admin`. Khi schema chưa có role, Gate mặc định từ chối. Migration role trong `origin/database` đặt mặc định `member`, service cũng gán member khi cột tồn tại; migration chưa được hợp nhất vào backend.

Lỗi API: 401 `{"message":"Unauthorized"}`, 403 `{"message":"Forbidden"}`, 404 `{"message":"Resource not found."}`, 419 `{"message":"Session expired or CSRF token invalid."}`, 422 `{"message":"The given data was invalid.","errors":{"email":["..."]}}`, 429 `{"message":"Too Many Requests"}` kèm `Retry-After`, 500 `{"message":"Internal server error."}`. Các message cho 401/403/429 lấy từ HTTP status text. CSRF không bị tắt.

Giới hạn đề xuất: login 5/phút theo IP và đồng thời 5/phút theo email đã chuẩn hóa (khóa băm); cả hai giới hạn đều phải thỏa. Guest lookup 5/phút và guest cancel 3/phút theo IP đã đăng ký limiter `guest-lookup` và `guest-cancel`, nhưng chưa gắn route vì module chưa có. Khi OR-04.01 sẵn sàng, gắn `throttle:guest-lookup`/`throttle:guest-cancel` vào route tương ứng và bổ sung test thực tế. Dùng cache dùng chung giữa các server trong production. Giới hạn theo account có thể bị lạm dụng để tạm khóa đăng nhập; cần nhóm xác nhận ngưỡng và biện pháp vận hành.

Frontend `origin/frontend` hiện gọi `/register`, `/login`, `/logout` ở gốc và `/api/user`, khác các endpoint `/api/...` ở trên; cần thành viên frontend thống nhất và sửa tích hợp. Chưa xác nhận hiển thị lỗi React. Cart/orders và quyền truy cập theo chủ sở hữu chưa có trên nhánh này; khi tích hợp, truy vấn phải giới hạn theo user đã xác thực, kiểm tra cả danh sách và không áp dụng ngoại lệ admin khi chưa có quy định. Luồng guest cần thiết kế riêng.

Category model/requests dựa trên migration `origin/database`: `name` tối đa 100, `slug` tối đa 150, lowercase chữ/số/ngăn bằng dấu gạch, `status` active/inactive. Store bắt buộc name/slug, update bỏ qua slug của chính category; unique constraint `uq_categories_slug` đã có trong migration nhánh database nhưng chưa tồn tại ở nhánh backend. Category API public và admin đã triển khai; schema thực tế vẫn chờ hợp nhất. Sau khi merge schema, phải kiểm thử lại với migration MySQL của nhóm, xử lý xung đột unique đồng thời ở lớp ghi dữ liệu khi làm CRUD; không xem validation là thay thế database constraint.

## Catalog PL-71/72/74/75/78/79 — triển khai trên nhánh backend

Các bảng `categories`, `brands`, `products`, `product_images` cần migration của nhóm database (`origin/database`), chưa nằm trong nhánh này. Do đó API không hoạt động trên database thiếu các bảng đó. Schema nhánh database có unique constraint cho category slug, brand slug, product slug và SKU, cùng khóa ngoại product tới category và brand. Không sửa migration của nhóm.

| Method | URL | Quyền | Tham số / body | Thành công |
| --- | --- | --- | --- | --- |
| GET | `/api/categories` | Public | Không có | 200 `{"data":[{"id":1,"name":"Danh mục","slug":"danh-muc","description":null,"status":"active"}]}` |
| GET | `/api/brands` | Public | Không có | 200 `{"data":[{"id":1,"name":"Brand","slug":"brand","status":"active","logo_url":null}]}` |
| GET | `/api/products` | Public | `page` nguyên 1–1000000, `per_page` nguyên 1–100, mặc định 12 | 200 collection có `data`, `links`, `meta` |
| GET | `/api/admin/categories` | Admin session | Không có | 200 collection, gồm active và inactive |
| GET | `/api/admin/categories/{id}` | Admin session | ID số | 200 resource; không tồn tại 404 |
| POST | `/api/admin/categories` | Admin session + CSRF | `name`, `slug` bắt buộc; `description`, `status` tùy chọn | 201 resource |
| PATCH | `/api/admin/categories/{id}` | Admin session + CSRF | Một hoặc nhiều field category; `status` active/inactive | 200 resource; không tồn tại 404 |

Category `name` tối đa 100 ký tự, `slug` tối đa 150, chỉ chữ thường ASCII/số và dấu `-` ở giữa, duy nhất; `status` là `active` hoặc `inactive`. PATCH `{"status":"inactive"}` ẩn, `{"status":"active"}` kích hoạt. Không có endpoint xóa cứng. Validation trùng slug trả 422; database unique constraint vẫn là lớp bảo vệ khi ghi đồng thời. Guest admin nhận 401, member nhận 403, dữ liệu không hợp lệ 422 `{"message":"The given data was invalid.","errors":{"slug":["..."]}}`; lỗi server 500 không lộ chi tiết.

Products trả `id`, `name`, `slug`, `sku`, `price` dạng chuỗi decimal hai chữ số thập phân (VND), `stock` số nguyên, `status`, `category_id`, `brand_id`, object `category`, `brand`, và `image_url` hoặc null. Ảnh lấy từ storage public, ưu tiên ảnh primary rồi `sort_order` và ID; không bảo đảm có file ảnh nếu database trỏ tới file thiếu. Ví dụ:

```json
{"data":[{"id":1,"name":"Đồng hồ mẫu","slug":"watch-1","sku":"WATCH-1","price":"1500000.00","stock":10,"status":"active","category_id":1,"brand_id":1,"category":{"id":1,"name":"Danh mục","slug":"danh-muc","description":null,"status":"active"},"brand":{"id":1,"name":"Brand","slug":"brand","status":"active","logo_url":null},"image_url":null}],"links":{"first":"http://localhost:8000/api/products?page=1","last":"http://localhost:8000/api/products?page=1","prev":null,"next":null},"meta":{"current_page":1,"last_page":1,"per_page":12,"total":1}}
```

Metadata Laravel có thể có thêm `from`, `to`, `path` và `links`. Pagination sắp theo ID tăng dần. Chỉ trả category/brand/product active; sản phẩm thuộc category hoặc brand inactive tạm thời không hiển thị public, cần nhóm xác nhận nghiệp vụ. Danh sách trống trả `data: []`. Query lọc/tìm/sort đã được triển khai theo phần Sprint 3 dưới đây; chưa kiểm thử giao diện React.

Ví dụ Postman/curl: `curl -H "Accept: application/json" "http://localhost:8000/api/products?page=1&per_page=12"`. Với admin, trước tiên lấy `/sanctum/csrf-cookie`, đăng nhập qua `/api/login`, giữ cookie và gửi `X-XSRF-TOKEN`; sau đó PATCH `/api/admin/categories/1` với JSON `{"status":"inactive"}`. Frontend dùng cùng hostname `localhost`, `Accept: application/json`, đọc `data` và `meta`. Tên `logo_url` là URL public; `image_url: null` cần placeholder frontend.

`CatalogDemoSeeder` tạo tối đa 12 sản phẩm mẫu và một category/brand riêng, không ghi đè bản ghi có SKU/slug trùng, không tạo ảnh giả và có thể chạy lại; chỉ chạy trên DB test hoặc local được chủ dữ liệu cho phép: `php artisan db:seed --class=CatalogDemoSeeder`. Nhánh `origin/database` cũng đã có ProductSeeder 16 mẫu (15 active), cần phối hợp để chọn một nguồn seed khi hợp nhất, tránh chạy trùng bộ mẫu.

Brand/product Store/Update requests đã chuẩn bị nhưng chưa gắn route CRUD. Brand `logo_path` là đường dẫn tương đối trên public disk, không phải upload. Product bắt buộc name, SKU, slug, category/brand active, gender, movement, price > 0; stock nguyên >= 0; `status` active/inactive/discontinued. SKU và slug unique, update bỏ qua chính bản ghi. Đã có API admin brand, filter catalog và product detail. Chưa có CRUD product.

## Sprint 3: brand, tìm kiếm, chi tiết và ảnh

Admin session và CSRF như mục Auth. `GET /api/admin/brands`, `GET /api/admin/brands/{id}`, `POST /api/admin/brands`, `PATCH /api/admin/brands/{id}` yêu cầu admin; guest 401, member 403, ID không có 404. POST JSON `{"name":"Casio","slug":"casio","status":"active"}` trả 201; PATCH cho phép name, slug, description, logo_path, status và trả 200. Logo là đường dẫn tương đối public disk, không nhận file upload logo; status active/inactive; ẩn không xóa product. Slug trùng hoặc sai validation trả 422.

`GET /api/products` nhận `q` (hoặc `search`), `brand_id`, `category_id`, `brand`, `category` (slug), `gender`, `min_price`, `max_price`, `page`, `per_page`, `sort`, `direction`. Gender: male/female/unisex; sort whitelist: `price`, `name`, `created_at` kèm `direction=asc|desc`, hoặc `price_asc`, `price_desc`, `newest`, `oldest`. Tên và SKU được tìm bằng LIKE có escape ký tự wildcard và parameter binding. `min_price` và `max_price` không âm, min không lớn hơn max. Kết quả lọc trước phân trang, có thứ tự phụ ID và giữ query trong pagination links; tham số sai trả 422. Ví dụ `GET /api/products?q=casio&brand_id=1&gender=male&min_price=500000&sort=price&direction=asc&page=1&per_page=12`.

`GET /api/products/{slug}` public trả 200 `{"data":{...}}`, gồm các trường danh sách cùng description, origin, movement, case_material, glass_material, strap_material, case_size, water_resistance và images (`id`, `product_id`, `image_url`, `is_primary`, `sort_order`). Giá/case_size là chuỗi thập phân, stock và water_resistance là số; chỉ trả ảnh có file tồn tại. Slug không tồn tại hoặc sản phẩm/category/brand inactive trả cùng 404 JSON. Không tự thêm màu hay bảo hành khi schema không có.

`POST /api/admin/products/{product}/images` yêu cầu admin session, CSRF và multipart `images[]` gồm 1–8 file JPEG/PNG/WebP, mỗi file tối đa 5120 KB; tổng tối đa 12 ảnh/sản phẩm. Server kiểm tra MIME và nội dung ảnh, lưu tên ngẫu nhiên vào public disk, path tương đối `products/{id}/...`; response 201 `{"data":[{"id":1,"product_id":1,"image_url":".../storage/products/1/...","is_primary":true,"sort_order":0}]}`. File không hợp lệ/quá giới hạn 422; ID không có 404; guest/member 401/403; lỗi hệ thống 500. Request vượt `post_max_size` có thể nhận 413; giới hạn thực tế PHP CLI lúc kiểm tra `upload_max_filesize=2M`, `post_max_size=8M`, `max_file_uploads=20`, nên môi trường đó không nhận được file 5 MB hoặc 8 file lớn cho đến khi người quản trị điều chỉnh cấu hình tương ứng và khởi động lại PHP. Giới hạn ứng dụng là đề xuất cần nhóm xác nhận. Test cạnh tranh MySQL thực tế chưa thực hiện; code khóa hàng product trong transaction trước khi đếm và ghi ảnh.

Để dùng local, kiểm tra `php artisan storage:link` và URL từ disk public `/storage/...`; trên máy hiện tại junction đã tạo. Ảnh PNG thử nghiệm đã truy cập qua HTTP 200 với Content-Type image/png trên máy chủ PHP local; file thử đã được dọn. React chưa được xác nhận. Trong Postman chọn Body → form-data, thêm nhiều key `images[]` kiểu File, giữ cookie phiên và header `X-XSRF-TOKEN`. React có thể dùng `data.images[].image_url` nhưng tích hợp giao diện chưa được kiểm thử. Trên môi trường triển khai phải cấu hình máy chủ không thực thi script trong storage và kiểm tra thực tế ảnh được phục vụ.

## Sprint 4: quản trị sản phẩm, ảnh và danh mục

Các route dưới đây yêu cầu session Sanctum, CSRF và quyền admin. Guest nhận 401; member nhận 403; validation 422; tài nguyên không có hoặc ảnh không thuộc sản phẩm 404.

- `GET /api/admin/products?q=watch&page=1&per_page=12`: danh sách cả active/inactive, tìm tên hoặc SKU, phân trang.
- `GET /api/admin/products/{id}`: chi tiết; `POST /api/admin/products`: tạo; `PATCH /api/admin/products/{id}`: sửa các field theo StoreProductRequest/UpdateProductRequest. Không có API xóa cứng. Mẫu body: `{"name":"Watch","slug":"watch-1","sku":"W-1","category_id":1,"brand_id":1,"gender":"unisex","movement":"quartz","price":"1500000.00","stock":5,"status":"inactive"}`. POST 201, PATCH 200.
- Schema nhóm dùng `active` thay cho published. Tạo không có status mặc định `inactive`. Để tạo/duy trì `active` qua API, sản phẩm cần đúng một ảnh chính có file tồn tại, cùng category và brand active. Quy trình: tạo inactive, upload ảnh, sau đó PATCH `{"status":"active"}`. Các sản phẩm cũ có thể đã active nhưng không đạt điều kiện; cần nhóm kiểm kê trước khi coi quy tắc đã áp dụng cho dữ liệu lịch sử.
- `GET /api/admin/products/{id}/images`: danh sách ảnh. Upload nhiều ảnh vẫn dùng POST cùng URL. `PATCH /api/admin/products/{id}/images/{image}` body `{"is_primary":true}` chọn ảnh chính có file; `PATCH /api/admin/products/{id}/images/reorder` body `{"image_ids":[2,1]}` phải liệt kê tất cả ảnh đúng một lần. Detail public trả theo sort_order, ID.
- `DELETE /api/admin/products/{id}/images/{image}` xóa record rồi xử lý file sau commit; ảnh chính được thay bằng ảnh còn lại có file, hoặc bị từ chối nếu là ảnh chính cuối cùng của sản phẩm active. Không tự đổi trạng thái sản phẩm. File dùng chung được giữ. Đường dẫn ngoài mẫu `products/{id}/{generated-name}.{jpg|jpeg|png|webp}` bị từ chối để kiểm tra thủ công.
- Nếu xóa file thất bại, record đã xóa và đường dẫn tương đối được ghi log `Product image file deletion requires retry.` Sau khi kiểm tra log, chạy `php artisan images:retry-delete products/2/ten-file.png`; lệnh chỉ xóa một đường dẫn hợp lệ, từ chối file còn database tham chiếu. Không có job tự động quét/xóa file. Transaction MySQL đồng thời và lỗi filesystem trên môi trường thật vẫn cần kiểm thử.

Frontend nhánh hiện tại có `/admin` và `/admin/categories`, sử dụng `/sanctum/csrf-cookie`, `/api/login`, `/api/me`, `/api/logout`, và category admin API. Role trả từ UserResource khi cột role tồn tại; backend Gate vẫn kiểm tra độc lập. Dùng frontend `http://localhost:5173` và API proxy cùng hostname, chạy `npm run dev` (trên PowerShell có thể dùng `npm.cmd run dev`). Chỉ có dashboard và danh mục được gắn menu. Frontend này chưa được hợp nhất hoặc kiểm thử với `origin/frontend` của thành viên khác; schema role và catalog cũng chưa nằm trong migrations của nhánh backend. Cần hợp nhất và xác nhận với nhóm trước khi chạy trên MySQL thật.

Postman: lấy CSRF cookie, đăng nhập session, gửi Origin và X-XSRF-TOKEN. Tạo sản phẩm inactive, upload file, chọn primary, PATCH active; sau đó kiểm tra public detail. Chỉ dùng database test riêng và tài khoản test. Để nghiệm thu UI: đăng nhập admin/member thật, mở `/admin/categories`, thêm/sửa/ẩn/kích hoạt, refresh, kiểm tra console và màn hình nhỏ. Chưa có bằng chứng trình duyệt cho phiên hiện tại.
