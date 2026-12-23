# Phase 67.1–67.2 · Trung tâm thương mại trong thành phố

## Đi làm và mua sắm

1. Trong Hành trình của tôi, mở GPS trên điện thoại và chọn **Bắc Thành Center**. Đỗ miễn phí ở một trong bốn ô hai bên lối đi bộ. Bảng Bãi xe có thể chỉ đường về ô đã đỗ.
2. Đến **Quầy thu ngân** ở giữa sảnh từ 9h đến trước 22h. Chọn ca của Siêu thị Hoa Nắng, xử lý đơn và nhận lương. Ba trung tâm dùng chung nghề thu ngân, kỹ năng và ca đang làm.
3. Mua thực phẩm ở **Siêu thị** bên trái và đồ uống ở **Quán nước** bên phải. Tiền trừ từ ví và hàng vào túi đồ.
4. Chọn **GPS về nhà** để về nơi đang ở. Nếu muốn về khu nhà trọ bằng taxi, tới biển TAXI và đặt xe. Kiểm tra điểm đến trên điện thoại trước khi tìm tài xế. Bãi xe và điểm đón vẫn dùng được ngoài giờ bán hàng.

## Khảo sát đường vào

Tọa độ x, z tính bằng mét trên bản đồ nghề nghiệp.

| Trung tâm | Vị trí | Đường vào và thay đổi |
| --- | --- | --- |
| Vịnh Sao | 333, −366 | Giữ điểm GPS gần 328, −375 và quầy cũ. Thêm tủ kính, đèn, sân lát và biển giờ mở cửa. |
| Hồ Sen Plaza | −367, 257 | Giữ cửa phía hồ ở z ≈ 261 và quầy cũ. Bổ sung lam đứng, mái đón và bảng hiệu. |
| Bắc Thành Center | 420, −124 | Phía đông khu nhà trọ, sảnh ở z ≈ −120. Mở lối qua lan can vào bãi xe, bố trí biển taxi ở z ≈ −108. |

Chạy `node tools/survey-67.mjs` để khảo sát lại. Trong 1.028 vị trí lấy mẫu, nhiều vị trí nằm trên cùng một lô. Loại vị trí x ≈ 358 vì vướng gara cá nhân khi dựng đủ bản đồ. Lô chọn rộng 22 × 22 m, thay một nhà trang trí. Xe taxi đón cách biển khoảng 6 m để tránh lối đi bộ.

## Kiểm tra lại

- `node --test tests/north-center.test.js` kiểm tra va chạm, đường vào bãi, GPS, giờ mở cửa và chuyến taxi.
- `CHROME_CHANNEL=chrome node tests/integration/north-center.mjs` đặt giờ 11h và đưa nhân vật tới các điểm tương tác. Bài thử thao tác trên giao diện rồi chạy chuyến taxi về khu nhà trọ. Từ 20.000 ₫, nhận 25.000 ₫, mua bánh 12.000 ₫ và cà phê 18.000 ₫, trả cước 8.000 ₫, còn 7.000 ₫.
- Với tài khoản trực tuyến, áp dụng migration `202612220089_north_center.sql` sau 088 để máy chủ nhận hóa đơn taxi có Bắc Thành Center.

## 67.4 · Di chuyển giữa các tầng

Từ bảng tương tác tại Vịnh Sao, Hồ Sen Plaza, Bắc Thành Center hoặc sảnh Bến Ngọc Mall, chọn **Sơ đồ tầng · Gửi xe và giao hàng**. Chọn tên tầng để xem trước sơ đồ. Dấu ● trên tên tầng đánh dấu tầng hiện tại. Dùng các nút di chuyển bên dưới để nhân vật đi tới thang. Mỗi lần chỉ dựng chi tiết một tầng trong cảnh 3D của sơ đồ.

| Tầng | Khu vực | Lối đi |
| --- | --- | --- |
| B1 | Ba ô A1–A3, đường xe vào, cửa nhập hàng | Thang máy tới G và L1, cầu thang tới G |
| G | Sảnh và quầy dịch vụ của từng trung tâm | Thang máy hoặc cầu thang tới B1 và L1, thang cuốn tới L1 |
| L1 | Sân nghỉ và kho nhận hàng | Thang máy tới G và B1, cầu thang hoặc thang cuốn tới G |

### Gửi xe

