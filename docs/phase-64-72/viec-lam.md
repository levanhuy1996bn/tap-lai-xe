# 66.1–66.2 · Việc làm và ca pha chế

Trong Hành trình của tôi, chọn **Bảng việc** hoặc mở **Điện thoại → Việc làm**. Lọc theo ngành, địa điểm, ca, bậc tay nghề, phương tiện và lương tối thiểu. Bảng liệt kê các chuyến đang nhận được với phương tiện hiện tại và các ca tại quán, kể cả bậc chưa mở. Chọn **Không cần xe** để xem riêng ca tại quán.

Chạm vào ca để chấm công. Người mới có thể bắt đầu ngay với ca học việc miễn phí. Các ca sáng và chiều là lựa chọn trong trò chơi, có thể nhận bất cứ giờ nào. Quầy phục vụ nằm trong điện thoại. Không cần mua cửa hàng hoặc lái xe tới quán.

| Ca | Điểm cần có | Số bàn | Vòm Lá | Nhà trà |
|---|---:|---:|---:|---:|
| Học việc | 0 | 1 | 15.000 ₫ | 20.000 ₫ |
| Sáng · Nhân viên | 2 | 2 | 40.000 ₫ | 45.000 ₫ |
| Chiều · Trưởng ca | 6 | 3 | 65.000 ₫ | 70.000 ₫ |

Đọc phiếu, nhận đơn, chọn hai nguyên liệu, pha theo công thức, giao đúng bàn và trả tiền thừa từ 50.000 ₫. Vòm Lá có cà phê sữa và bạc xỉu. Nhà trà có trà đào và trà sen. Ca học việc gợi ý từng bước.

Đóng điện thoại hoặc tải lại để tiếp tục sau. **Xin nghỉ** cần xác nhận và hủy phần lương của ca đang làm. **Kết ca** trả lương một lần, ghi giờ vào và ra cùng đánh giá. Mỗi lần sửa trừ một sao, thấp nhất một sao. Từ bốn sao được hai điểm tay nghề, còn lại được một điểm. Hai quán dùng chung tay nghề pha chế, tách khỏi XP lái xe.

Tài khoản cần [migration 084](../../supabase/migrations/202612220084_service_shifts.sql) sau 083. Kiểm tra bằng `npm test`, `node tests/integration/career-pg.mjs` và `CHROME_CHANNEL=chrome node tests/integration/service-shift.mjs` sau khi nạp môi trường.

## 66.3 · Thu ngân, bán hàng và kho

Mở **Điện thoại → Việc làm**, chọn ngành **Bán lẻ** hoặc **Kho vận**. Bắt đầu bằng ca học việc có gợi ý. Chọn tên nghề và ca để chấm công. Điểm của sáu nghề mới tính riêng theo từng nghề, cùng ngưỡng 2 và 6 điểm như pha chế.

- **Thu ngân** quét mã hai món, tính tổng, ghi nhận tiền khách đưa, trả tiền thừa và in hóa đơn.
- **Bán hàng** kiểm tra hóa đơn và mã sản phẩm, phân loại hàng, đổi cùng mã hoặc hoàn tiền, sau đó nhập lại kệ hoặc cách ly hàng lỗi.
- **Nhân viên kho** kiểm đếm số hộp trong thùng, tính số còn thiếu trên kệ, bổ sung đúng kệ và ghi phiếu xuất.

## 66.4 · Bếp, bánh và điều hành quán

| Nghề | Địa điểm | Học việc | Sáng | Chiều |
|---|---|---:|---:|---:|
| Thu ngân | Siêu thị Hoa Nắng | 25.000 ₫ | 50.000 ₫ | 75.000 ₫ |
| Bán hàng | Cửa hàng Hoa Nắng | 30.000 ₫ | 55.000 ₫ | 80.000 ₫ |
| Nhân viên kho | Kho Hoa Nắng | 35.000 ₫ | 60.000 ₫ | 85.000 ₫ |
| Đầu bếp | Bếp Phố | 40.000 ₫ | 65.000 ₫ | 90.000 ₫ |
| Thợ bánh | Lò Bánh Mai | 45.000 ₫ | 70.000 ₫ | 95.000 ₫ |
| Chủ quán | Quán Cơm Việt | 50.000 ₫ | 75.000 ₫ | 100.000 ₫ |

