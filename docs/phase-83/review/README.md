# 83.7–83.10 · Đối chiếu cảnh phố Hồ Sen

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

## Thay đổi trong cảnh

- **83.7** Bờ hồ chuyển từ đá ẩm qua cát sang cỏ bằng một dải lưới kín. Hai đầu dải chìm vào mặt nước và nền cỏ. Kè cầu nằm ngoài khoảng thông thuyền. Thêm chân tường sát nền hè. Ở hai cửa hầm Hải Vân, thu bán kính ngang của khối taluy từ 13 xuống 11,8 m. Khoảng cách từ mép taluy tới tim hầm tăng từ 5 lên 6,2 m. Không thay đổi mặt đường hoặc mô hình va chạm.
- **83.8** Bóng mềm ở chân khách bộ hành, gốc cây, ghế và xe gần camera dùng chung một lượt vẽ. Xe đã có bóng riêng không nhận thêm bóng. Mặt tiền chính đổ bóng nắng ở cấu hình có bóng. Ánh sáng cửa hàng chuyển dần lúc chạng vạng và giảm phản sáng trên đường ướt vào ban đêm.
- **83.9** Mặt tiền chia thành các đoạn 16 m. Chi tiết nhỏ xuất hiện gần camera, tay vịn và phần trang trí ở khoảng cách trung bình, hình khối chính và cửa kính giữ lại ở xa. Mốc vào hai lớp là 37 và 93 m, khi giảm chi tiết là 21 và 58 m. Mốc ra xa hơn 6 và 9 m để tránh bật tắt liên tục. Xếp đường cần nạp theo vị trí dự kiến sau 1,4 giây, giới hạn 32 m. Biển báo độc lập với việc giảm chi tiết nhà. Cấu hình mật độ thấp ưu tiên người trên lối đi và giữ xe chạy về phía mình đến 155 m thay vì 125 m.

## 83.10 · Cách đối chiếu

Chuyển động trước và sau trên CPU · 120 khung hình, khoảng 10 giây. Bên trái là hình học 83.6, bên phải là 83.9. Sáu giây đầu đi dọc phố, bốn giây cuối xem bờ hồ. Bản dựng giản lược bỏ qua người, bóng và vật liệu WebGL.

**Đã đo ngày 22/12/2026** trên Chrome 159.0.8154.113, Apple M4, Metal, cửa sổ 1280 × 720, tắt tự đổi chất lượng. Chọn phố trước Hồ Sen Plaza làm cảnh chuẩn, giữ bờ hồ và Hải Minh để kiểm tra các vùng khác.

| Cấu hình lúc 12h | FPS | P95 (ms) |
|---|---:|---:|
| Thấp | 59,34 | 17,6 |
| Trung bình | 59,98 | 19,7 |
| Cao | 60,00 | 17,7 |
| Ultra | 60,00 | 18,5 |

[Trước](before/metrics.json) và [sau](after/metrics.json) dùng mẫu tĩnh 6 giây. P95 trung bình ở phố lúc 12h tăng từ 17,5 lên 19,7 ms, chỉ còn dư 0,3 ms. Không suy rộng từ một lượt đo sang thiết bị khác. Lượt Thấp và Cao có thể trùng thời gian chạy thử nhân vật trong cửa sổ khác.

Video 83.6 và video 83.9 dùng cùng hành trình. Cả hai đạt 60,01 FPS và P95 17,7 ms khi ghi video 30 FPS. Đo nhịp vẽ từ [mốc từng khung trước](before/ride.json) và [sau](after/ride.json).

| Góc máy 83.1 | Ảnh mới | Quan sát |
|---|---|---|
| Bắc Thành | 12h | Thấy cửa lùi, ban công và mạch lát hè thay dải phẳng. |
| Hồ Sen | 12h | Dải cát chuyển dần sang cỏ, mép nước bớt thẳng. |
| Góc phố | 12h | Có bóng chân người và ghế sát nền. |

Trong hầm và sau khi ra không thấy taluy lấn làn theo chiều x tăng. Kiểm tra chuyển sáng đạt. Chưa đo chiều ngược lại.

Giữ góc tĩnh, giờ và vùng vẽ như [khảo sát 83.1](../README.md). Mốc này có ảnh tĩnh. Đối chiếu chuyển động dùng bản lưu ngay trước 83.7 và bản sau khi sửa. Camera đi 56 m từ x = −389 đến −333 tại z = 246 trong 6 giây, nhìn về phía trước, cao 1,85 m. Đo nhịp khung hình tĩnh riêng để tránh tính chi phí mã hóa video vào kết quả tĩnh.

### Ngân sách khung hình cho cảnh mẫu

Áp dụng cho cảnh phố mẫu trên máy tính ở 1280 × 720. Xét P95 của khoảng thời gian giữa hai khung. Mục tiêu và giới hạn dùng để quyết định khi nào cần hạ chi tiết, không phải cam kết trên mọi thiết bị.

| Cấu hình | Mục tiêu | P95 tối đa | Khi vượt ngưỡng |
|---|---:|---:|---|
| Thấp | 60 FPS | 20 ms | Giữ biển, người và xe gần, giảm trang trí xa |
| Trung bình | 60 FPS | 20 ms | Giảm bóng và phạm vi chi tiết nhỏ |
| Cao | 60 FPS | 22 ms | Giảm độ phân giải phản chiếu trước |
| Ultra | 60 FPS | 25 ms | Chuyển về Cao khi vượt lặp lại |

### Chi phí dựng hình trên CPU

[30 lượt sau 3 lượt làm nóng](cpu.json) dùng Apple M4, 16 GiB, Node 22.23.3. Cùng góc phố, cấu hình thường cần 45.812 tam giác, mức thấp cần 42.452. Cả hai cấp phát 2.582.700 byte bộ đệm vì có dự trữ chỗ khi tiến gần. Mốc 83.6 là 47.004 tam giác và 2.414.340 byte. Thời gian dựng trung vị tăng từ 9,00 lên 10,62 ms ở mức thường, P95 từ 12,52 lên 14,25 ms. Phép đo này gồm khối phố, vỉa hè, bờ hồ, vòng quay và mặt tiền. Chạy khi dựng cảnh, không chạy lại cho từng khung.

### Kiểm tra hình học

| Hồ Sen | Chân cầu |
|---|---|
| Bờ cát và cỏ | Kè ở hai đầu cầu |

Các ảnh này do công cụ chiếu hình học trên CPU dựng từ lưới của game. Chúng chỉ dùng để kiểm tra biên dạng, không mô phỏng bóng và vật liệu WebGL. Đối chiếu ảnh hồ cũ trên Chrome cho thấy mép bờ hiện có vùng chuyển màu thay cho đường cắt hình hộp. Kè cầu ở ngoài hai trụ.

### Chạy lại

Lưu bản chuẩn bằng lệnh đầu khi đang ở phiên bản trước thay đổi. Lệnh hai đọc lại bản đã lưu. Lệnh ba dựng và đo phiên bản mới, giữ kết quả trong thư mục riêng. Mỗi lượt bắt đầu với hồ sơ thử độc lập. Không dùng cờ --before trên phiên bản mới khi muốn giữ mốc gốc.

```sh
source "$HOME/.bash_profile"
node tests/integration/scenery-baseline.mjs --review --before --build-only
node tests/integration/scenery-baseline.mjs --review --before --reuse
node tests/integration/scenery-baseline.mjs --review
node tests/integration/scenery-cpu.mjs
```