Dừng ô tô hoặc dựng xe đạp trong phạm vi 22 m tính từ tâm trung tâm, xuống xe rồi đến sảnh. Xuống B1, chọn ô trống và kiểm tra số vé trên sơ đồ. Trở lại B1 và chọn **Nhận xe** kèm số ô. Việc gửi xe miễn phí được mô phỏng trong lượt mở sơ đồ. Khi thoát, vé hết hiệu lực và xe vẫn ở vị trí đỗ ngoài phố. Người đến Hải Minh bằng xe khách để xe ở đô thị nên không có xe cá nhân để gửi tại Bến Ngọc.

### Lối giao hàng

Tới B1, chọn **Nhận kiện hàng**, đi thang máy đến L1 và chọn **Giao tại kho L1**. Mỗi lượt có một kiện. Hoạt động này dùng để thử tuyến giao hàng nội bộ, không phát sinh tiền công hoặc thay đổi kho nghề nghiệp. Khi mang hàng chỉ dùng được thang máy. Chọn **Về sảnh G** hoặc Esc để thoát sơ đồ và kết thúc lượt.

### Kiểm tra

- `node --test tests/mall-floors.test.js` kiểm tra tuyến đi, điều kiện gửi xe và bàn giao kiện.
- `CHROME_CHANNEL=chrome node tests/integration/north-center.mjs` đặt giờ và tọa độ nhân vật tại các trung tâm nội đô, đặt xe đạp gần Bắc Thành, thao tác qua giao diện, sau đó kiểm tra ca thu ngân và chuyến taxi.
- `CHROME_CHANNEL=chrome node tests/integration/hai-minh-city.mjs` thử hầm xe và đường về quầy Bến Ngọc trong chuyến đi Hải Minh.

## 67.5 · Mua sắm và giải trí

Tại Vịnh Sao, Hồ Sen Plaza hoặc Bắc Thành Center, mở bảng tương tác trong giờ bán hàng. Ở Hải Minh, đến sảnh Bến Ngọc Mall. Chọn **Mua sắm và giải trí** ngay tại sảnh hoặc lên L1 qua sơ đồ tầng. Bốn trung tâm dùng chung danh mục và hồ sơ mua hàng. Các quầy hoạt động qua giao diện chọn khu, không cần đi bộ đến từng kệ.

| Khu | Sản phẩm | Cách dùng |
| --- | --- | --- |
| Thời trang | Áo san hô 3.500 ₫, áo ngọc bích 4.000 ₫ | Thử và xoay người miễn phí. Mua rồi chọn Mặc áo. Chọn Thay về áo cũ để hiện lại áo trong tủ đồ. |
| Điện máy | Radio 5.000 ₫, đồng hồ bấm giờ 3.000 ₫ | Mở hộp để phát giai điệu hoặc bấm giờ tại quầy. |
| Nội thất | Cây cảnh 15.000 ₫, đèn đọc sách 25.000 ₫ | Giao ngay miễn phí đến nhà được chọn khi đặt. Mở kiện tại nhà hoặc chọn Lắp tại nhà từ quầy. Vật dụng vào ô trống đầu tiên, có thể sắp lại ở phần trang trí nhà. |
| Nhà sách | Vịnh lúc bình minh 1.500 ₫, Phố sau mưa 2.000 ₫ | Đọc thử trang đầu rồi mua để xem cả ba trang. |
| Ẩm thực | Cơm gà 2.500 ₫, mì trộn 2.000 ₫ | Dùng ngay, thêm 10 phút thưởng 5% XP cho công việc áp dụng thưởng bữa ăn. |
| Rạp phim | Chuyến tàu hoàng hôn 3.000 ₫ | Một vé xem phim hoạt hình 12 giây. |
| Trò chơi | Bắt sao 1.000 ₫ | Chạm sao trong 15 giây để tính điểm. |

Hàng còn nguyên được hoàn đủ tiền hoặc đổi sang mẫu kia trong cùng nhóm và thanh toán chênh lệch. Mỗi mã hàng chỉ giữ một chiếc trong đơn tại một thời điểm. Mặc áo, mở thiết bị, mở sách hoặc lắp nội thất sẽ kết thúc quyền đổi trả. Đồ ăn và vé không đổi trả. Vé được trừ khi bắt đầu xem hoặc chơi, kể cả khi đóng sớm.