Chọn **Ẩm thực** để làm cơm gà, mì bò, bánh mì hoặc bánh bông lan. Mỗi ca có 4 phần nguyên liệu trên quầy và 8 phần trong kho. Mỗi suất cần 2 phần. Khi quầy thiếu, lấy vừa đủ từ kho rồi chế biến theo phiếu và giao đúng bàn. Từ đơn thứ hai, mỗi đơn có 60 giây. Nếu trễ, vẫn có thể hoàn tất đơn nhưng mất một sao. Đồng hồ tiếp tục chạy khi đóng điện thoại.

Chọn **Quản lý** để điều hành quán, chuẩn bị suất ăn, đóng gói và đặt giao tới Showroom hoặc Khu nhà trọ. Ca này mở cho người mới. Nếu sở hữu cơ sở **Quán ăn** khi chấm công, tiền ca cộng thêm 5.000 ₫. Mục **Đơn giao gần đây** lưu năm đơn mới nhất. Giao hàng mô phỏng trong 30 giây trên điện thoại, chưa điều phối tài xế trên bản đồ. Đơn đã gửi vẫn được giao nếu xin nghỉ.

Tài khoản cần [migration 085](../../supabase/migrations/202612220085_retail_kitchen.sql) sau 084. Các bài thử gồm `npm test`, `node tests/integration/career-pg.mjs` và `CHROME_CHANNEL=chrome node tests/integration/trades.mjs`.

## 66.5 · Khách sạn và du lịch

Trong **Điện thoại → Việc làm**, lọc theo ngành **Khách sạn** hoặc **Du lịch**. Mỗi ca gồm 1–3 phiếu. Các nghề có hai tình huống luân phiên, chấm điểm và lên bậc riêng.

- **Lễ tân khách sạn** đối chiếu đặt phòng, đếm khách, xếp phòng còn trống, tính tiền theo số đêm, cấp thẻ và ghi sổ.
- **Buồng phòng** xác nhận phòng đã trả, phân loại đồ vải, thay ga hoặc vỏ gối, chuẩn bị khăn và báo lễ tân.
- **Hướng dẫn viên** điểm danh, dẫn đoàn qua ba điểm theo lịch, giới thiệu điểm dừng và kiểm lại quân số. Tuyến nội đô và ven biển được mô phỏng bằng phiếu trên điện thoại.
- **Nhiếp ảnh gia du lịch** nhận yêu cầu của Minh hoặc Lan, chụp hai ảnh đúng thứ tự, duyệt và giao cho đúng khách trong game. Chọn tỷ lệ để chụp từ góc nhìn hiện tại. Có thể đóng điện thoại để đổi góc rồi quay lại ca. Các khung gồm toàn cảnh 16:9, cận cảnh vuông và khung dọc 4:5.

Ảnh JPEG nằm trong **Máy ảnh → Album** trên trình duyệt đã chụp. Mỗi phiếu cần hai chỗ trong album. Khi đầy, tải ảnh cần giữ rồi xóa bớt. Nếu mở ca trên thiết bị khác hoặc xóa mất ảnh, dùng **Chụp lại ảnh** trước khi giao. Máy chủ lưu tiến độ và tiền lương. Ảnh gốc nằm trên máy người chơi.

## 66.6 · Kỹ thuật và môi trường

