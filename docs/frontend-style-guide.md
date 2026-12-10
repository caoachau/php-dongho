# Style guide frontend PHP Đồng Hồ

Dùng bảng màu nền kem, chữ xanh than và điểm nhấn đồng cho UI kit. Giao diện dùng font sans-serif hệ thống, khoảng cách theo thang Tailwind và bố cục ưu tiên màn hình nhỏ. Các token màu nằm trong [theme Tailwind](../frontend/src/styles.css).

## Màu sắc

| Màu       | Mã hex    | Utility                    | Cách dùng                                                |
| --------- | --------- | -------------------------- | -------------------------------------------------------- |
| Nền kem   | `#F7F5F0` | `bg-canvas`                | Nền toàn trang                                           |
| Trắng     | `#FFFFFF` | `bg-white`, `text-white`   | Nền thẻ và chữ trên nút màu đồng                         |
| Xanh than | `#1C252E` | `text-ink`                 | Chữ nội dung và nhãn điều hướng                          |
| Đồng      | `#80501C` | `text-bronze`, `bg-bronze` | Tiêu đề, liên kết, nút chính và mục điều hướng đang chọn |

Dùng `border-ink/10` cho viền thẻ. Chữ trắng trên nền đồng có độ tương phản 6,81:1. Chữ xanh than trên nền kem có độ tương phản 14,24:1.

## Kiểu chữ

Dùng `font-sans` của Tailwind cho toàn trang. Stack ưu tiên font hệ thống và có Segoe UI, Roboto, Noto Sans cùng các font dự phòng. [Tài liệu font-family của Tailwind](https://tailwindcss.com/docs/font-family)

| Vai trò               | Kích thước                  | Utility                                         |
| --------------------- | --------------------------- | ----------------------------------------------- |
| Tiêu đề trang         | 30 px, từ `sm` là 36 px     | `text-3xl sm:text-4xl font-bold tracking-tight` |
| Tiêu đề mục           | 20 px                       | `text-xl font-semibold`                         |
| Nội dung              | 16 px, chiều cao dòng 26 px | `text-base leading-relaxed`                     |
| Nút và mục điều hướng | 16 px                       | `text-base font-medium`                         |

## Khoảng cách và bố cục

Thang khoảng cách dùng bước `0.25rem` (4 px ở cỡ chữ gốc 16 px).

| Thành phần                            | Utility          | Kích thước              |
| ------------------------------------- | ---------------- | ----------------------- |
| Khoảng cách giữa mục điều hướng       | `gap-2`          | 8 px                    |
| Khoảng cách từ tiêu đề đến đoạn mô tả | `mt-3`           | 12 px                   |
| Khoảng cách giữa các khối             | `mt-6`           | 24 px                   |
| Lề ngang của trang                    | `px-4 sm:px-8`   | 16 px, từ `sm` là 32 px |
| Lề dọc của trang                      | `py-12 sm:py-20` | 48 px, từ `sm` là 80 px |
| Lề trong của thẻ                      | `p-6 sm:p-10`    | 24 px, từ `sm` là 40 px |

Khối nội dung chính dùng `mx-auto max-w-3xl` để căn giữa với chiều rộng tối đa `48rem`. Dùng `rounded-2xl shadow-sm` cho thẻ và `rounded-lg` cho nút. Xem cách áp dụng trong [AppLayout](../frontend/src/layouts/AppLayout.jsx) và [PageIntro](../frontend/src/components/PageIntro.jsx).

## Breakpoint

Lớp cơ sở áp dụng trên mọi màn hình. Từ `sm`, tăng lề và cỡ tiêu đề theo bảng trên. Giữ các breakpoint mặc định của Tailwind cho các layout tiếp theo. [Tài liệu responsive của Tailwind](https://tailwindcss.com/docs/responsive-design)

| Tiền tố | Chiều rộng tối thiểu | Tương đương khi `1rem = 16px` |
| ------- | -------------------- | ----------------------------- |
| `sm`    | `40rem`              | 640 px                        |
| `md`    | `48rem`              | 768 px                        |
| `lg`    | `64rem`              | 1024 px                       |
| `xl`    | `80rem`              | 1280 px                       |
| `2xl`   | `96rem`              | 1536 px                       |

## Button, Input và Select

Các component trong [`components/ui`](../frontend/src/components/ui) dùng chung chiều cao tối thiểu 44 px, bo góc `rounded-lg` và viền focus màu đồng khi điều hướng bằng bàn phím.

- `Button` dùng nền đồng mặc định. `loading` đổi nhãn và tạm khóa thao tác. `error` dùng nền đỏ cho hành động thử lại sau lỗi.
- `Input` và `Select` nhận `label` hiển thị. Truyền thông báo qua `error` để hiện viền đỏ và liên kết nội dung lỗi với trường. `loading` hiển thị chỉ báo tải cạnh nhãn và khóa trường.
- `disabled` khóa thao tác và làm dịu màu của cả ba component. Trang chủ và trang quản trị dùng chung bộ điều khiển tìm, sắp xếp và tải lại danh sách sản phẩm.

Khi chạy `npm run dev`, mở `/ui-kit` và đổi **Trạng thái mẫu** để kiểm tra trực tiếp cả bốn trạng thái, gồm thông báo lỗi của từng trường và nút bị khóa.

## ProductCard và Badge

- `ProductCard` hiển thị ảnh vuông, tên, giá VND và liên kết chi tiết khi truyền `to`. Khi thiếu ảnh hoặc ảnh tải lỗi, thẻ hiển thị **Chưa có ảnh**.
- `Badge` dùng màu xanh lá cho **Còn hàng** và đỏ cho **Hết hàng**. Thẻ dựa vào số lượng `stock` và chỉ hiện badge khi có dữ liệu tồn kho hợp lệ.
- Danh sách dùng một cột trên mobile, hai cột từ `sm` và ba cột từ `lg`. Mở `/ui-kit` khi chạy Vite để xem hai trạng thái tồn kho với dữ liệu mẫu.
