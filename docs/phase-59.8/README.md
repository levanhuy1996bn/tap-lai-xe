# Phase 59.8 · Hiệu năng, camera và âm thanh

Mở **Cài đặt mô phỏng → Hiển thị và âm thanh → Trang trí Giáng sinh** để bật hoặc tắt trang trí thành phố, nhà thờ, trang phục NPC theo mùa và nhạc quảng trường. Lựa chọn được lưu trên trình duyệt, mặc định bật. Nhà thờ, lịch lễ, chuông và giọng giảng vẫn hoạt động.

## Đo ngày 21/12/2026

Chrome chạy trên máy tính, bản phát triển cục bộ. Dùng khung nhìn cảm ứng 844 × 390 ở chất lượng thấp và khung nhìn 1280 × 720 ở chất lượng trung bình. Độ phân giải tự điều chỉnh được bật. Mỗi mẫu kéo dài 6,5 giây. Cảnh di chuyển mô phỏng vị trí xe và đổi hướng trên quãng 75 m ở Hồ Sen, không đo một chuyến lái thực tế.

| Cảnh | Cảm ứng mô phỏng | Máy tính |
| --- | ---: | ---: |
| Trước thay đổi, đứng yên, bật trang trí | 60,0 FPS | 60,0 FPS |
| Đứng yên, bật trang trí | 60,0 FPS | 60,0 FPS |
| Đứng yên, tắt trang trí | 60,1 FPS | 60,0 FPS |
| Di chuyển và đổi hướng, bật trang trí | 60,1 FPS | 60,1 FPS |

Thời gian giữa hai khung hình ở phân vị 95 là 18 ms cho các mẫu trên. Chênh lệch 0,1 FPS là sai số lấy mẫu. Các phép đo chưa cho thấy mức tăng FPS và chưa đánh giá nhiệt độ, pin hay hiệu năng GPU của điện thoại thật.

Chạy lại bằng `source "$HOME/.bash_profile" && CHROME_CHANNEL=chrome node tests/integration/season-performance.mjs`. Tránh chạy đồng thời các bài đo đồ họa khác.

## Thay đổi

- Tìm nhà theo ô gần người chơi, cập nhật phần dữ liệu đèn đang sử dụng. Giới hạn đèn đường, mái nhà và công viên lần lượt là 15.000, 5.000 hoặc 3.000 điểm theo mức chi tiết. Giảm vùng sáng, mật độ tuyết và tần suất cập nhật gương phụ khi cần.
- Vuốt trên vùng cảnh lái xe để xoay camera. Khi đi bộ, camera kiểm tra đường nhìn với tường và xe, thu vào ngay khi gặp vật cản, lùi ra dần khi đường nhìn thông thoáng.
- Chỉ tạo tiếng vang khi cần phát giọng. Khi mở menu, tạm giữ âm thanh của phòng hiện tại và tối đa hai đoạn gần nhất để tiếp tục phát theo giờ trong game. Rời khu vực sẽ giải phóng bộ nhớ đệm.
