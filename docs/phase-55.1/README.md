# Phase 55.1 · Mặt đường nhựa

Corsa 6S đứng tại điểm xuất phát của tuyến `release-30` trong Khám phá. Ảnh chụp trên Chrome ngày 18/12/2026 ở mức Cao.

### Khô · 0%

![Hai vệt bánh trong mỗi làn ô tô](asphalt-high-dry.png)

### Đang mưa · 93%

![Phản chiếu cảnh phố và đèn hậu](asphalt-high-rain.png)

### Sau khi tạnh · 79%

![Vũng nước thu hẹp khi mặt đường khô dần](asphalt-high-drying.png)

## Phạm vi

- Vệt mòn theo tâm làn ô tô trên đường thường, cao tốc và trục lớn. Làn xe máy trên trục lớn có vệt hẹp. Hạt nhựa đường mờ dần theo khoảng cách.
- Độ ướt sẵn có trong mô phỏng điều khiển độ bóng và diện tích nước đọng. Nước tập trung ở vùng trũng giả lập và vệt bánh, giảm trên dốc. Giữ nguyên độ bám, phanh, va chạm và đường đất trên đỉnh Đèo Mây.
- Cao và Ultra có thể dùng lại ảnh sáu hướng của xe ở góc nhìn ngoài. Phản chiếu cảnh chỉ là gần đúng vì ảnh lấy tại xe. Khi chưa có đủ sáu mặt, trong khoang lái và ở mức Trung bình, mặt đường dùng ánh trời, đèn và màu xe mô phỏng. Mức Thấp và chế độ giảm chi tiết dùng màu và độ nhám theo độ ướt.

## Kiểm tra

Chạy `tests/integration/asphalt.mjs` trên Chrome với cửa sổ 1366 × 880. Kiểm tra độ ướt tăng khi mưa và giảm dần sau khi tạnh, chuyển sang tuyết rồi về mưa ở mức Cao, theo dõi lỗi WebGL. P95 là thời gian khung hình tại thời điểm chụp. Đây là mẫu ngắn khi xe đứng yên.

| Cấu hình | Khô | Mưa | Sau mưa |
|---|---:|---:|---:|
| Cao | 25 ms | 20 ms | 21 ms |
| Trung bình | 23 ms | 22 ms | 26 ms |
| Thấp, tiết kiệm pin | 50 ms | 51 ms | 51 ms |

Kiểm thử trong `tests/reflection.test.js` xác nhận mặt đường ngắt kết nối với ảnh phản chiếu trong lúc camera đang ghi ảnh và chỉ lấy mẫu sau khi đủ sáu mặt. Còn cần thử điện thoại thật và lái dài qua các đoạn chuyển dốc.