Lọc theo **Kỹ thuật** hoặc **Môi trường**. Đọc hiện trạng, kiểm tra vị trí, chọn dụng cụ và vật tư, thực hiện công việc, đánh giá kết quả rồi nghiệm thu. Các phiếu mô phỏng trong game gồm thay gạt mưa hoặc lọc cabin, sửa đèn hoặc vòi nước, quét lá hoặc thu gom chai, tưới bồn hoa hoặc tỉa hàng rào cây.

| Nghề | Học việc | Ca sáng | Ca chiều |
|---|---:|---:|---:|
| Lễ tân khách sạn | 55.000 ₫ | 80.000 ₫ | 105.000 ₫ |
| Buồng phòng | 60.000 ₫ | 85.000 ₫ | 110.000 ₫ |
| Hướng dẫn viên | 65.000 ₫ | 90.000 ₫ | 115.000 ₫ |
| Nhiếp ảnh gia du lịch | 70.000 ₫ | 95.000 ₫ | 120.000 ₫ |
| Thợ sửa xe | 75.000 ₫ | 100.000 ₫ | 125.000 ₫ |
| Kỹ thuật viên điện nước | 80.000 ₫ | 105.000 ₫ | 130.000 ₫ |
| Nhân viên vệ sinh | 85.000 ₫ | 110.000 ₫ | 135.000 ₫ |
| Chăm sóc cảnh quan | 90.000 ₫ | 115.000 ₫ | 140.000 ₫ |

Tài khoản cần [migration 086](../../supabase/migrations/202612220086_tourism_services.sql) sau 085. Kiểm tra bằng các lệnh thử ở phần 66.4.

## 66.7 · Từ Đồng Nam và bến cá đến nơi tiêu thụ

Trong **Điện thoại → Việc làm**, chọn **Nông nghiệp** để chăm vườn cam hoặc đàn gà ở Đồng Nam, hoặc **Thủy sản** để đánh cá ở Hải Minh. Mỗi phiếu hoàn tất tạo một lô khi kết ca. Ca làm vườn dùng địa điểm trong tuyến nông nghiệp hiện có và tăng nguồn cung cam, ảnh hưởng tới giá thu mua cho chuyến xe tiếp theo.

1. Hoàn thành ca sản xuất rồi xem cột **Nguồn** trong bảng tồn kho. Cam sành, trứng gà và cá tươi được đếm riêng.
2. Lọc ngành **Phân phối**, chọn **Hàng bán** và **Nơi nhận**. Ca học việc cần một lô, ca sáng cần hai và ca chiều cần ba lô cùng loại.
3. Kiểm tra nguồn hàng, đóng gói, tính tiền trả lại và ký nhận. Khi kết ca, hàng chuyển sang cột **Bếp** hoặc **Siêu thị**. Tiền bán thuộc cơ sở, người chơi nhận lương ca.
4. Làm **Đầu bếp** tại Bếp Phố hoặc **Thu ngân** tại siêu thị Hoa Nắng. Nếu nơi nhận còn hàng địa phương, ca dùng một lô và cộng 5.000 ₫ một lần khi kết ca. Hệ thống chọn cam, trứng rồi cá theo thứ tự còn hàng.

Các thao tác diễn ra trên điện thoại. Việc chuyển kho được ghi khi kết ca. Xin nghỉ không thay đổi số lô và không trả lương.

## 66.8 · Điểm tiếp đón và hồ sơ

Lọc **Giáo dục** để làm nhân viên thư viện hoặc trợ giảng, **Dịch vụ công** để làm lễ tân bệnh viện và **Hành chính** để làm nhân viên văn phòng. Đọc lời chào của khách, đối chiếu mã phiếu, phân loại yêu cầu, chọn giờ trống gần nhất rồi hướng dẫn khách đến đúng địa điểm và quầy tiếp nhận. Nhân vật, lịch hẹn và mã hồ sơ đều hư cấu.

