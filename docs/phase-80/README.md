# Ngân hàng An Bình · Phase 80

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

Vào **Điện thoại → Ngân hàng**. Bấm chỉ đường hoặc đi bộ đến quầy và ATM cạnh Nhà mái ngói, gần Bắc Thành Center. Hai điểm mở cùng ứng dụng. Tất cả đơn vị tiền, lãi, phí và thời hạn bên dưới là quy tắc trò chơi.

Quầy và ATM An Bình

## 80.1–80.2 · Tiền và tài khoản

Hồ sơ cũ giữ nguyên ví và các giao dịch cũ. Khi giao dịch lần đầu, game tạo sổ trong driver_life.bank. Ba tài khoản Cá nhân, Hộ gia đình và Doanh nghiệp khởi tạo bằng 0. Chuyển tiền giữa ba tài khoản trong một hồ sơ, phải xác nhận người nhận và số tiền. Nộp/rút thay đổi cả ví và tài khoản tương ứng. Quỹ sinh hoạt, cọc thuê, sổ doanh nghiệp và hóa đơn gốc vẫn do các hệ thống trước quản lý. Chưa có chuyển khoản giữa hai người chơi.

## 80.3–80.5 · Tiết kiệm và vay

- Nộp vào Cá nhân trước. Chọn mục tiêu xe, nhà hoặc máy cày. Kỳ dài 60 giây, chọn 1, 2 hoặc 4 kỳ. Lãi đơn 1% mỗi kỳ cho từng khoản, làm tròn xuống khi đáo hạn. Rút trước hạn chỉ nhận gốc. Khi mở Ngân hàng, chế độ định kỳ chuyển số kỳ đến hạn mà số dư cho phép. Không truy thu sau đáo hạn.
- Hồ sơ khách dùng thời gian mở game và lưu mốc khi rời trang. Tài khoản dùng giờ máy chủ, tính cả thời gian vắng mặt. Đổi giờ thiết bị không làm tăng lãi. Các kỳ vay không tự trừ tiền và không phạt khi vắng mặt.
- Bốn phương án vay kết hợp trả trước 20% hoặc 40% với 3 hoặc 6 kỳ. Tổng nợ bằng gốc còn lại cộng 1% gốc cho mỗi kỳ. Làm tròn tiền từng kỳ lên, kỳ cuối lấy đúng phần còn lại. Trả sớm giữ tổng chi phí. Có thể xin giãn một lần khi thiếu tiền trong ví.
- Chỉ một khoản vay đang mở. VF 3 vào gara, không tự đổi xe đang lái. Nhà mái ngói vào danh sách nhà. Máy cày Đồng Nam miễn phí thuê, vẫn tính nhiên liệu và phí trả máy.

## 80.6–80.8 · Bảo hiểm và ca nghiệp vụ

Mỗi gói áp dụng một lần. Gói mở rộng tăng gấp đôi phí và trần, miễn tự trả. Hồ sơ chỉ nhận hóa đơn phát sinh từ thao tác game sau khi mua.

| Gói cơ bản | Phí | Tự trả | Trần | Nguồn chứng từ |
| --- | ---: | ---: | ---: | --- |
| Xe | 1.000 | 500 | 30.000 | Sửa xe, trừ phí điều xe. Không cộng dồn gói cứu hộ |
| Nhà | 700 | 500 | 20.000 | Sửa rò nước trong ca quản lý cho thuê |
| Sức khỏe | 200 | 200 | 3.000 | Thanh toán điều trị Hòa An |
| Vận chuyển | 60 | 100 | 200 | Phụ phí giao đường bộ của hợp tác xã |

Đính kèm số hóa đơn, chờ 5 giây rồi xem kết quả. Thiếu chứng từ có thể bổ sung và xét lại. Khoản trả bằng số tiền đủ điều kiện trừ mức tự trả, tối thiểu 0 và không quá trần. Giao dịch viên, tư vấn vay và giám định viên chỉ xem hồ sơ NPC được phân công. Sau 10 giây có thể quyết định, đúng nhận 500 ₫. Không tự xét yêu cầu cá nhân.

## 80.9–80.10 · Đối chiếu

Sổ tiền hiển thị dòng tiền của tối đa 20 giao dịch ví gần nhất, 40 biên lai ngân hàng và các nghĩa vụ sắp tới. Khi phản hồi online bị mất, giữ mã yêu cầu theo tài khoản, đọc lại hồ sơ khi kết nối và đối chiếu biên lai. Không tự gửi lại lệnh chuyển tiền.

Kiểm tra ngày 23/12/2026 tại http://localhost:5173/ bằng Chrome.

- tests/integration/bank80.mjs dùng hồ sơ khách riêng 20 triệu, đặt vị trí và góc camera tại ngân hàng, xuống xe và thử cả quầy lẫn ATM. Nộp 5.000, chuyển 1.000 sang Hộ gia đình, gửi 1.000, đổi giờ máy mô phỏng thêm 24 giờ và kiểm tra chưa đáo hạn. Tua đồng hồ chơi, tải lại rồi tất toán. Cá nhân còn 4.010. Vay VF 3, trả trước 7 triệu và trả một kỳ 9.613.334. Gói xe 1.000, sửa Xforce 14.000 gồm điều xe 10.000, bổ sung chứng từ nhận 3.500 và làm ca nhận 500. Ví cuối 3.370.666, nợ còn 19.226.666.
- tests/integration/bank-reconnect80.mjs dùng RPC mô phỏng đã ghi tiền nhưng mất phản hồi, bật tắt mạng Chrome. Khi kết nối lại, một yêu cầu nộp 1.000 được ghi đúng một lần. Không dùng tài khoản thật.
- tests/bank.test.js kiểm tra tài khoản, quyền, cọc, lãi, giãn kỳ, hóa đơn và lối đi. npm run test:db chạy trên PGlite, gồm gửi lặp cùng UUID không tăng phiên bản, không trả lãi hay bồi thường hai lần, chạy lại migration và dùng máy cày đã mua.
- Tài khoản cần [0119](../../supabase/migrations/202612230119_bank.sql) sau 0118. Kiểm tra kết quả cuối có found bằng true. Chưa áp dụng lên Supabase thật.
