# Rà soát Backend ba Sprint

Rà soát mã trên nhánh `backend` ngày 12/12/2026. Ký hiệu: **Đạt** là test tương ứng đã chạy; **Một phần** còn phụ thuộc hoặc chưa nghiệm thu; **Chặn** là không thể kiểm thử đầy đủ vì module/schema chưa có. Kết quả test là trên SQLite riêng, không đại diện cho nghiệm thu MySQL hay React. Các mã nghiệp vụ không có trong yêu cầu hiện có được ghi “chưa xác nhận”.

| Jira | Công việc / mã | Tiêu chí | File và test liên quan | Kết quả và phần còn thiếu | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| PL-56 | CORS / chưa xác nhận | Frontend gọi health | config/cors.php; ApiHealthTest | Preflight test đạt; UI thực tế cần kiểm lại | Một phần |
| PL-57 | Kiến trúc / BE-01.03 | Endpoint ví dụ | HealthController, HealthService, HealthRequest, HealthResource; ApiHealthTest | Health và validation được test | Đạt |
| PL-58 | Exception / BE-01.04 | 404/422/500 JSON | bootstrap/app.php; ApiHealthTest | Test mô phỏng và status đạt | Đạt |
| PL-59 | API contract / BE-01.05 | FE/BE cùng field | docs/API_CONTRACT.md | Cần frontend xác nhận hợp đồng | Một phần |
| PL-60 | User hash / BE-02.01 | Không lộ password | User.php, UserResource; UserSecurityTest | Test hash/ẩn đạt; schema mở rộng chưa merge | Một phần |
| PL-61 | Sanctum / BE-02.02 | Guest 401 | bootstrap/app.php, RequireSpaSession; AuthenticationTest | Test session/401 đạt | Đạt |
| PL-62 | Register / BE-02.03 | Không tự gán admin | AuthController, AuthService, RegisterRequest; AuthenticationTest | Test đạt; cần schema role thật | Một phần |
| PL-63 | Login/logout / BE-02.04 | Logout có hiệu lực | AuthController; AuthenticationTest | Session cũ bị từ chối trong test | Đạt |
| PL-64 | Profile / BE-02.05 | Không sửa user khác | ProfileController, UpdateProfileRequest; AuthenticationTest | Test user A/B đạt; trường mở rộng chờ DB | Một phần |
| PL-65 | Test auth / BE-02.06 | Test cơ bản pass | AuthenticationTest | Các ca auth trong suite | Đạt |
| PL-66 | Admin / BE-03.01 | Guest 401/member 403 | AppServiceProvider, routes/api.php; AuthorizationTest | Gate test đạt; role migration chưa merge | Một phần |
| PL-67 | Ownership / BE-03.02 | Không lộ tài nguyên | ProfileController; AuthenticationTest | Profile có test; cart/orders chưa có | Chặn |
| PL-68 | Lỗi API / BE-03.03 | React hiển thị lỗi | bootstrap/app.php; ApiHealthTest | Backend JSON có test; React chưa xác nhận | Một phần |
| PL-69 | Rate limit / BE-03.04 | Vượt ngưỡng bị chặn | AppServiceProvider; AuthenticationTest | Login đã test; guest lookup/cancel chưa có route | Một phần |
| PL-70 | Category rules / BE-04.01 | Slug unique | Category, StoreCategoryRequest, UpdateCategoryRequest; CategoryValidationTest | Validation test đạt; schema nhóm chưa merge | Một phần |
| PL-71 | Public categories / BE-04.02 | Frontend lấy danh mục | CategoryController, CategoryService; CatalogApiTest | Public test đạt; React/DB thật chưa nghiệm thu | Một phần |
| PL-72 | Admin category / BE-04.03 | Ẩn an toàn | CategoryController, CategoryService; CatalogApiTest | Test product tham chiếu đạt; lịch sử order chưa có | Một phần |
| PL-73 | Test category / BE-04.04 | Test CRUD pass | CatalogApiTest, CategoryValidationTest | Test liên quan chạy trên SQLite; order/MySQL chưa xác nhận | Một phần |
| PL-74 | Brand rules / BE-05.01 | Slug unique | Brand, StoreBrandRequest, UpdateBrandRequest; CatalogValidationTest | Validation test đạt; migration MySQL chưa merge | Một phần |
| PL-75 | Public brands / BE-05.02 | Bộ lọc dữ liệu thật | BrandController, BrandService; CatalogApiTest | Backend test đạt; React chưa nghiệm thu | Một phần |
| PL-76 | Admin brands / BE-05.03 | Không xóa cứng dữ liệu liên quan | BrandController, BrandService; CatalogApiTest | Test ẩn giữ product; order/schema thật chưa kiểm | Một phần |
| PL-77 | Test brand / BE-05.04 | Category/brand test pass | CatalogApiTest, CatalogValidationTest | Test backend SQLite; order/MySQL chưa xác nhận | Một phần |
| PL-78 | Product rules / BE-06.01 | SKU/slug unique | Product, StoreProductRequest, UpdateProductRequest; CatalogValidationTest | Test validation đạt; schema MySQL chờ merge | Một phần |
| PL-79 | Public products / BE-06.02 | React hiển thị 10+ | ProductController, ProductService; CatalogApiTest | API test 12 mẫu; React chưa nghiệm thu | Một phần |
| PL-80 | Search/filter / BE-06.03 | Kết hợp phân trang | ProductIndexRequest, ProductService; CatalogApiTest | Query và pagination có test; React/MySQL chưa xác nhận | Một phần |
| PL-81 | Product detail / BE-06.04 | Không lộ inactive | ProductDetailResource, ProductService; CatalogApiTest | 404 inactive/thiếu và ảnh có test; React chưa xác nhận | Một phần |
| PL-84 | Public storage / BE-07.01 | Ảnh truy cập qua URL | config/filesystems.php, public/storage | Junction tạo đúng; ảnh PNG test HTTP 200 image/png; React chưa xác nhận | Một phần |
| PL-85 | Upload ảnh / BE-07.02 | Từ chối file lỗi | ProductImageController, UploadProductImagesRequest, ProductImageService; CatalogApiTest | Validation/rollback test; MySQL đồng thời và HTTP thật chưa nghiệm thu | Một phần |