| Nghề | Học việc | Ca sáng | Ca chiều |
|---|---:|---:|---:|
| Làm vườn | 95.000 ₫ | 120.000 ₫ | 145.000 ₫ |
| Chăn nuôi | 100.000 ₫ | 125.000 ₫ | 150.000 ₫ |
| Đánh cá | 105.000 ₫ | 130.000 ₫ | 155.000 ₫ |
| Bán nông sản | 110.000 ₫ | 135.000 ₫ | 160.000 ₫ |
| Nhân viên thư viện | 115.000 ₫ | 140.000 ₫ | 165.000 ₫ |
| Trợ giảng | 120.000 ₫ | 145.000 ₫ | 170.000 ₫ |
| Lễ tân bệnh viện | 125.000 ₫ | 150.000 ₫ | 175.000 ₫ |
| Nhân viên văn phòng | 130.000 ₫ | 155.000 ₫ | 180.000 ₫ |

Tài khoản cần [migration 087](../../supabase/migrations/202612220087_community_supply.sql) sau 086. Kiểm tra bằng các lệnh ở phần 66.4.

## 66.9 · Từ học việc đến chủ cơ sở

Mở **Điện thoại → Việc làm → Từ nghề đến chủ cơ sở**. Mỗi cơ sở hiển thị vốn cần có và những nghề liên quan. Sau khi kết ca, nút bên dưới đánh giá đưa thẳng đến cơ sở tương ứng. Có thể vào **Kinh doanh** từ menu cũ.

Chọn ca học việc để tích lũy điểm, lên nhân viên ở 2 điểm và trưởng ca ở 6 điểm. Đạt trưởng ca ở **một** nghề trong hàng tương ứng hoặc đạt mốc XP lái xe cũ để đủ điều kiện đầu tư. Vẫn cần trả đủ vốn. Điểm của các nghề khác nhau được xét riêng. Vòm Lá và Nhà trà dùng chung tay nghề pha chế.

| Cơ sở | Nghề liên quan |
|---|---|
| Công ty vận tải | Hướng dẫn viên, nhân viên văn phòng |
| Tiệm hoa | Nhiếp ảnh gia du lịch, chăm sóc cảnh quan, làm vườn |
| Nhà trà | Pha chế, nhân viên thư viện, trợ giảng |
| Quán ăn | Đầu bếp, thợ bánh, chủ quán, buồng phòng |
| Cửa hàng | Thu ngân, bán hàng, lễ tân khách sạn, lễ tân bệnh viện |
| Gara sửa xe | Thợ sửa xe |
| Trạm xăng | Kỹ thuật viên điện nước, nhân viên vệ sinh |
| Công ty giao hàng | Nhân viên kho, chăn nuôi, đánh cá, bán nông sản |

Sau khi mở, chọn nhân sự, kiểm tra dự toán và bắt đầu ca. Sáu cơ sở tại chỗ cho phép tự vận hành hoặc thuê nhân viên. Công ty giao hàng cần tài xế và xe dự phòng. Công ty vận tải tuyển tài xế riêng rồi phân xe và tuyến. Nhân sự và phương tiện đã nhận việc được giữ tới khi đối soát. Ca chạy theo thời gian thực và chỉ trả lãi khi người chơi nhận tiền.

**Sổ tổng hợp** cộng các ca đã đối soát ở tám mô hình. Chi phí ca đã gồm lương NPC và đi lại. Lãi hoạt động bằng doanh thu trừ chi phí ca. Kết quả sau đầu tư trừ thêm vốn mở cơ sở, tuyển tài xế và chi nhánh. Cho thuê xe có sổ riêng. Lương người chơi từ ca nghề được theo dõi riêng từ bản 66.9, kể cả khi chưa mở cơ sở. Các số trên sổ chỉ dùng để theo dõi.

Tài khoản cần [migration 088](../../supabase/migrations/202612220088_enterprise_paths.sql) sau 087. Kiểm tra bằng `npm test`, `node tests/integration/career-pg.mjs`, `CHROME_CHANNEL=chrome node tests/integration/enterprise.mjs` và `CHROME_CHANNEL=chrome node tests/integration/carrier.mjs`.