Bản khách lưu trong hồ sơ trình duyệt. Tài khoản trực tuyến cần [migration 091](../../supabase/migrations/202612220091_mall_retail.sql) sau 090. Máy chủ kiểm tra vị trí, giá, hàng đã mua, quyền đổi trả và ô trống trong nhà.

- `node --test tests/mall-retail.test.js` kiểm tra điều kiện mua, số dư, đổi trả, giao đúng nhà, thưởng bữa ăn và vé một lượt.
- `node tests/integration/career-pg.mjs` kiểm tra giao dịch trên PGlite và chạy migration hai lần.
- `CHROME_CHANNEL=chrome node tests/integration/mall-retail.mjs` đặt giờ và vị trí tại ba trung tâm nội đô, thử mua và trả sách, làm ca thu ngân rồi mua sắm qua L1. Ví từ 45.000 ₫ sau ca còn 15.000 ₫.
- `CHROME_CHANNEL=chrome node tests/integration/hai-minh-city.mjs` kiểm tra thêm mua và trả sách ở Bến Ngọc trong hành trình khứ hồi.

## 67.6 · Điều hành trung tâm

Tại sảnh của Vịnh Sao, Hồ Sen Plaza, Bắc Thành Center hoặc Bến Ngọc Mall, chọn **Điều hành trung tâm**. Giờ mở cửa từ 9h đến trước 22h theo đồng hồ game. Hoàn tất công việc hoặc chuyến xe đang giữ trước khi nhận ca.

| Hình thức | Việc cần làm | Quyết toán |
| --- | --- | --- |
| Bảo vệ | Hướng dẫn khách tìm xe, xử lý ví thất lạc và lối thoát bị chắn | 15.000 ₫ |
| Quản lý quầy | Đưa từng khách đến quầy đổi trả, thu ngân hoặc giao hàng | 20.000 ₫ |
| Thuê quầy L1 | Trả 6.000 ₫ trước khi nhận quầy, phục vụ ba đơn theo thứ tự | Doanh thu 18.000 ₫ trừ vốn hàng 6.000 ₫, nhận 12.000 ₫. Lãi sau tiền thuê 6.000 ₫ |

Mỗi ca gồm ba lượt. Nếu chọn sai, người đầu hàng vẫn chờ. Sau lượt cuối, chọn **Quyết toán** để nhận tiền. **Rời quầy** giữ tiến độ theo địa điểm. Hủy ca sẽ bỏ phần việc đã làm. Nếu hủy thuê, tiền thuê không được hoàn và các đơn dở dang không được trả tiền. Đây là hợp đồng ngắn theo ba đơn, độc lập với việc mua cơ sở kinh doanh ở phase 66.9.

- Từ 21h có nhắc giờ đóng cửa. Lúc 22h, hàng đợi ngừng đón khách, ca dở dang được lưu. Người chơi vẫn có thể quyết toán ca đã hoàn tất, nhận xe B1, lấy hành lý tại Bến Ngọc và rời sảnh. Phim và lượt chơi đã mở được phép kết thúc.
- Thứ Bảy và Chủ nhật có trò săn huy hiệu. Chọn ba biểu tượng đúng liên tiếp. Huy hiệu theo ngày và địa điểm lưu cục bộ trên thiết bị.
- Hàng chờ mô phỏng 8 khách ngày thường, 18 khách cuối tuần, 48 khách vào 11–14h và 17–21h. Chỉ hiện sáu người đầu. Ở tầng G, ba nhóm hình 3D dùng chung hình học cho đầu, thân và chân. Khi rời tầng hoặc đóng cửa, nhóm khách này được gỡ khỏi cảnh.
- Tài khoản trực tuyến cần [migration 092](../../supabase/migrations/202612220092_mall_ops.sql) sau 091. Máy chủ kiểm tra vị trí, thứ tự, thời gian tối thiểu và tiền. Giờ hoạt động và hội cuối tuần dùng đồng hồ mô phỏng phía trình duyệt.

Chạy `CHROME_CHANNEL=chrome node tests/integration/mall-ops.mjs` trên hồ sơ khách. Bài thử đặt vị trí tại Bắc Thành và chỉnh giờ thứ Bảy, lấy 45 khoảng thời gian giữa khung hình ở 10h và 18h trong bảng điều hành, thử đóng cửa giữa ca, mở lại, kiểm tra quyết toán và thử bố cục dọc. Số đo phản ánh bảng điều hành trong Chrome trên máy thử, không đại diện cho cảnh lái xe hoặc điện thoại thật.
