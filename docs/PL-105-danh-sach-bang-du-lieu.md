# PL-105 — Chốt danh sách bảng dữ liệu

Task `DB-01.01` trong backlog Jira yêu cầu **10 bảng nghiệp vụ** cho website bán đồng hồ. Danh sách gồm **8 bảng tương ứng với 8 thực thể CDM** và **2 bảng trung gian sinh từ quan hệ nhiều–nhiều**. Danh sách này là đầu vào cho PL-106 (CDM) và PL-107 (PDM và khóa ngoại).

| Bảng | Nguồn trong CDM | Dữ liệu lưu |
| --- | --- | --- |
| `users` | USER | Tài khoản Member và Admin. Guest mua hàng mà không cần bản ghi tài khoản. |
| `categories` | CATEGORY | Danh mục đồng hồ dùng để phân loại và lọc sản phẩm. |
| `brands` | BRAND | Thương hiệu của đồng hồ. |
| `products` | PRODUCT | Đồng hồ, SKU, thông số, giá hiện tại, tồn kho, danh mục và thương hiệu. |
| `product_images` | PRODUCT_IMAGE | Đường dẫn ảnh trên Laravel Storage, ảnh đại diện và thứ tự hiển thị của từng sản phẩm. |
| `carts` | CART | Giỏ hàng của Member. Giỏ Guest nằm ở frontend (`localStorage`). |
| `cart_items` | CART – PRODUCT | Sản phẩm và số lượng trong mỗi giỏ. Mỗi sản phẩm có một dòng trong cùng giỏ. |
| `orders` | ORDER | Mã đơn, thông tin nhận hàng tại thời điểm đặt, tổng tiền, trạng thái đơn và trạng thái thanh toán COD. Đơn Guest không có `user_id`. |
| `order_items` | ORDER – PRODUCT | Chi tiết từng mẫu đồng hồ trong đơn, gồm tên và SKU tại thời điểm mua, số lượng, đơn giá và thành tiền để giữ nguyên lịch sử khi catalog thay đổi. |
| `order_status_histories` | ORDER_STATUS_HISTORY | Mỗi lần chuyển trạng thái thành công, lưu trạng thái trước và sau, người thực hiện nếu có tài khoản, lý do và thời điểm. |

Hai quan hệ nhiều–nhiều cần giữ khi vẽ CDM:

- **CART – PRODUCT** có thuộc tính `quantity`. Khi chuyển sang PDM, quan hệ này tạo `cart_items`.
- **ORDER – PRODUCT** có `quantity`, `unit_price` và `subtotal`. Khi chuyển sang PDM, quan hệ này tạo `order_items`, nơi lưu thêm tên và SKU tại thời điểm mua.

`order_status_histories` là thực thể riêng, liên kết một–nhiều từ `orders`. Guest là người mua không có tài khoản nên không phát sinh bảng `guests` hoặc `customers` riêng. Các bảng hạ tầng Laravel như `migrations`, `sessions`, `cache` và `jobs` nằm ngoài danh sách 10 bảng nghiệp vụ.

Đối chiếu với tiêu chí PL-105, danh sách trên có đủ 10 tên bảng yêu cầu. Tệp PowerDesigner hiện có `Watch_Store_8_Entities_PowerDesigner_FIXED.cdm` cung cấp 8 tên thực thể và hai quan hệ nhiều–nhiều. Khi rà soát tệp ở PL-106, cần đối chiếu các thuộc tính cũ như `model_3d_url` và `public_id` với phạm vi hiện tại dùng ảnh từ Laravel Storage. Kiểu cột, khóa ngoại, index và quy tắc xóa thuộc PL-107.