Các migration catalog và role nằm trên `origin/database`, chưa hợp nhất vào nhánh đang làm. Frontend nhánh `origin/frontend` gọi auth khác URL hiện tại. Cart/order thuộc thành viên khác. Không có bằng chứng cho phép đánh dấu các phụ thuộc này hoàn thành.

## Comment Jira đề xuất

- **PL-56:** CORS preflight có test đạt; cần kiểm tra lại từ giao diện React.
- **PL-57:** Health dùng Controller, Service, Request và Resource; test health/validation đạt.
- **PL-58:** Lỗi API trả JSON; test 404, 422 và 500 mô phỏng đạt.
- **PL-59:** Contract đã cập nhật; chờ frontend xác nhận các field và luồng tích hợp.
- **PL-60:** Hash và ẩn password đã test; chờ schema user mở rộng của nhóm.
- **PL-61:** Sanctum session và CSRF đã cấu hình; test 401 đạt.
- **PL-62:** Đăng ký đã test chống tự gán admin; cần kiểm thử sau khi hợp nhất role.
- **PL-63:** Login/logout đã test, session cũ bị từ chối.
- **PL-64:** Profile chỉ sửa user hiện tại; chờ các trường schema mở rộng.
- **PL-65:** Test auth cơ bản chạy trong suite.
- **PL-66:** Gate admin có test 401/403; chờ role schema thực tế.
- **PL-67:** Profile đã kiểm tra ownership; cart và orders chưa có để nghiệm thu.
- **PL-68:** Backend trả lỗi JSON; chưa xác nhận hiển thị React.
- **PL-69:** Login limiter có test; guest lookup/cancel chờ route tương ứng.
- **PL-70:** Category rules và slug unique đã test; chờ schema MySQL.
- **PL-71:** Public category active có test; chờ tích hợp React và database nhóm.
- **PL-72:** Admin category có test ẩn an toàn với product; chưa xác nhận order.
- **PL-73:** Category validation, quyền, slug và status có test SQLite; chưa kiểm thử lịch sử order/MySQL.
- **PL-74:** Brand model và validation có test; chờ migration nhóm.
- **PL-75:** Brand public active có test; chưa nghiệm thu bộ lọc React.
- **PL-76:** Admin brand xem/tạo/sửa/ẩn có test; giữ product, chờ xác nhận order.
- **PL-77:** Test brand/category chạy cùng suite; MySQL và order chưa được nghiệm thu.
- **PL-78:** Product rules SKU, slug, giá, stock và quan hệ có test; chờ MySQL.
- **PL-79:** List/pagination có test với 12 mẫu; chưa xác nhận React hiển thị.
- **PL-80:** Search/filter/sort kết hợp pagination có test; chưa nghiệm thu React/MySQL.
- **PL-81:** Detail chỉ trả sản phẩm public; ẩn/thiếu cùng 404, có test ảnh; React chưa nghiệm thu.
- **PL-84:** Đã tạo junction và kiểm thử ảnh PNG HTTP 200; React chưa xác nhận.
- **PL-85:** Upload admin có test MIME, giới hạn và dọn file khi DB lỗi; chờ MySQL đồng thời và upload HTTP thật.

