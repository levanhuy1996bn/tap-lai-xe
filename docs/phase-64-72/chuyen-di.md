# 64.3–64.4 · Đi xe khách trong đô thị

## Cách chơi

1. Mở Hành trình của tôi. Nhấn T và chọn **Chuyến đi**, hoặc đến gần máy bán vé ở Khu nhà trọ, Showroom hoặc Kho công nghiệp rồi chọn **Quầy vé**. Quầy lấy điểm đi tại chỗ.
2. Chọn điểm đến, ghế 1–4 và 0–2 kiện hành lý. Kiểm tra giá và thời gian trước khi đặt. Tiền vé trừ ngay, hủy trước khi lên được hoàn toàn bộ vào ví.
3. Nếu ở xa, mở vé và chọn GPS đến điểm đón. Tại bến, dừng hẳn rồi xuống ô tô hoặc chọn **Dựng xe tại bến**. Đi bộ tới trong phạm vi 6 m và chọn **Lên xe khách**.
4. Chờ hết thời gian và chọn **Xuống xe**. Có thể đóng trình duyệt và tiếp tục chuyến bằng cùng hồ sơ.
5. Đặt chiều về hoặc tự đi bộ về xe. Trong Chuyến đi có GPS đến xe gửi. Đến trong phạm vi 4 m, chọn **Nhận lại xe**, sau đó đến gần cửa xe và nhấn Enter. Người không có phương tiện chọn **Kết thúc hành trình**.

## Phạm vi

Hai chiều Khu nhà trọ ↔ Showroom mất 8 giây và 3.000 ₫. Các chặng tới hoặc từ Kho công nghiệp mất 20 giây và 6.000 ₫. Đây là giá và thời gian thử, mỗi hồ sơ giữ một vé. Ghế và hành lý thuộc chuyến cá nhân. Tuyến nội đô dùng màn hình đếm giờ. Ghế thuộc chuyến cá nhân. Ứng dụng Đặt xe cũ vẫn chuyển cả xe và người khi không giữ vé hoặc gửi xe.

Vị trí xe được ghi khi lên xe, giữ qua nhiều chặng tới khi nhận lại. Khôi phục người đi bộ tại bến đến gần nhất. Không ghi liên tục từng bước sau khi rời bến.

## Kiểm tra và triển khai

Bản khách lưu cùng hồ sơ trên máy. Tài khoản cần [migration 080](../../supabase/migrations/202612220080_city_trips.sql) sau 079. Cơ sở dữ liệu tính giá, kiểm tra vị trí lên xe, thời gian xuống, lưu vé và cập nhật số dư trong giao dịch hồ sơ hiện có. Chưa áp dụng lên hệ thống từ xa.

```sh
source "$HOME/.bash_profile"
npm test
npm run build
node tests/integration/career-pg.mjs
CHROME_CHANNEL=chrome node tests/integration/city-trips.mjs
```


## 65.4 · Bến Đô thị và Hải Minh

Tại quầy khu nhà trọ hoặc trong Chuyến đi, chọn **Hải Minh** để xem ba giờ khởi hành tiếp theo. Bến Đô thị có sân đón gần quầy. Bến Hải Minh có quầy vé về đô thị. Chọn **Ghế ngồi** hoặc **Giường nằm**, vị trí 1–4 và tối đa hai kiện. Với giường nằm, vị trí 1 và 3 ở tầng dưới, 2 và 4 ở tầng trên. Cả hai loại dùng chung giá khứ hồi 12.000 ₫.

Khi lên xe, hệ thống xếp vào chuyến kế tiếp, cách nhau 10 giây. Thời gian chờ sân A tính riêng. Khoang dưới xe hiển thị số kiện đã gửi. Mã nhận hành lý lấy từ mã vé. Chuyến chạy 24 giây gồm 6 giây nghỉ tự động tại Bến Gió. Có thể tải lại giữa chặng. Bến và cabin dùng cảnh 3D, chưa có thao tác tự xếp hành lý, rời xe đi bộ tại trạm hoặc điều khiển xe đò.

Bản tài khoản cần [migration 082](../../supabase/migrations/202612220082_passengers.sql) sau 081. Kiểm tra bằng `node tests/integration/career-pg.mjs` và `CHROME_CHANNEL=chrome node tests/integration/hai-minh-city.mjs` sau khi nạp môi trường.

## 65.5 · Lái xe đò theo tuyến

Chọn xe đò và nhận việc **Chở khách liên tỉnh**. Đỗ đúng ô đón, nhận lệnh, kiểm vé ba nhóm, xếp hành lý rồi đón khách. Theo GPS đến trạm giữa, dừng xe và xác nhận. Tại bến cuối, trả hành lý rồi bàn giao để nhận tiền. Phiếu tuyến lưu từng bước. Kiểm vé và hành lý xử lý theo lô bằng nút trên màn hình lái. Ca đã nhận trước khi nâng cấp vẫn dùng quy trình cũ. Tài xế chạy trên bản đồ đường bộ hiện có.

## 65.6 · Chọn chuyến và báo trạm

Ở quầy vé hoặc trong Chuyến đi, chọn hai điểm nội đô để mở mục **Dịch vụ**. Xe buýt 01 giá 2.000 ₫ chạy 24 giây qua điểm thứ ba. Xe trung chuyển giá 4.000 ₫ chạy 16 giây, dừng ở Showroom khi đi giữa Khu nhà trọ và Kho công nghiệp. Có 5 giây để xuống trạm giữa và kết thúc vé. Xe đã gửi vẫn ở bến ban đầu.

Khi đi Hải Minh, chọn ghế hoặc giường. Trong 6 giây dừng ở Bến Gió, chọn **Xuống tại Bến Gió** để nghỉ tại cảnh trạm đến khi bấm **Lên lại xe**. Có thể tải lại trong lúc nghỉ. Nếu ở trên xe, chuyến tự chạy tiếp. Báo trạm hiển thị bằng chữ kèm chuông nhẹ. Có thể tắt tiếng ngay trong cabin.

Tài khoản cần [migration 083](../../supabase/migrations/202612220083_coach_routes.sql) sau 082. Kiểm tra thêm bằng `CHROME_CHANNEL=chrome node tests/integration/coach-duty.mjs`.
