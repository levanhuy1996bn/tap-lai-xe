# Phase 54 · Nội thất và gương

Trong Khám phá, nhấn **X** đến góc **Khoang lái**. Bật gương trong cài đặt để xem hai bên sườn xe và đường phía sau. Chuyển sang [Ghế lái](corsa-6s-driver.png) để xem gương lớn hơn. Trong Showroom có thể xem trước nội thất, còn hình ảnh gương trực tiếp dùng cảnh khi lái xe.

| Xe | Thiết kế |
|---|---|
| [Corsa 6S](corsa-6s-cabin.png) | Dải vòng tua ngang, màn hình dẫn đường rộng, viền xanh |
| [Falco R](falco-r-cabin.png) | Vô lăng dẹt, hai cung đèn, màn hình dọc nghiêng về người lái |
| [Strale 82](strale-82-cabin.png) | Da nâu, vô lăng bốn chấu, hai cung vòng tua và tốc độ |
| [BMW 330i](bmw-330i-cabin.png) | Màn hình ngang liền khối, thêm số vòng tua và chỉnh vị trí vô lăng |
| [Mercedes GLC](mercedes-glc-cabin.png) | Màn hình dọc, cửa gió tròn, bổ sung vòng tua và hạ vô lăng |

![Falco R trên Đèo Mây](falco-r-cabin.png)

## Kiểm tra ngày 18/12/2026

- Chrome cục bộ ở 1366 × 880, đồ họa Trung bình. Chạy `tests/integration/cockpit.mjs` qua Khoang lái, Ghế lái và Sau xe trên năm mẫu. Kiểm tra hình ảnh ba gương, bảng đồng hồ và khoảng nhìn qua kính.
- Với ba xe Strada, bài thử khởi động, kiểm tra 800 vòng/phút, vào D, nhả phanh tay và tăng tốc. Đồng hồ lấy vòng tua cùng nguồn với âm thanh, làm tròn theo bước 50 vòng/phút. HUD có nhịp cập nhật riêng nên có thể lệch một nhịp khi tăng tốc.
- Gương trong xe dùng lại ba camera của Ghế lái và thiết lập chỉnh góc trái, phải. Trên màn hình hẹp có thể không thấy trọn gương ngoài. Chưa thử điện thoại thật.
