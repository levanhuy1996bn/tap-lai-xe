# Phase 55.3 · Ánh sáng và thời tiết vùng cao

Ảnh chụp trong Khám phá trên Đèo Mây ngày 18/12/2026, cấu hình Cao.

## Bóng cây buổi sáng

Cây gần xe dùng bản đồ bóng sẵn có của mặt trời. Tán cây và bóng dùng cùng chuyển động gió. Cây xa, mức Thấp và chế độ giảm chi tiết bỏ lượt đổ bóng cây mới.

## Trên đèo lúc bình minh

Màu chân trời, độ phủ mây và sương thay đổi theo vùng. Sương sớm đậm hơn ở vùng cao và biến thiên theo vị trí. Viền mây sáng về phía mặt trời. Các thông số đổi dần khi xe sang vùng mới.

## Cùng tuyến khi thời tiết thay đổi

Trong Khám phá, chọn **Tự động** để dùng thời tiết theo mã thế giới, vùng và thời gian mô phỏng. Ven biển thiên về mưa, thảo nguyên có thể tiếp tục nắng, vùng cao có thể gặp tuyết. Đường đỉnh Đèo Mây dùng khí hậu vùng cao khi băng qua các ô bản đồ. Khi chọn thủ công, game giữ kiểu thời tiết đã chọn. Màu ánh sáng và độ mờ không khí vẫn thay đổi theo giờ và địa hình.

## Kiểm tra

Bài thử Chrome `tests/integration/lighting.mjs` đặt xe ở hai vị trí cố định và chỉnh giờ mô phỏng trong phiên thử. Kiểm tra năm cảnh trên Cao, Trung bình và Thấp kèm tiết kiệm pin, theo dõi lỗi WebGL và lựa chọn thời tiết. Bài thử Node kiểm tra phân bố thời tiết, độ mờ, giới hạn tầm nhìn và khí hậu tại các điểm cao trên đèo. Chưa đo dài hạn trên điện thoại thật.
