# Beta 9.9 · Mở thử nghiệm

## Triển khai

1. Xác nhận dự án đã áp dụng 026 và có bản sao lưu phù hợp. Chạy [027](../supabase/migrations/202612150027_beta_feedback.sql) trong SQL Editor trước khi triển khai client mới. Không thêm khóa hay biến môi trường.
2. Triển khai mã lên Vercel. Kiểm tra phiên bản trong biểu mẫu khớp với trường build của /version.json. Tab sảnh đang mở kiểm tra khi về sảnh hoặc hiện lại tab, tối đa một lần mỗi 10 phút khi có mạng. Khi có bản khác, người chơi tự chọn tải lại từ sảnh. Không tự tải lại khi lái.
3. Kiểm tra tài khoản thử trên bản triển khai. Mở Beta · Góp ý ở sảnh, Hướng dẫn hoặc Cài đặt lái xe. Gửi một lần có và một lần không kèm thông tin kỹ thuật. Đối chiếu mã bằng [hộp phản hồi](sql/beta-inbox.sql). Kiểm tra chế độ khách chỉ sao chép. Nếu thiếu 027, biểu mẫu cho thử lại hoặc sao chép.
4. Kiểm tra lại [quyền và sổ cái](sql/check-024.sql). Từ 027 dùng [kiểm kê 25 nhóm](sql/restore-027.sql) khi diễn tập khôi phục.

## Xử lý phản hồi

- Chỉ tài khoản đăng nhập được gửi, tối đa 5 phản hồi mỗi giờ. Bảng riêng liên kết ID tài khoản, tự xóa phản hồi khi xóa tài khoản. Chỉ quản trị viên đọc. Không công khai bản xuất hay đưa nội dung người chơi vào Git.
- Mã bản dựng luôn đi kèm. Phần tùy chọn hiển thị tên khu vực, loại điều khiển, kích thước màn hình, FPS đo trong 15 giây gần nhất nếu có và loại lỗi gần nhất của tab. Không tự tải lỗi lên. Không lấy nội dung lỗi, stack, URL, mã mời hay tin nhắn từ hệ thống. Văn bản người chơi tự nhập vẫn có thể chứa thông tin cá nhân.
- Xem 100 phản hồi mới nhất trong SQL Editor. Ưu tiên lỗi mất tiến độ, sai tiền, khóa đăng nhập hoặc kẹt chuyến. Ghi mã phản hồi, bản dựng, bước tái hiện, thiết bị, kết quả mong đợi và kết quả thử lại. Với lỗi dữ liệu, áp dụng [quy trình sự cố](van-hanh.md).
- Trước 10.0 cần thử trên điện thoại thật và nhiều tài khoản, kiểm tra giao hàng, mua xe, Đoàn xe, phiên dài và đăng nhập lại. Chỉ mở phát hành khi không còn lỗi chặn và đã xác nhận phương án khôi phục.
