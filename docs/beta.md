# Góp ý · 9.9.1

## Thử trên máy

Khi chạy Vite dev trên localhost, 127.0.0.1 hoặc [::1], nút **Thử biểu mẫu** dùng [khóa thử của Cloudflare](https://developers.cloudflare.com/turnstile/troubleshooting/testing/). Nội dung chỉ ở trên máy. Không cần thêm localhost vào widget thật. Thử gửi thật trên tên miền Vercel đã cấu hình.

## Cấu hình trước khi triển khai

1. Trong Cloudflare Turnstile, tạo widget Managed cho đúng tên miền chơi game. [Widget chỉ được tải khi người dùng đăng nhập mở biểu mẫu](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/). [Vercel xác minh token trên máy chủ](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) trước khi xác thực tài khoản qua Supabase.
2. Vào Vercel → Project → Settings → Environment Variables. Giữ VITE_SUPABASE_URL và VITE_SUPABASE_PUBLISHABLE_KEY. Thêm bốn biến dưới đây vào môi trường Production. Chỉ cấp khóa thử cho môi trường Preview.

| Biến | Giá trị |
| --- | --- |
| VITE_TURNSTILE_SITE_KEY | Site key công khai của widget |
| TURNSTILE_SECRET_KEY | Secret key của widget, chỉ máy chủ |
| TURNSTILE_HOSTNAME | Một tên miền chính xác, ví dụ game.example.com, bỏ https và dấu / |
| SUPABASE_SECRET_KEY | [Secret key Supabase](https://supabase.com/docs/guides/api/api-keys) dạng sb_secret_… của cùng dự án, chỉ máy chủ |

Không đặt tiền tố VITE_ cho hai khóa bí mật. Không đưa khóa vào Git, biểu mẫu hay ảnh chụp. Nếu thiếu cấu hình, vẫn có thể sao chép nội dung. Không gửi thẳng từ trình duyệt vào cơ sở dữ liệu.

3. Nếu chưa có 027, chạy [027](../supabase/migrations/202612150027_beta_feedback.sql) sau 026. Bật [Supabase Cron](https://supabase.com/docs/guides/cron/quickstart) rồi chạy [028](../supabase/migrations/202612150028_feedback_guard.sql) trong SQL Editor. Sau 028, bản cũ không gửi trực tiếp được nữa. Đừng chạy lại 027 riêng lẻ vì sẽ cấp lại quyền cũ. Nếu đã bật Cron sau 028, chạy lại 028. Kiểm tra tác vụ vdo-expire-feedback chạy hằng ngày lúc 19:15 UTC, xóa phản hồi quá 90 ngày. Nếu thiếu Cron, giới hạn gửi vẫn hoạt động nhưng chưa tự dọn.
4. Deploy lại trên Vercel. Trong sảnh, Hướng dẫn hoặc Cài đặt lái xe, chọn **Góp ý**. Thử gửi, kiểm tra mã ở [hộp phản hồi](sql/beta-inbox.sql), kiểm tra đếm ngược và sao chép khi chưa đăng nhập. Cùng một mã gửi lại chỉ ghi một lần. Chạy [kiểm tra quyền](sql/check-024.sql) và dùng [kiểm kê 028](sql/restore-028.sql) khi thử phục hồi.
5. Kiểm tra số bản dựng với /version.json. Thông báo cập nhật ở sảnh kiểm tra tối đa mỗi 10 phút, người chơi chủ động tải lại.

## Tạm ngừng và mở lại

Trong Supabase Table Editor, chọn schema vdo_private, bảng feedback_control, dòng id = 1. Tắt enabled để dừng ghi và bật lại để mở. Có thể dùng SQL Editor nếu trình chỉnh sửa bảng không hiện schema riêng.

```sql
update vdo_private.feedback_control set enabled=false where id=1;
```

Đổi false thành true để mở lại. Khi cần chặn sớm hơn, đặt FEEDBACK_PAUSED=1 ở Vercel và deploy lại. Bỏ biến rồi deploy để mở. Công tắc này từ chối trước khi gọi Turnstile và Supabase. Không tắt dịch vụ lưu tiến độ. Giới hạn 20 lượt/phút/IP trên từng instance chỉ là lớp phụ, không phải hạn mức chung toàn Vercel. Nếu lượng yêu cầu tăng đột biến, theo dõi thống kê và giới hạn riêng đường dẫn /api/feedback ở lớp mạng.

## Xử lý phản hồi

- Chỉ tài khoản đăng nhập được gửi, mỗi lần cách nhau 60 giây, tối đa 3 lần trong 60 phút và 10 lần mỗi ngày theo giờ Việt Nam. Toàn hệ thống nhận tối đa 500 phản hồi/ngày, mỗi phản hồi tối đa 1.000 ký tự. Bảng riêng liên kết ID tài khoản, tự xóa phản hồi khi xóa tài khoản. Chỉ quản trị viên đọc. Không công khai bản xuất hay đưa nội dung người chơi vào Git.
- Mã bản dựng luôn đi kèm. Phần tùy chọn hiển thị tên khu vực, loại điều khiển, kích thước màn hình, FPS đo trong 15 giây gần nhất nếu có và loại lỗi gần nhất của tab. Không tự tải lỗi lên. Không lấy nội dung lỗi, stack, URL, mã mời hay tin nhắn từ hệ thống. Văn bản người chơi tự nhập vẫn có thể chứa thông tin cá nhân.
- Xem 100 phản hồi mới nhất trong SQL Editor. Ưu tiên lỗi mất tiến độ, sai tiền, khóa đăng nhập hoặc kẹt chuyến. Ghi mã phản hồi, bản dựng, bước tái hiện, thiết bị, kết quả mong đợi và kết quả thử lại. Với lỗi dữ liệu, áp dụng [quy trình sự cố](van-hanh.md).
- Trước khi mở [10.0](phat-hanh-10.md) cần thử trên điện thoại thật và nhiều tài khoản, kiểm tra giao hàng, mua xe, Đoàn xe, phiên dài và đăng nhập lại. Chỉ mở phát hành khi không còn lỗi chặn và đã xác nhận phương án khôi phục.
