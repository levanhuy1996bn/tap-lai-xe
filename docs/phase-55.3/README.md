# Phase 55.3 · Ánh sáng và thời tiết vùng cao

Ảnh chụp trong Khám phá trên Đèo Mây ngày 18/12/2026, cấu hình Cao.

## Bóng cây buổi sáng

![Nắng chiếu qua rừng lúc 8 giờ](light-high-forest.png)

Cây gần xe dùng bản đồ bóng sẵn có của mặt trời. Tán cây và bóng dùng cùng chuyển động gió. Cây xa, mức Thấp và chế độ giảm chi tiết bỏ lượt đổ bóng cây mới.

## Trên đèo lúc bình minh

![Ánh sáng lúc 6 giờ 15 trên đỉnh đèo](light-high-dawn.png)

Màu chân trời, độ phủ mây và sương thay đổi theo vùng. Sương sớm đậm hơn ở vùng cao và biến thiên theo vị trí. Viền mây sáng về phía mặt trời. Các thông số đổi dần khi xe sang vùng mới.

## Cùng tuyến khi thời tiết thay đổi

- [Sương lúc 9 giờ](light-high-fog.png)
- [Mưa lúc 15 giờ](light-high-storm.png)
- [Đèn pha và ánh đèn đường lúc 22 giờ](light-high-night.png)

Trong Khám phá, chọn **Tự động** để dùng thời tiết theo mã thế giới, vùng và thời gian mô phỏng. Ven biển thiên về mưa, thảo nguyên có thể tiếp tục nắng, vùng cao có thể gặp tuyết. Đường đỉnh Đèo Mây dùng khí hậu vùng cao khi băng qua các ô bản đồ. Khi chọn thủ công, game giữ kiểu thời tiết đã chọn. Màu ánh sáng và độ mờ không khí vẫn thay đổi theo giờ và địa hình.

## Kiểm tra

Bài thử Chrome `tests/integration/lighting.mjs` đặt xe ở hai vị trí cố định và chỉnh giờ mô phỏng trong phiên thử. Kiểm tra năm cảnh trên Cao, Trung bình và Thấp kèm tiết kiệm pin, theo dõi lỗi WebGL và lựa chọn thời tiết. Bài thử Node kiểm tra phân bố thời tiết, độ mờ, giới hạn tầm nhìn và khí hậu tại các điểm cao trên đèo. Chưa đo dài hạn trên điện thoại thật.
