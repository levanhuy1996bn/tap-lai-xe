# 65.1–65.3 · Đi taxi và xe ôm trong đô thị

Trong Hành trình của tôi, dừng và xuống ô tô hoặc dựng xe hai bánh. Hoàn tất công việc và xử lý vé đang giữ trước khi gọi taxi.

- **Vẫy taxi** ở bảng bên trái, chọn nơi đến rồi nhấn **Giơ tay vẫy xe**. Nhân vật vẫy tay khi hệ thống tìm được điểm dừng trong 14 m.
- **Điện thoại → Gọi taxi** cho phép chọn vị trí hiện tại hoặc một trong năm địa điểm gồm khu nhà trọ, showroom, kho công nghiệp, Hồ Sen Plaza và Vịnh Sao. Chọn nơi đến rồi nhấn **Tìm tài xế**. Phạm vi tìm lề đường là 75 m quanh nơi đón, riêng Vịnh Sao là 180 m do rào chắn sát lề.
- Xem tên tài xế, biển số, giá dự kiến và thời gian chờ. Dùng **GPS điểm đón** để đến đúng lề đường. Khi xe ở gần, **Xem taxi** chuyển sang góc quan sát xe. Chọn **Về nhân vật** hoặc đi bộ để thoát góc nhìn.
- Chọn **Hủy taxi** ở bảng trạng thái hoặc trong điện thoại để kết thúc yêu cầu miễn phí.

## 65.2 · Lên và xuống xe

Chọn **Lên taxi** khi cách điểm đón tối đa 7 m và có lối đi thông tới cửa sau bên phải. Khi gọi qua điện thoại có thể chọn **Xe ôm** để ngồi sau tài xế. Cả hai dùng mạng đường GPS. Xe đón chạy đoạn cuối 22 m. Trong chuyến có thể kéo ngang, dọc, nhấn đúp để nhìn thẳng hoặc dùng nút chuyển góc nhìn. Trước khi xuống, chọn **Yêu cầu dừng** hoặc chờ hết tuyến. Nếu chưa tìm thấy lề phù hợp trong đoạn phía trước, xe tiếp tục đến đích. Chọn **Xuống xe bên phải** để kiểm tra lại khoảng trống cạnh cửa.

## 65.3 · Giá cước và đánh giá

- Giá thử bằng 7.000 ₫ cộng 12 ₫ mỗi mét đường thẳng từ lề đón đến đích, làm tròn lên nghìn. Đổi đích sẽ tính lại giá và kiểm tra ví. Khi dừng sớm, cước tối đa bằng giá đã báo.
- Nếu đường vào bị chặn quá 15 giây, yêu cầu đón thất bại và có thể gọi lại. Khi đang di chuyển, xe chờ nếu gặp xe chắn đường. Sau 3 giây hiện cảnh báo cho phép đổi đích.
- **Thanh toán** sau khi xuống. Có thể gửi đánh giá từ 1 đến 5 sao hoặc bỏ qua. Xem hóa đơn gần nhất ở ứng dụng Gọi taxi.
- Taxi và xe ôm có thể khôi phục khi tải lại trong cùng tab. Xem [kiểm thử đợt 3](../kiem-thu-dot-3/README.md). Mô phỏng tuyến dựa trên đường GPS và vật cản xe, chưa bao quát toàn bộ đèn tín hiệu và tình huống giao thông. Bản tài khoản cần migration 082 và kết nối khi giao dịch.

```sh
source "$HOME/.bash_profile"
node --test tests/taxi-pickup.test.js tests/passenger-journey.test.js
CHROME_CHANNEL=chrome node tests/integration/taxi-ride.mjs
CHROME_CHANNEL=chrome MOTO=1 node tests/integration/taxi-ride.mjs
```
