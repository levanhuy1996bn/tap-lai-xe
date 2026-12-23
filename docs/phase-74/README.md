# Hòa An · Phase 74 · 23/12/2026

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

## Từ bản đồ tới quầy

Bệnh viện Hòa An mở cả ngày. Trong Điện thoại → Bệnh viện, chọn GPS. Đi bộ tới lối khách A, làn cấp cứu B hoặc quầy giữa rồi nhấn F. Sáu phòng có mô hình 3D xem theo từng khu trong bảng bệnh viện. Dấu ● chỉ nơi đang xử lý hồ sơ. Chọn tên phòng để xem trước, không bỏ qua thủ tục.

## Luồng xử lý

- Khách đặt lịch → xác nhận hoặc đổi giờ → lấy số → chờ hai khách mô phỏng → phòng khám → quầy thuốc → trả phí 1.600 ₫ → hẹn lại nếu cần. Rời hàng trả số. Lượt chưa dùng hết hiệu lực sau 60 giây kể từ khi được gọi.
- Điện thoại → Cứu hộ → Cấp cứu hoặc Bệnh viện → Gọi xe. Xe tìm tới hiện trường và đưa khách vào lối B trên sơ đồ mô phỏng → chờ giường → lưu bệnh → trả giường → nhận gói → thanh toán 3.000 ₫. Hai giường NPC lần lượt trống sau 18 và 30 giây tính từ cuộc gọi. Hàng chờ, giường và kho thuộc từng hồ sơ.
- Người lái dùng hợp đồng cứu thương Phase 47 với GPS, cáng, đón và giao khách như trước. Mã hợp đồng đã giao được chuyển sang lượt cấp cứu tiếp theo tại Hòa An. Cuộc gọi cá nhân dùng xe mô phỏng riêng.
- Lễ tân phân phòng → điều dưỡng quản lý giường → bác sĩ chọn hoạt động theo kịch bản → dược sĩ soạn gói, đối chiếu và hoàn kho. Chọn **Nhận bàn giao** để tiếp tục cùng mã, hoặc chọn ca mới để thay hồ sơ chờ. Ca hoàn tất từ 8 giây được 2.500 ₫, bàn giao sớm không lương. Có thể tạm dừng, tải lại và nối ca.
- Mức mệt tăng theo thời gian làm nhiệm vụ sau khi đón khách hoặc bắt đầu ca. Nghỉ 8 giây giữ nhiệm vụ, thời hạn giao hàng vẫn chạy. Lịch sử riêng của hồ sơ lưu 20 hóa đơn gần nhất với mã HA- và UUID lượt khám. Hồ sơ khách lưu tại trình duyệt.

## Kiểm tra

Với Vite tại localhost:5173, chạy `node tests/integration/hospital74.mjs` và `node tests/integration/hospital-access74.mjs`. Chrome dùng hồ sơ khách, tua đồng hồ chờ và đặt nhân vật tại hai cửa để kiểm tra phím F. Thử ngắt mạng khi tạm dừng ca rồi kết nối, tải lại, chuyển đủ bốn vai và đóng điện thoại. Ví từ 20.000 ₫ còn 15.400 ₫ sau hai hóa đơn, đạt 25.400 ₫ sau bốn ca.

Tài khoản cần [0113](../../supabase/migrations/202612230113_hospital.sql) sau 0112. PGlite đã thử chạy migration hai lần, chặn nhận giường sớm, sai phiếu, trả lương lặp và gửi lại thanh toán. Chưa triển khai hay thử mất mạng với tài khoản Supabase thật.
