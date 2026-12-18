# Phase 52 · Đèo Mây và xe Strada

Ngày 18/12/2026, thử Corsa 6S trong mưa trên Chrome cục bộ bằng `tests/integration/strada-assets.mjs`. Hai lượt cùng kích thước vùng vẽ 713.400 pixel, lấy mẫu khoảng 3 giây khi xe đứng yên.

| Cấu hình | Mở cảnh | P95 khung hình | Khung lâu nhất | Texture | Geometry |
|---|---:|---:|---:|---:|---:|
| [Cao](strada52-high.png) | 1.269 ms | 18 ms | 805 ms | 25 | 74 |
| [Thấp, tiết kiệm pin](strada52-low.png) | 971 ms | 34 ms | 722 ms | 12 | 53 |

Bản cao tải xe chi tiết, vân đá, vỏ cây và giọt nước. Bản thấp chỉ tải 0-lite.car trong nhóm tài nguyên Strada. Cả ba mẫu xe nhẹ giữ trục bánh và dùng dưới 10% số tam giác so với bản chi tiết. Kiểm thử xác nhận giải phóng tài nguyên sau khi thành phần cuối cùng ngừng sử dụng. Các số đếm trên chưa cho biết dung lượng VRAM. Còn khung hình dài khi mở cảnh, cần đo khi lái lâu trên điện thoại thật.

## Tìm trạm khi đi đèo

Trong Khám phá một mình, nhấn **M** và chọn gợi ý trạm để tạm đổi hướng GPS. Khi còn dưới 15%, có thêm nút **Tìm trạm**. Hệ thống so sánh đường đi hợp lệ, tính cả đoạn lên dốc, thêm 30 m vào sân và dự phòng 20%. Mức tiêu hao thực tế còn phụ thuộc tốc độ và tình trạng xe.

Ba trạm nằm ở Chân đèo, Đồi Thông và Cầu Suối. Kiểm thử lấy mẫu cách nhau 120 m trên đường đỉnh đèo, mỗi điểm có đường đến trạm ngắn hơn 1,8 km. Chrome đặt xe vào các vị trí thử để kiểm tra cảnh báo, tiếp ứng lúc cạn bình và bơm 5 lít. Chưa lái thủ công trọn từng lối vào.
