# Bản 53 · Điều khiển và tài khoản

## Thiết bị lái

Vào **Cài đặt mô phỏng → Điều khiển → Thiết bị lái** khi xe đang đỗ.

- Tay cầm Xbox hoặc PlayStation dùng ánh xạ chuẩn của trình duyệt. Bấm một nút để nhận thiết bị, dùng cần trái để lái, RT/R2 để ga và LT/L2 để phanh. Trong thế giới mở, lực bóp cò điều chỉnh mức ga và phanh. Dùng bàn phím hoặc nút trên màn hình để nổ máy, chọn số và hạ phanh tay.
- Vô lăng cần xuất hiện trong Gamepad API. Chọn tên thiết bị rồi xoay vô lăng và nhấn từng bàn đạp để tìm trục. Với thiết bị không chuẩn, ga và phanh mặc định tắt. Chọn chiều trục sao cho thả bàn đạp hiện 0% và đạp hết hiện 100%. Nếu trục không tương thích, chọn Không dùng. Chưa hỗ trợ phản hồi lực.
- Điện thoại cần HTTPS và quyền chuyển động. Chọn **Nghiêng điện thoại**, giữ máy thẳng, bấm **Đặt lại tâm lái**. Khi xoay ngang, giữ tư thế lái thẳng để lấy tâm mới. Ga và phanh vẫn dùng nút cảm ứng.
- Vùng chết, độ nhạy, chiều lái và ánh xạ lưu theo mã thiết bị do trình duyệt cung cấp. Hai tay cầm cùng mã dùng chung thông số. Cảm biến cần bật lại khi vào chuyến mới.

## Phase 42.5.1 · Đăng nhập Facebook · Pending

18/12/2026 · Tạm dừng ở **Meta → Cài đặt ứng dụng → Thông tin cơ bản**. Đã tạo ứng dụng Thế Giới Tài Xế, chưa phát hành. Hai quyền `email` và `public_profile` đã sẵn sàng thử nghiệm. Giữ Facebook tắt mặc định.

Khi tiếp tục, kiểm tra lại SQL 062, URI chuyển hướng đã lưu và cấu hình Supabase trước khi thử OAuth. Meta báo còn thiếu biểu tượng 1024 × 1024, URL chính sách quyền riêng tư, hướng dẫn xóa dữ liệu và hạng mục. Trước khi phát hành, còn xác minh doanh nghiệp và xét duyệt ứng dụng.

### Các bước khi tiếp tục

1. Sau 061, chạy [SQL 062](../supabase/migrations/202612180062_facebook.sql) và [kiểm tra 062](sql/check-062.sql). Kết quả mong đợi là `062 | true`. Kiểm tra riêng **Authentication → Auth Hooks → Before User Created** đang dùng `public.truong_lai_validate_signup`.
2. Trong [Meta for Developers](https://developers.facebook.com/apps/), tạo ứng dụng Facebook Login, cấu hình quyền email và hồ sơ công khai. Dán URL callback lấy từ **Supabase → Authentication → Providers → Facebook** vào **Valid OAuth Redirect URIs** của Meta.
3. Bật Facebook trong Supabase, nhập App ID và App Secret tại đó. Bật **Manual Linking** để tài khoản đang đăng nhập có thể liên kết Facebook. Cho phép các URL quay về game trong **URL Configuration → Redirect URLs**. Game quay về đường dẫn hiện tại trên cùng tên miền. Chỉ cho phép các tên miền do bạn quản lý.
4. Đặt `VITE_SUPABASE_FACEBOOK_ENABLED=true` trong môi trường thử rồi build lại. Không đặt App Secret trong biến VITE. Thử với tài khoản được phép dùng ứng dụng Meta trước khi bật công khai trên Vercel.
5. Với người chơi cũ, đăng nhập như cũ rồi chọn **Tài khoản → Liên kết Facebook**. Kiểm tra UID, số dư, xe và nhà trước và sau khi đăng nhập lại. Hủy liên kết chỉ khi còn phương thức khác. Không tự gộp hai hồ sơ đã có UID khác nhau. Kiểm tra email thiếu, email trùng, hủy cấp quyền và trường hợp chỉ có Facebook.

Xem [hướng dẫn Facebook của Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-facebook) và [cơ chế liên kết danh tính](https://supabase.com/docs/guides/auth/auth-identity-linking).
