# Phase 53 · Phản chiếu trên xe người lái

Trong Khám phá, chọn đồ họa Cao hoặc Ultra, tắt tiết kiệm pin và chuyển sang góc nhìn ngoài xe. Thử đi sát vách núi rồi ra đoạn thoáng để quan sát màu trời và sườn núi trên sơn và kính.

![Corsa 6S trong mưa ở Đèo Mây](strada53-high.png)

## Cách dựng

- Camera đặt gần nóc xe ghi lần lượt sáu hướng, tối đa một mặt mỗi khung hình. Xe người lái được ẩn trong lượt ghi. Phản chiếu động hòa dần vào vật liệu sau khi đủ sáu mặt.
- Cao dùng 64 × 64 pixel mỗi mặt, Ultra dùng 128 × 128. Khoảng cách giữa các lần ghi tăng lên 150 ms khi thời gian khung hình trung bình vượt 26 ms hoặc lệnh dựng mặt vừa rồi mất hơn 6 ms trên CPU. Đây là ước lượng tải, chưa đo trực tiếp thời gian GPU.
- Tạm ngừng khi giảm chi tiết tự động hoặc vào khoang lái. Thấp, Trung bình và tiết kiệm pin bỏ qua camera này. Các xe cần vật liệu vật lý có bản đồ môi trường để nhận phản chiếu.
- Ba xe Strada có lớp phủ riêng cho sơn, kính, hợp kim và chóa đèn. Ánh sáng đèn trước thay đổi theo góc nhìn và công tắc đèn.

## Chrome cục bộ ngày 18/12/2026

Chạy `tests/integration/strada-assets.mjs` trên Đèo Mây trong mưa. Số liệu lấy ở xe đứng yên trong 3–5 giây, vùng vẽ 713.400 pixel.

| Xe và ảnh | Số mặt đã dựng | P95 khung hình | Khung dài nhất |
|---|---:|---:|---:|
| [Corsa 6S · Cao](strada53-high.png) | 78 | 18 ms | 846 ms |
| [Xforce · Ultra](strada53-ultra.png) | 155 | 17 ms | 810 ms |
| [Corsa 6S · Thấp, tiết kiệm pin](strada53-low.png) | 0 | 34 ms | 790 ms |

Bài thử kiểm tra thứ tự sáu mặt, ẩn xe khi ghi và lỗi WebGL. Các lượt khác xe và giới hạn FPS nên không dùng bảng này để xếp hạng cấu hình. Còn khung hình dài lúc mở cảnh. Cần thử lái nhanh qua vùng sáng tối trên điện thoại thật để kiểm tra độ trễ giữa các mặt.
