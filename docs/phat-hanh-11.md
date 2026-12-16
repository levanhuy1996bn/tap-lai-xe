# Vietnam Driving Online 11.0.0

Đây là bản ứng viên chạy trên Vercel và Supabase với cơ sở dữ liệu đến migration 029. Từ 10.0.0 lên 11.0.0 không cần chạy thêm SQL hoặc khai báo biến môi trường mới. Các ô trang phục và mục tiêu mua xe chỉ lưu trên trình duyệt theo hồ sơ.

## Trước khi đưa lên Vercel

Chạy kiểm tra trong thư mục dự án, giữ nguyên mã nguồn trong khi Vite đang thử giao diện.

```sh
source "$HOME/.bash_profile"
CHROME_CHANNEL=chrome npm run release:check
git diff --check
```

Đối chiếu phiên bản trên Sổ tay hoạt động với ba số đầu của mã bản dựng. Đối chiếu toàn bộ mã trong Góp ý với `/version.json` của cùng deployment. Mỗi lần build tạo một mã khác nhau.

## Kiểm tra trên bản xem trước

- **Đoàn xe** — Dùng hai tài khoản thử cùng vào một phòng. Chọn GPS tới xe rồi để trưởng đoàn chọn Tập kết tại xe tôi. Kiểm tra cả hai nhận cùng điểm hẹn và tin nhắn nhanh. Cùng dừng trong 120 m, chọn Sẵn sàng, bắt đầu phượt và dừng trong bán kính dưới 12 m ở mỗi chặng. Kiểm tra mất kết nối, trở lại phòng và hủy chuyến.
- **Giao hàng nhóm** — Đối chiếu thưởng theo số tài xế tham gia với sổ cái. Chuyến có khách chưa đăng nhập trong nhóm tài xế không được tính thưởng. Không tính hành khách vào số tài xế. Thử lại trong thời gian chờ 10 phút để kiểm tra không ghi lặp.
- **Nghề nghiệp** — Thử lọc đơn, nhận việc rồi tải lại. Kiểm tra chuyến đang làm vẫn xuất hiện. Chọn mục tiêu ở gara rồi mở bảng việc. Thử lưu một phần bản phối và kiểm tra lại sau đăng nhập.
- **Điện thoại thật** — Kiểm tra Hướng dẫn, Sổ tay, tủ đồ, sân thể thao và bảng đoàn ở cả hai hướng màn hình. Thử với thanh địa chỉ đang mở. Đo phiên lái liên tục ít nhất 20 phút trên Android và iPhone.
- **Cập nhật** — Trở về sảnh khi mất mạng, sau đó kết nối lại. Nếu có bản mới, kiểm tra thông báo trong Góp ý. Chỉ tải lại khi người chơi chủ động chọn.

Giữ nguyên [các bước đối soát SQL, kiểm tra dịch vụ, theo dõi và quay lui](phat-hanh-10.md). Chưa đưa bản xem trước lên production nếu còn lỗi chặn điều khiển, mất dữ liệu, sai tiền hoặc văng game lặp lại.
