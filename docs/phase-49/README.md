# Phase 49 · Công ty vận tải trong Đoàn xe

## Chơi cùng bạn

1. Trong **Đoàn xe**, chọn xe trước khi vào phòng. Với cứu hộ, một người chọn xe kéo và người kia chọn cứu hộ sàn trượt. Với thi công, chọn máy xúc và xe lu.
2. Trưởng đoàn tạo phòng và gửi liên kết **Mời bạn**. Khi cả nhóm đã vào, mở bảng đoàn, đặt tên công ty và bấm **Thành lập**.
3. Trưởng đoàn bấm **Mời thuê** cạnh tên tài xế. Người nhận chọn **Nhận việc** hoặc **Từ chối**. Có thể nghỉ việc hoặc thu hồi lời mời giữa các chuyến.
4. Các tài xế tham gia cùng dừng trong 120 m quanh trưởng đoàn, bấm **Sẵn sàng** sau khi nhận việc. Trưởng đoàn chọn hợp đồng trong bảng công ty. Tài xế ngoài công ty cần bỏ sẵn sàng.
5. Theo GPS đến đích. Mỗi xe phải đi ít nhất 400 m và dừng cách đích dưới 12 m. Đến lượt mình, bật thiết bị bằng **U** hoặc nút trên màn hình rồi xác nhận thao tác trong bảng đoàn. Đợi tất cả tài xế dừng trong vùng đích.

| Hợp đồng | Bước đầu | Bước tiếp theo |
|---|---|---|
| Vận tải | Cùng giao hàng tại điểm có kiện hàng | Chờ đủ đội |
| Cứu hộ | Xe kéo tời xe hỏng | Xe sàn trượt đưa xe lên sàn |
| Thi công | Máy xúc dọn đất | Xe lu hoàn thiện nền |

![Xe kéo và xe sàn trượt tại hiện trường](rescue49.png)

![Máy xúc và xe lu tại công trường](site49.png)

## Phạm vi và thưởng

Công ty tồn tại trong phòng tối đa bốn người và kết thúc khi trưởng đoàn rời phòng. Hợp đồng dùng cơ chế thưởng giao hàng chung, chia đều trực tiếp cho từng tài xế đăng nhập. Nếu có khách trong đội tham gia, chuyến chạy thử không có thưởng. Giữa hai lần nhận thưởng cần cách nhau 10 phút. Chưa có quỹ riêng, lương định kỳ hay hợp đồng lao động xuyên phòng.

23 mẫu xe chuyên dụng bốn bánh và xe máy công trình trong danh mục SPECIAL_VEHICLES dùng chung kênh vị trí. Thiết bị chỉ gửi thêm cờ khi bật, đồng đội dựng chuyển động tại máy. Máy chủ xác nhận từng bước theo xe, vị trí, quãng đường, trạng thái thiết bị và lượt. Hiện trường dùng một khối hình học gộp thay đổi theo bước. Xe hỏng được mô phỏng theo trạng thái, chưa mô phỏng lực căng cáp giữa các máy.

## Kiểm tra và phát hành

- Áp dụng 202612180064_convoy_company.sql sau migration 063 trước khi phát hành giao diện mới. Kiểm thử SQL chạy trên PGlite bằng `node tests/integration/career-pg.mjs`.
- Với Vite chạy tại địa chỉ trong biến VDO_URL, chạy `node tests/integration/beta-convoy.mjs --company` cho cứu hộ, thêm tùy chọn `--site` thay cho `--company` để thử thi công. Chạy không tùy chọn để kiểm tra tính năng đoàn xe cũ.
- Ảnh và thử nghiệm dùng hai trang Chrome với tài khoản giả lập, PostgreSQL cục bộ và BroadcastChannel. Kịch bản đặt xe gần đích, mô phỏng quãng đường và thời gian, sau đó dùng điều khiển thiết bị, nút xác nhận và kiểm tra giao dịch của cả hai người. Chưa kiểm tra độ trễ qua Internet hoặc điện thoại thật.
