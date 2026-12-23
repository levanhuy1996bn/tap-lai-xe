# Đợt 3 · Taxi, chuông báo trạm và cầu Hồ Sen

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

Ngày 23/12/2026. Bảng rà soát chưa đánh số đợt 3. Phạm vi chọn từ các mục còn mở ở Phase 65–68.

## Tải lại cuốc xe

Chrome 159.0.8154.113 tại http://localhost:5173/ đã chạy taxi vẫy bên đường và xe ôm đặt qua điện thoại bằng hồ sơ khách. Mỗi cuốc đổi đích tới Kho công nghiệp, tải lại khi đang đi, yêu cầu dừng, xuống bên phải, tải lại trước và sau thanh toán rồi đánh giá 4 sao. Số dư giảm đúng một lần. Lượt đầu phát hiện thiếu xe đạp đã dựng khi khôi phục, khiến màn hình không đọc được tốc độ. Sau khi dựng lại xe từ mẫu trong hồ sơ, cả hai kịch bản đạt.

Dữ liệu tạm lưu khi trang phát pagehide, dùng sessionStorage tách theo tài khoản trong cùng tab. Không lưu số dư. Không bảo đảm khôi phục nếu tiến trình bị tắt đột ngột, trình duyệt chặn lưu trữ hoặc người chơi đổi thiết bị. Đã kiểm tra tách tài khoản và từ chối phiên bản hồ sơ cũ bằng kiểm thử tự động. Chưa thử cuốc taxi trả tiền trên tài khoản thật.

## Thông báo

Bài trip-schedule kiểm tra xe khách ở sân A và trạm nghỉ. Bài river-bus kiểm tra buýt sông nhiều chặng và chuyển tuyến. Cả hai xác nhận có dòng trạng thái, tắt rồi bật lại chuông và ghi mẫu từ nhánh Web Audio nối tới đầu ra Chrome. Đã nghe lại [chuông xe khách](coach.wav) và [chuông buýt sông](river.wav). Mỗi mẫu dài 0,512 giây ở 48 kHz, có tiếng chuông ngắn và không có giọng đọc. Chưa đo âm lượng loa vật lý.

## Đoạn nối Hồ Sen

Ảnh từ bờ phía tây cho thấy mặt nước dưới cầu nối với sông chính. Hai trụ kéo xuống đáy, kè hai bên cửa luồng. Đoạn giữa hai trụ rộng 18,5 m. Mực nước danh định −0,62 m, đáy −2 m, độ sâu 1,38 m và tĩnh không 4,08 m. Đã lấy mẫu mỗi 0,25 m từ z = 390 đến 411. Mặt đường trên cầu vẫn đi được theo kiểm tra độ cao và va chạm. Chrome kiểm tra đi bộ ra sàn chờ, xem giờ và quay lại cả hai bờ. Không mở tuyến tàu qua cầu.

## Kiểm tra

- npm test đạt 1.410/1.410. Chạy riêng 17 bài taxi, bến, phà và đò sau khi tinh chỉnh, tất cả đều đạt.
- npm run build thành công, có cảnh báo gói lớn hơn 500 kB.
- Chrome chạy taxi-ride hai chế độ, trip-schedule, river-bus và river-piers. Không thay đổi cơ sở dữ liệu.