## Sprint 4 — bổ sung 6 task

| Jira | Công việc / mã | Tiêu chí | File và test | Kết quả / còn thiếu | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| PL-82 | Admin product / BE-06.05 | Quản lý bằng admin, giữ order | AdminProductController, ProductService; CatalogApiTest | CRUD logic, active/ảnh và quyền test SQLite; order và MySQL chưa kiểm | Một phần |
| PL-83 | Test product / BE-06.06 | Không lỗi P0 trong catalog | CatalogApiTest, CatalogValidationTest | Test phạm vi hiện có đạt; không khẳng định không còn P0, chờ MySQL/order | Một phần |
| PL-86 | Quản lý ảnh / BE-07.03 | Một ảnh chính cho sản phẩm public | ProductImageController, ProductImageService; CatalogApiTest | Primary/reorder/delete test SQLite; cần audit dữ liệu cũ và kiểm thử đồng thời MySQL | Một phần |
| PL-87 | Đồng nhất file/DB / BE-07.04 | Ảnh xóa không còn liên kết sai | ProductImageService, routes/console.php; CatalogApiTest | Test xóa, file dùng chung, file mất và giả lập delete lỗi; chờ kiểm thử filesystem/MySQL thật | Một phần |
| PL-88 | Admin layout / BE-08.01 | Member không truy cập menu | frontend/src/AdminApp.jsx, UserResource | Code và build/lint; chưa kiểm thử trình duyệt hoặc tích hợp frontend nhóm | Một phần |
| PL-89 | Category UI / BE-08.02 | Thao tác qua Laravel API | frontend/src/AdminApp.jsx, CategoryController | Code gọi API thật; chưa kiểm thử trình duyệt/MySQL | Một phần |

Comment Jira: PL-82 đã có admin API và test quyền/validation; chờ order/MySQL. PL-83 đã test catalog; còn phạm vi chưa kiểm nên không khẳng định hết P0. PL-86 đã có API primary/reorder/delete; chờ kiểm thử đồng thời và dữ liệu cũ. PL-87 đã test lỗi xóa file và có lệnh retry thủ công; chờ môi trường thật. PL-88 đã có layout/guard lấy role từ API; chờ chạy thử trình duyệt và tích hợp frontend nhóm. PL-89 đã có UI gọi API category; chờ nghiệm thu với MySQL và admin thật.
