# 64.5 · Trung tâm ven biển Hải Minh

## Đi và về

Mở **Chuyến đi** trên điện thoại hoặc đến máy bán vé gần khu nhà trọ, showroom hay kho công nghiệp. Chọn **Hải Minh**, ghế và số kiện. Dừng phương tiện, xuống ô tô hoặc dựng xe đạp. Đến điểm đón, lên xe và chọn **Xuống xe** khi hết giờ.

Vé thử khứ hồi 12.000 ₫ gồm 24 giây mỗi chiều. Ở Hải Minh, chọn **Bến xe → Quầy vé về đô thị** và đặt chỗ về đúng nơi đã lên xe. Giá chiều về là 0 ₫ vì đã trả trước. Hủy chỗ chiều về vẫn có thể đặt lại. Xe cá nhân và điểm nhận xe giữ nguyên qua các chặng.

## Dạo phố

Dùng WASD, phím mũi tên hoặc chạm tên địa điểm để tự đi bộ. Khu trung tâm có hệ tọa độ riêng. Bến xe ở giữa, khách sạn bên trái và khu thương mại bên phải. Phố biển ở phía trước dãy nhà.

| Điểm | Hoạt động |
|---|---|
| Bến xe | Đặt ghế, chọn hành lý, lên xe về đô thị |
| Khách sạn Hải Đăng | Thuê phòng 302 với giá 4.000 ₫, vào phòng ngắm biển và ra phố |
| Bến Ngọc Mall | Chọn Vào Bến Ngọc Mall để mua đặc sản, quà biển, gửi hành lý hoặc ăn tại bàn nhìn ra vịnh |
| Phố biển | Đi bộ dưới hàng dừa và nhìn ra vịnh |
| Cảng Hải Minh | Dạo sáu khu, xem luồng tàu hàng và quay lại phố |
| Sân bay Hải Minh | Tham quan và bay thử theo hai hướng |

## 67.3 · Bến Ngọc Mall

Chọn **Bến Ngọc Mall** để đi bộ từ bến xe đến sảnh. Nút **Vào Bến Ngọc Mall** mở góc nhìn từng quầy. Từ trong mall có thể đi thẳng tới bến xe (16 m) hoặc cổng cảng (21 m).

| Quầy | Dịch vụ |
|---|---|
| Đặc sản | Bánh dừa 2.000 ₫ và muối tôm Hải Minh 1.500 ₫. Mua nhanh bánh tại sảnh cũng tính vào lượt mua ở quầy. |
| Quà biển | Móc khóa vỏ sò 1.000 ₫ và bưu thiếp 500 ₫. Bộ sưu tập ở quầy hiển thị tổng số quà đã mua qua các chuyến. |
| Hành lý | Gửi và nhận miễn phí tại tủ 08. Tủ mô phỏng trạng thái gửi trong chuyến, tự trả khi về đô thị và không đổi số kiện trên vé. |
| Nhà hàng | Gọi bún cá 1.500 ₫ hoặc nước chanh 500 ₫. Món đã gọi xuất hiện trên bàn hướng ra biển. |

Mỗi món mua một lần mỗi chuyến. Chỉ móc khóa và bưu thiếp được cộng vào bộ sưu tập lâu dài. Tài khoản trực tuyến cần [migration 090](../../supabase/migrations/202612220090_ben_ngoc.sql) sau 089.

Khi tải lại ở Hải Minh, người chơi xuất hiện tại bến xe và giữ phòng, trạng thái mua quà cùng vé đã đặt. Phòng và việc mua bánh chỉ ghi nhận trong lượt ghé thăm, hết hiệu lực khi về đô thị. Không lưu từng bước chân.

## Phạm vi kỹ thuật

Hải Minh là cảnh 3D riêng dành cho đi bộ. Khi đổi cảnh, dữ liệu tuyến đô thị vẫn nằm trong bộ nhớ để khôi phục phương tiện. Chuyến xe dùng [cảnh hành khách và bảng giờ 65.4–65.6](chuyen-di.md), lưu cả trạng thái xuống nghỉ ở Bến Gió. Chưa ghép bản đồ lái xe xuyên vùng. Bản khách dùng lưu trữ cục bộ. Tài khoản cần [migration 081](../../supabase/migrations/202612220081_hai_minh.sql) sau 080, tiếp đến 082 và 083, cùng kết nối để xác nhận giao dịch.

```sh
source "$HOME/.bash_profile"
npm test
npm run build
node tests/integration/career-pg.mjs
CHROME_CHANNEL=chrome node tests/integration/hai-minh-city.mjs
```

Chrome dùng hồ sơ khách mới, tạm ngắt mạng rồi nối lại giữa chặng, tải lại trình duyệt và tua đồng hồ thử để bỏ qua thời gian chờ xe. Kiểm tra SQL cục bộ dùng PGlite, gồm kiểm tra sai thành phố, sai điểm về, giá vé, mua trùng và đóng lượt ghé thăm.


## 69.1 · Cảng Hải Minh và bãi container

Từ bến xe, chọn **Cảng Hải Minh** rồi **Vào cảng Hải Minh**. Từ Bến Ngọc Mall, chọn **Khu cảng · 21 m**. Dùng A/D, mũi tên trái/phải hoặc chọn tên khu để đi dọc đường ven cảng. Đổi hướng nhìn ra biển hoặc vào bờ, xem toàn cảng, nhấn **Ra phố** hoặc Esc để trở về cổng. Các khu cách nhau 50 m.

| Mã | Khu | Công trình |
| --- | --- | --- |
| HM01 | Bến khách | Nhà ga, cầu dẫn và tàu khách |
| HM02 | Bến du thuyền | Cầu nổi và dãy tàu nhỏ |
| HM03 | Cảng hàng hóa | Cầu tàu, cẩu bờ và tàu container |
| HM04 | Kho bãi | Kho trung chuyển, bãi xếp và đường xe tải |
| HM05 | Bến cá | Cầu gỗ, thuyền cá, quầy phân loại hải sản |
| HM06 | Khu bảo dưỡng | Xưởng, triền đà và khung nâng tàu |

**Thử luồng tàu lớn** chạy mô phỏng 30 giây. Tàu qua cửa đê rộng 64 m, quay 90° trong vũng đường kính 88 m rồi dịch ngang vào cầu HM03. Có thể tạm dừng và chạy lại. Mô hình dùng tàu dài 72 m, rộng 14 m, mớn nước 6 m trong luồng sâu 9 m. Kiểm tra hình chữ nhật bao tàu với khoảng đệm 2 m mỗi phía, dự phòng độ sâu 1 m và 3.001 vị trí từ cửa biển vào bến. Khi thử luồng, cầu nổi rộng 28 m lấn vào vùng đệm. Bản hiện tại giới hạn ở 20 m. Đây là số liệu mô phỏng trong game.

**Bãi container ở bản đồ lái xe** nằm tại Bến Cảng hiện hữu. Mở điện thoại → GPS → **Bãi container · Bến Cảng**. Đường nhánh dài khoảng 72 m nối trục chính với đường khu vực, qua ô vàng giữa hai dãy container ở (2222, 17). Hợp đồng kho – cảng vẫn kiểm tra niêm phong tại điểm cũ. Chưa có đường lái xe xuyên vùng sang cảnh đi bộ Hải Minh. Điều khiển tàu, bán vé và chuyển container lên tàu thuộc các bước sau.

Kiểm tra bằng `node --test tests/harbor.test.js`, `CHROME_CHANNEL=chrome node tests/integration/hai-minh-city.mjs` và `CHROME_CHANNEL=chrome node tests/integration/semi.mjs`. Bài Node mô phỏng xe và moóc dọc đường theo hai chiều. Bài Chrome đặt xe ở các điểm thử để kiểm tra ghép moóc, hình ảnh và giao hàng.

## 69.2 · Tập lái tàu ở Hải Minh

Vào **Cảng Hải Minh**, chọn **Tập lái · Tàu máy nhỏ** hoặc **Tập lái · Tàu khách**. Cả hai xuất phát ở ô vàng phía đông cầu HM01. Nên thử tàu nhỏ trước để làm quen với độ trễ khi đảo ga. Đây là chế độ tập tự do trong game, không cần mua vé hay nhận việc.

| Phím | Chức năng |
| --- | --- |
| W/S hoặc ↑/↓ | Đổi từng nấc ga, hai số lùi, trung gian, bốn số tiến |
| A/D hoặc ←/→ | Tăng góc bánh lái trái/phải từng nấc 9°, tối đa 36° |
| C | Trả lái thẳng |
| Space | Về ga 0. Tàu tiếp tục trôi theo quán tính |
| V | Chuyển giữa bám đuôi, buồng lái và góc cao khi cập bến |
| P | Tạm dừng hoặc tiếp tục |
| Esc | Rời tập lái và trở về cầu cảng |

Màn hình có các nút tương ứng. Chọn **Rời bến**, nhấn W một lần rồi quan sát tốc độ. Để giảm tốc, về ga 0 hoặc dùng lực đẩy ngược rồi trả về 0 trước khi tàu bắt đầu lùi. Bánh lái phản ứng theo tốc độ và lực đẩy. Khi chạy lùi, chiều quay đổi theo dòng nước qua bánh lái. Tàu khách 18 × 5 m tăng tốc và đổi hướng chậm hơn tàu máy 6,4 × 2,4 m.

Có thể neo ở **HM01** hoặc **HM02**. Ô vàng theo bến gần nhất. Ra khỏi đầu cầu rồi quay lại, chọn góc **Cập bến** để quan sát từ trên cao. Đưa tâm tàu cách tâm ô tối đa 1,1 m theo chiều ngang và 3 m theo chiều dọc. Giữ thân gần song song với cầu (dưới khoảng 10°), về ga 0, chờ lực đẩy giảm, tốc độ dưới 0,45 m/s và thân tàu ổn định rồi nhấn **Neo tàu**. Nếu bị kẹt, thử trả thẳng bánh lái và đảo ga hoặc chọn **Tập lại**.

Dòng ngang và sóng tăng khi ra xa bờ. Tàu có thể đi giữa hai đầu đê ra vùng nước tập lái. Phạm vi tập, sóng và các thông số vật lý đều được thiết kế cho trò chơi. Rời chế độ này sẽ kết thúc lượt tập. Phân công tuyến, thủy thủ và tính điểm thuộc 69.3.

Kiểm tra bằng `node --test tests/harbor-helm.test.js` và `CHROME_CHANNEL=chrome node tests/integration/harbor-helm.mjs`. Bài Chrome mở thẳng cảnh cảng để thử hai kích thước màn hình.

## 69.3 · Nghề thuyền trưởng

Đến Hải Minh, chọn **Cảng Hải Minh → Vào cảng Hải Minh → Thuyền trưởng**. Xử lý vé xe về đô thị và kết thúc ca khác trước khi nhận tuyến. Ba chuyến đều đi từ HM01 đến HM02 trong vùng nước Hải Minh.

| Tuyến | Tàu | Khách | Điểm dẫn | Mục tiêu | Tiền công tối đa |
| --- | --- | ---: | ---: | ---: | ---: |
| P1 · Tuyến bến khách | Tàu khách | 24 | 4 | 210 giây | 36.000 ₫ |
| E2 · Hải đăng ngoài đê | Tàu cao tốc | 10 | 5 | 180 giây | 48.000 ₫ |
| Y3 · Dạo vịnh | Du thuyền | 6 | 4 | 240 giây | 42.000 ₫ |

1. Phân công ba người khác nhau canh luồng, phụ trách an toàn khách và buộc dây. Kiểm vé và phát áo phao cho hai nhóm khách. Chỉ khi đủ khách mới được rời bến.
2. Dùng cách lái của 69.2. Bắt đầu với ga 2 để ra khỏi cầu. Theo chỉ dẫn và cờ cam, vào trong vòng vàng bán kính 10 m rồi nhấn **Xác nhận điểm dẫn**. Tàu chờ xác nhận ở từng điểm. Đồng hồ tính từ khi rời bến, gồm cả thời gian tạm dừng.
3. Sau điểm cuối, có thể bật **Bù dòng** để thủy thủ hỗ trợ căn ngang khi thân tàu gần song song với cầu và tốc độ dưới 3 m/s. Đưa tàu vào ô vàng HM02, trả ga 0, chỉnh thân gần song song với cầu và neo. Chọn **Trả khách và đánh giá** để nhận tiền. Nếu bàn giao giữa đường, chuyến kết thúc và không có tiền công.
4. Tải lại sẽ khôi phục phân công và số khách. Khi đang lái, tàu khởi động lại từ điểm dẫn đã xác nhận gần nhất hoặc HM01. Thời gian xuất phát được giữ nguyên.

Điểm tổng hợp gồm an toàn 50%, độ êm 30% và đúng giờ 20%. Va chạm bị trừ 25 điểm an toàn mỗi lần. Tăng tốc, hãm hoặc rẽ gắt tích lũy mức xóc. Mỗi đơn vị xóc trừ 3 điểm êm. Mỗi giây trễ trừ 1 điểm đúng giờ. Từng mục có thang 0–100. Tiền công bằng mức tối đa nhân với (50 + điểm tổng hợp) / 150, làm tròn xuống.

Tài khoản trực tuyến cần [migration 097](../../supabase/migrations/202612220097_captain.sql) sau 096. Kiểm tra bằng `node --test tests/captain.test.js`, `node tests/integration/career-pg.mjs` và `CHROME_CHANNEL=chrome node tests/integration/captain.mjs`.

## 69.4 · Hành khách Hải Minh ↔ Vịnh Ngọc

Tại **Cảng Hải Minh**, chọn **Bến khách** (HM01) rồi **Vé tàu Vịnh Ngọc**. Tàu đi Đảo Ngọc Trai. Đây là hành trình riêng của Hải Minh. Các tour ngắn từ Hồ Sen vẫn hoạt động như trước.

| Vé một chiều | Chỗ | Giá |
|---|---|---:|
| Ghế cửa sổ | A1, A2, B1, B2 | 2.000 ₫ |
| Cabin | C1, C2 | 4.000 ₫ |

- Vé đi cần số dư đủ trả vé và còn lại tối thiểu 2.000 ₫ để có thể về bằng ghế thường. Vé về mua riêng trên đảo và có thể chọn hạng khác. Chỉ hoàn vé trước khi làm thủ tục. Nếu đang giữ vé xe về đô thị, hủy vé xe tại quầy bến xe trước.
- Chọn 0, 1 hoặc 2 kiện miễn phí rồi làm thủ tục. Nhấn **Qua cầu dẫn**, chờ nhân vật lên tàu trong 4,5 giây. Chọn vào đúng ghế hoặc cabin để khởi hành.
- Mỗi chiều mất 32 giây. Nhấn **Lên boong**, kéo ngang để đổi hướng nhìn và nhấn **Về ghế** hoặc **Về cabin** để quay lại. Khi tàu đã cập bến, chọn xuống, qua cầu dẫn và nhận lại hành lý.
- Trên đảo, chọn cầu tàu, bãi biển hoặc nghỉ tại hiên bungalow. Đây là các góc trải nghiệm 3D trong khu nghỉ, không có phí lưu trú. Mở **Quầy vé về Hải Minh**, chọn chỗ và gửi lại đúng số kiện đã nhận.
- Tải lại giữ nguyên vé, hành lý và mốc thời gian của từng chặng. Trở về HM01 xong có thể ra phố, về bến xe và dùng lượt xe về đô thị. Xe đã gửi và các giao dịch trong chuyến thăm Hải Minh vẫn được giữ.

Tài khoản trực tuyến cần [migration 098](../../supabase/migrations/202612220098_bay_trip.sql) sau 097. Kiểm tra bằng `node --test tests/bay-trip.test.js`, `node tests/integration/career-pg.mjs` và `CHROME_CHANNEL=chrome node tests/integration/bay-trip.mjs`. Bài Chrome đặt hồ sơ thử ở cổng cảng và tua đồng hồ chờ, dùng cabin C2 lượt đi và ghế A1 lượt về.

## 69.5 · Ca vận tải biển

Vào cảng Hải Minh, chọn **Cảng hàng hóa** và chờ đi bộ tới HM03. Mở **Ca vận tải biển**. Hàng từ hợp đồng Container kho – cảng hoàn thành theo chiều kho → cảng sau khi cập nhật được lấy theo thứ tự giao. Khi hàng chờ trống, xe NPC giao một container mới. Mã CT trên phiếu là 12 ký tự đầu của UUID bỏ dấu gạch. Hệ thống đối chiếu UUID đầy đủ.

1. Điều độ chọn phiếu trùng niêm phong 18 tấn. Thủy thủ tháo chốt rơ-moóc.
2. Hạ móc, khóa, nâng, dịch phải, hạ và nhả trên boong. Chằng hàng trước khi tàu rời bến.
3. Thuyền trưởng chọn hướng và tốc độ theo ba lệnh luồng. Tàu tự chạy từng chặng trên sơ đồ. Chờ tới VN01 rồi buộc dây và tháo chằng.
4. Cẩu ngược sang trái xuống xe nhận. Điều độ ký đúng phiếu để nhận 320.000 ₫. Bàn điều độ giữ biên nhận gần nhất.

Ca này dùng sơ đồ 2D và luân phiên bốn vai. Mỗi thao tác lưu trong hồ sơ, tải lại tiếp tục bước đang làm. Hoàn tất ca để quay về cảng Hải Minh. Tài khoản online cần migration 099 sau 098. Thử cục bộ bằng node tests/integration/career-pg.mjs và CHROME_CHANNEL=chrome node tests/integration/sea-freight.mjs.

## 69.6 · Thủy triều và lưu giữa biển

Trong **Cảng hàng hóa → Ca vận tải biển**, nút nhận ca thường giữ tuyến 69.5. Ba nút tình huống mở các ca mô phỏng có cùng mức công.

- **Triều thấp**. Ở điểm dẫn đầu tiên, nhường tàu cắt ngang. Độ sâu tại đây dao động từ 5 đến 9 m theo chu kỳ 24 giây trong game. Khi độ sâu nhỏ hơn mớn nước 6 m, chờ triều lên hoặc đổi sang luồng 8 m đến VN02. Chạy thẳng lúc cạn khiến tàu mắc cạn và phải gọi cứu hộ.
- **Hàng nguy hiểm**. Xác nhận nhãn và khoang cách ly trước khi tháo chốt xe. Áp dụng cùng quy tắc triều và tàu cắt ngang.
- **Bão ngoài khơi**. Sau chặng đầu, luồng đóng. Hủy chuyến để về HM03. Khi cứu hộ, hủy hoặc tự dừng chuyến, không trả công và đưa hợp đồng xe tải về đầu hàng chờ. Xe NPC cấp hàng mới ở ca sau.

**Lưu và tạm dừng** giữ thời gian chặng, triều, bến và mã hàng qua lần tải lại. Bấm tiếp tục để chạy lại đồng hồ. Nếu chỉ đóng trang, thời gian chặng vẫn trôi. Hệ thống trả về bàn điều độ HM03 khi kết thúc ca.

Trên tàu khách HM01 ↔ Đảo Ngọc Trai, chọn **Lên boong** rồi dùng bốn nút để đi trong phạm vi lan can khi tàu đổi hướng. Camera dùng hệ tọa độ thân tàu.

Tài khoản online cần migration 100 sau 099. Thử bằng tests/marine.test.js và tests/integration/{career-pg,bay-trip,sea-freight}.mjs.

## 70.1 · Hai sân bay

Từ phố Hải Minh, chọn **Sân bay Hải Minh** ở đầu tây, rồi **Vào sân bay Hải Minh**. Chọn góc nhìn nhà ga, kho hàng, đài kiểm soát, sân đỗ, đường lăn hoặc hai đầu đường băng. Đổi hướng trước khi thử cất hoặc hạ cánh tự động. Nút Ra phố đưa người chơi về lối vào. Thử nghiệm không thu tiền và không đổi vé, hành lý hoặc xe gửi.

| Hạng mục | Bắc Thành | Hải Minh |
|---|---|---|
| Tâm đường băng trong game | (1245, −867) | (0, 0) trong cảnh riêng |
| Hai đầu theo trục X | 1005 và 1485 | −240 và 240 |
| Đường băng | 480 × 36 m | 480 × 36 m |
| Đường lăn song song | Z = −909 | Z = 42 |
| Sân đỗ | B2, giữ các điểm GPS | Bốn vị trí, hai cầu dẫn |

**Khảo sát bản đồ.** Đường băng cũ 230 × 28 m có đầu tây X = 1005. Mô hình thử 64.2 cho thấy đường bay dốc 14% từ đầu này gặp địa hình sau 150 m. Trong 300 m về tây có đường đèo và lan can. Phía đông ít địa hình cao hơn. Mở thêm 250 m về đông giữ nguyên các điểm làm việc và tránh di dời ga sang dải thử X = −1440 vốn cắt hai đường tự sinh. Tuyến 4/-3/z được đưa vòng qua đầu đông, giữ hai nút cũ.

**Kiểm tra trong game.** Chạy tests/airfields.test.js để quét nền theo bước 5 m, kiểm tra vật cản, hai đường nối, các hướng bay và TX246. Mô hình thử dùng 340 m chạy đà, độ dốc 32% và lấy mẫu mỗi 2 m tới 900 m sau điểm nhấc bánh. Đây là tham số mô phỏng thu nhỏ. TX246 vẫn dùng chu kỳ 120 giây. Vé, thủ tục, băng chuyền và các hoạt động trong nhà ga thuộc 70.2.

## 70.2 · Nhà ga đi và đến

- **Bắc Thành**. Trong hành trình tự do, đặt GPS tới Sân bay · Ga đến A. Đỗ xe, xuống đi bộ trong phạm vi 15 m quanh (1060, −744), chọn **Vào nhà ga Bắc Thành**.
- **Hải Minh**. Chọn Sân bay Hải Minh trên phố, đi đến cổng, vào sân bay và chọn **Vào nhà ga**.

Bảng dùng chu kỳ 120 giây của TX246. Hải Minh lệch 60 giây so với Bắc Thành. TX246 đến Bắc Thành, TX247 là mã mô phỏng cho chiều ngược lại. Mục **4 ca mặt đất** lấy tên và điểm làm việc từ các hợp đồng hiện có. Khi làm việc, HUD hiển thị thông tin chuyến. Ca đón khách vẫn theo mốc hạ cánh đã giao trong hợp đồng.

**Ga đi** cấp vé thử cho lượt gần nhất còn tối thiểu 12 giây. Chọn 0–2 kiện, đối chiếu mã vé và vào phòng chờ. Cửa A1 ở Bắc Thành hoặc H1 ở Hải Minh mở trước giờ khởi hành 40 giây. Nếu lỡ lượt, về bảng lấy vé khác. Lên xe buýt đến vị trí đỗ B2 hoặc H2.

**Ga đến** cho thử xe buýt từ sân đỗ tới sảnh nhận hành lý. Mở trực tiếp từ bảng để thử với hai kiện hoặc chuyển từ bài ga đi để giữ số kiện và dùng mã chuyến đến. Đối chiếu từng thẻ trên băng 01 hoặc 02. Không ký gửi thì đi thẳng ra sảnh.

Bài thử tại ga không đổi thành phố, không thu phí, không ghi vé vào hồ sơ. Ra khỏi ga hoặc tải lại sẽ kết thúc bài thử. Chặng hành khách liên thành phố thuộc 70.5.

## 70.3 · Trường bay

Ở phố Hải Minh chọn **Sân bay Hải Minh → Vào sân bay Hải Minh**. Đổi hướng nếu muốn rồi chọn **Trường bay**. Chọn gió ngang −3 hoặc +3 m/s hay lặng gió. Bật trợ lái để quan sát vòng bay mẫu, hoặc tắt để tự lái. Đây là mô hình thu nhỏ trong game.

| Bài tập | Điều kiện đạt |
|---|---|
| Cất cánh | Rời đường băng và đạt 30 m |
| Hạ cánh | Từ chặng cuối, hạ nhẹ và dừng trong đường băng |
| Bay một vòng | Qua 19 điểm dẫn theo thứ tự rồi hạ cánh và dừng |

| Thao tác | Bàn phím | Tay cầm chuẩn |
|---|---|---|
| Tăng / giảm ga | W / S | RT / LT |
| Lái hướng trái / phải | A / D | Cần phải ngang |
| Nghiêng cánh | ← / → | Cần trái ngang |
| Nâng / hạ mũi | ↓ / ↑ | Kéo / đẩy cần trái |
| Phanh mặt đất | Space | A |

Giữ các nút trên màn hình để lái bằng cảm ứng. Phím P hoặc nút tạm dừng giữ nguyên trạng thái. Khi cửa sổ mất tiêu điểm, bài tập tự dừng. Trong chế độ trợ lái, máy bay tự chỉnh ga, độ nghiêng và góc mũi theo điểm dẫn, người chơi có thể can thiệp. Khi tắt trợ lái, ga giữ nguyên sau khi nhả nút, cánh và mũi trở dần về trung tính.

Sơ đồ lấy chiều cất cánh làm trục ngang từ trái sang phải. Vàng là mục tiêu kế tiếp, đỏ là máy bay. Mô phỏng tính lực nâng, lực cản và gió ngang theo thời gian, dùng khối lượng quy ước 720 kg. Bài tập không tính tiền, không lưu điểm hoặc thay đổi vị trí nhân vật ngoài sân bay.

## 70.4 · Phi công chở khách

Chọn **Sân bay Hải Minh → Vào sân bay Hải Minh → Phi công chở khách → Nhận chuyến TX246**. Đây là ca riêng trên tuyến mô phỏng thu nhỏ Hải Minh H2 → Bắc Thành B2, chở 18 khách. Ca không làm thay đổi đồng hồ TX246 của bảng chuyến hoặc di chuyển hồ sơ hành khách giữa hai thành phố.

1. Xác nhận nguồn điện và động cơ, đồng hồ và cánh lái, khách và cửa cabin. Danh sách kiểm tra hiển thị trên màn hình điều khiển.
2. Bấm **Tiếp tục** để lăn theo tuyến dẫn ra đường băng. Có thể giữ phanh để dừng. Khi tới vị trí chờ, bấm **Xác nhận chặng**.
3. Cất cánh qua 30 m rồi bay ở độ cao khoảng 75 m tới điểm bàn giao. Mỗi chặng bắt đầu ở trạng thái tạm dừng. Có thể tắt trợ lái và dùng các điều khiển của trường bay.
4. Khi tiếp cận, có thể hạ trực tiếp, chọn **Bay lại** để bắt đầu từ mốc bay lại và vòng về đường băng, hoặc **Chuyển sân về Hải Minh** để bắt đầu chặng quay lại sân dự bị. Khi chuyển sân, đường bay đổi hướng và vị trí đỗ đổi sang H2.
5. Dừng trên đường băng, xác nhận rồi lăn về sân đỗ. **Chốt ca** trả 480.000 ₫ tại B2 hoặc 240.000 ₫ tại H2. Hủy ca không nhận công. Biên nhận gần nhất ghi số lượt bay lại, sân đỗ và tiền công.

Tải lại trang sẽ vào đầu chặng đã lưu gần nhất. Các chặng bay bắt đầu từ mốc mô phỏng định sẵn, vị trí dừng sau hạ cánh được giữ cho chặng lăn vào. Kết thúc ca trở lại Hải Minh, giữ xe gửi và điểm về. Tài khoản online cần migration 101 sau 100. Kiểm thử bằng tests/pilot.test.js, tests/integration/pilot.mjs và tests/integration/career-pg.mjs.

## 70.5 · Hành khách bay liên thành phố

Ở Bắc Thành, dựng xe hoặc xuống đi bộ tại bến Khu nhà trọ, Showroom hoặc Kho công nghiệp. Mở **Quầy vé → Máy bay → Gọi taxi ra sân bay**. Có thể mở **Chuyến đi** trên điện thoại để đặt GPS đến bến. Tại Hải Minh, tới bến xe và mở **Quầy vé về đô thị → Máy bay**. Nhận lại hành lý trong tủ Bến Ngọc trước khi bay về.

- TX247 đi Hải Minh và TX246 về Bắc Thành. Khứ hồi 16.000 ₫ gồm taxi và xe đón ga đến. Lượt về từ Hải Minh không thu thêm phí, kể cả khi đến bằng xe khách. Hủy trước khi lên xe buýt sân đỗ sẽ hoàn đúng số tiền đã trả cho lượt đang đặt.
- Chọn ghế trong hai hàng. A và D sát cửa sổ, B và C gần lối đi. Quầy 01 nhận 0–2 kiện. Mã chuyến và mã vé đi cùng thẻ hành lý. Soát vé, qua cửa A1 hoặc H1, đi xe buýt, lên máy bay và cài dây an toàn.
- Chuyến bay riêng kéo dài 48 giây trong game, có thể kéo ngang ngắm cảnh hoặc tua đến ga đến. Đồng hồ vẫn chạy khi tải lại. Tua không bỏ qua xe buýt, băng chuyền hoặc chặng đi tiếp. Không ký gửi thì ra thẳng sảnh đón.
- Xe đưa tới khách sạn Hải Đăng. Thuê phòng 302 riêng với giá 4.000 ₫. Khi về tới bến gốc, dùng GPS đến xe đã gửi rồi nhận lại xe. Mục Vào nhà ga của 70.2 vẫn là bài thực hành miễn phí.

Cần migration 102 sau 101 cho tài khoản online. Kiểm thử tại tests/air-passenger.test.js, tests/integration/career-pg.mjs và tests/integration/air-passenger.mjs.

## 70.6 · Việc làm hàng không

Vào **Sân bay Hải Minh → Vào sân bay Hải Minh → Việc làm hàng không**. TX246C là chuyến hỗn hợp mô phỏng từ H2 đến Bắc Thành B2. Mỗi người chơi có một hồ sơ chuyến riêng, dùng chung qua bốn nghề. Hồ sơ này tách biệt với vé TX246 và TX247 của hành khách.

Chọn nghề bắt đầu. NPC thực hiện các bước trước đó, tiền công chỉ tính cho phần người chơi hoàn tất. Khi kết thúc một nghề, hệ thống cộng tiền và mở bước bàn giao tiếp theo. Có thể rời ca mà vẫn giữ công đã nhận. Thời gian tối thiểu của mỗi ca mặt đất và cabin là 5 giây.

| Nghề | Việc thực hiện | Công |
|---|---|---|
| Nhân viên làm thủ tục | Chọn ghế trống và xác nhận số kiện của từng khách. Thẻ kiện gồm mã chuyến, ghế và số thứ tự | 35.000 ₫ |
| Tiếp viên | Đón đúng khách theo ghế, đáp ứng yêu cầu từng khách, kiểm tra dây và lối đi | 42.000 ₫ |
| Điều phối sân đỗ | Chọn H2, quét ba thẻ, xếp hai pallet vào khoang A và B, thu xe phục vụ | 48.000 ₫ |
| Phi công hàng hóa | Xác nhận tổng khối lượng pallet, kiểm tra khoang, lăn ra, bay và đỗ theo quy trình 70.4 | 480.000 ₫ ở B2, 240.000 ₫ khi chuyển sân về H2 |

Tải lại trang để tiếp tục bước đã lưu. Hủy phần bay đưa người chơi về phiếu tải, giữ nguyên danh sách và công đã trả. Tổng công nếu làm đủ bốn nghề và đỗ tại B2 là 605.000 ₫. Màn hình việc làm hiển thị biên nhận gần nhất.

Tài khoản online cần migration 103 sau 102. Kiểm thử bằng tests/air-ops.test.js, tests/integration/career-pg.mjs và tests/integration/air-ops.mjs.

## 70.7 · Thời tiết và khôi phục chuyến

- **Phi công TX246 và TX246C**. Ở bước kiểm tra buồng lái đầu tiên, chọn **Tập bay trong mưa**. Mây thấp, mưa và sương giảm tầm nhìn, gió ngang thay đổi, đường băng ướt làm giảm lực phanh. Xe phục vụ cắt ngang lúc bắt đầu chạy đà. Trợ lái chờ 12 giây. Khi tự lái, giữ phanh chờ xe rời đường băng. Va chạm thân hoặc cánh làm hỏng lượt thử, có thể thử lại chặng.
- **Hành khách TX246 và TX247**. Khi chọn ghế, bật **Thử mưa và chậm chuyến**. Cửa ra máy bay mở trễ 12 giây. Nếu ký gửi, kiện cuối đến sau 15 giây tính từ lúc vào băng chuyền. Có thể nhận kiện sẵn có trước. Tua chuyến không bỏ qua thời gian nhận hành lý. Chuyến thường vẫn giữ lịch cũ.
- **Chuyển vùng**. Cảnh bay dùng vùng chuyển tiếp giữa Hải Minh và Bắc Thành. Tọa độ chặng tiếp cận của phi công được quy đổi về cùng hệ tọa độ với chặng hành trình. Hành khách qua vùng giữa ở độ cao mô phỏng trên 300 m.
- **Tải lại**. Hồ sơ giữ chặng, lựa chọn thời tiết, thời hạn và các thẻ đã nhận. Máy bay đang tập lái trong ca nghề được lưu trong sessionStorage mỗi 750 ms và khi rời trang. Tải lại cùng tab để khôi phục ở trạng thái tạm dừng, rồi bấm **Tiếp tục**. Nếu đóng tab, đổi thiết bị hoặc không có bản ghi hợp lệ, bắt đầu lại từ mốc hồ sơ. Không áp dụng lưu giữa chặng cho trường bay tự do 70.3.

Các mốc thời gian và hiệu ứng là quy ước của game. Tài khoản online cần migration 104 sau 103. Kiểm tra bằng tests/air-weather.test.js, tests/integration/career-pg.mjs, tests/integration/pilot.mjs và tests/integration/air-passenger.mjs.

## 71.1 · Thử boong tàu sân bay

Tại cảng Hải Minh, mở **Thử boong tàu sân bay** để vào mô phỏng riêng trên tàu Hải Âu 71. Về cảng sẽ kết thúc phiên. Cất và hạ cánh vẫn khóa.

- Chọn **Đi bộ** hoặc **Kéo máy bay** rồi giữ WASD, phím mũi tên hoặc nút cảm ứng. W hướng về mũi tàu. Chuyển giữa góc thang nâng, bám theo và toàn tàu.
- Thang đi 8 m trong 6 giây. Thử hạ cả hai, kéo máy bay về phía mũi cho tới khi ra hẳn khỏi thang rồi nâng người lên. Mép thang phải trống, người và máy bay không thể đi qua hố trống.
- Trong **Gió, hướng tàu và tải mô hình**, so sánh 1, 5 và 10 máy bay cùng góc nhìn. Đổi gió 0, 7, 16 m/s và hướng vòng. Tàu chạy 5 m/s nên ống gió vẫn chỉ gió tương đối khi lặng gió. Gió tác động lên độ lắc của tàu. Máy bay được giữ trên boong khi không kéo.
- Bảng đo lấy mẫu khoảng 0,33 giây một lần, hiển thị FPS, lệnh vẽ, tam giác và sai số lớn nhất trong phiên giữa vị trí thế giới của ba đối tượng và phép biến đổi từ tọa độ tàu. Chạy `node --test tests/deck-lab.test.js` để thử 20 lượt nâng hạ và `CHROME_CHANNEL=chrome node tests/integration/deck-lab.mjs` để kiểm tra giao diện.

## 71.2 · Tham quan Hải Âu 71

Tại **Cảng Hải Minh → Bến khách HM01**, chọn **Tàu trung chuyển Hải Âu 71** rồi **Lên tàu ra Hải Âu 71**. Chuyến tham quan miễn phí, mỗi chiều mất 24 giây mô phỏng. Tàu đi qua cửa đê chắn sóng, vòng qua đuôi tàu sân bay đang neo và cập mạn phải.

- Chọn khoang chứa, boong bay hoặc đài quan sát để chuyển điểm. Giữ A/D, phím mũi tên trái/phải hoặc nút cảm ứng để đi dọc lối dành cho khách. Nút góc nhìn chuyển giữa chân dung, nhìn về mũi và nhìn về đuôi.
- **Chụp ảnh lưu niệm** lưu khung hình 3D dưới dạng JPEG kèm tên điểm và ngày chụp. Mở **Máy ảnh → Album** trên điện thoại trong game để xem lại. Album dùng IndexedDB theo tài khoản hoặc khách, tối đa 60 ảnh trên trình duyệt hiện tại.
- **Đón tàu về Hải Minh** dùng được từ cả ba điểm. Chọn **Lên bờ tại Hải Minh** khi tàu cập bến. Chuyến đi chỉ tồn tại trong phiên, ảnh đã lưu vẫn còn sau khi tải lại. Khu thử boong 71.1 mở riêng, cất hạ cánh vẫn khóa.

Kiểm tra bằng `node --test tests/carrier-tour.test.js` và `CHROME_CHANNEL=chrome node tests/integration/carrier-tour.mjs`.

## 71.3 · Ca làm việc trên Hải Âu 71

Vào **Hải Minh → Cảng → Bến khách HM01 → Lịch và ca Hải Âu 71**. Đây là lịch mô phỏng riêng của từng hồ sơ. Chọn **Chờ đến…** để chuyển khung giờ khi chưa nhận việc. Bàn giao thành công tự chuyển lịch. Hủy ca giữ nguyên giờ và không trả công.

| Giờ mô phỏng | Ca | Công việc | Tiền công |
|---|---|---|---|
| 08:00–12:00 | Hướng dẫn viên | Đón hai khách, giới thiệu khoang chứa, boong bay và đài quan sát theo thứ tự, đưa đoàn về HM01 và điểm danh | 85.000 đ |
| 13:00–17:00 | Nhân viên boong | Đóng tuyến khách, hạ thang, giữ nút kéo máy bay ra khỏi thang, nâng thang trở lại | 75.000 đ |
| 17:00–20:00 | Điều khiển tàu sân bay | Đi qua hai điểm dẫn, giảm ga và neo ở điểm cuối | 145.000 đ |

Chỉ mở tàu trung chuyển cho khách trong khung tham quan. Ca giờ bay tập trung vào phục vụ máy bay trên boong. Cất hạ cánh dành cho 71.4. Phòng thử 71.1 chạy độc lập.

Mỗi chặng lái bắt đầu đứng yên tại điểm dẫn trước. Chọn ga và bẻ lái trái/phải, trả bánh lái về giữa khi gần đúng hướng. Đưa tâm tàu vào vòng 32 m rồi xác nhận. Ở chặng cuối, nếu đang chạy 12 m/s, giảm ga về 0 khi còn khoảng 46 m để dừng trong vòng 24 m với tốc độ dưới 0,5 m/s. Có thể thử lại từng chặng. Tải lại sẽ khôi phục bước đã xác nhận gần nhất, không lưu chuyển động từng khung hình.

Tài khoản online cần migration `202612220105_carrier_duty.sql` sau 104. Máy chủ kiểm tra lịch, thứ tự và thời gian tối thiểu của từng bước. Trình duyệt kiểm tra chuyển động 3D và vị trí. Chạy `node --test tests/carrier-duty.test.js`, `node tests/integration/career-pg.mjs` và `CHROME_CHANNEL=chrome node tests/integration/carrier-duty.mjs` để kiểm tra.

## 71.4 · Huấn luyện bay Hải Âu 71

Từ bến HM01 ở Hải Minh, mở **Lịch và ca Hải Âu 71**. Chờ đến khung 13:00–17:00 rồi chọn **Huấn luyện bay Hải Âu 71** trước khi nhận ca. Bài tập riêng theo phiên, không tính tiền công hoặc ghi kết quả vào hồ sơ.

1. Chọn hướng tàu và bắt đầu tiếp cận. Có thể đảo hướng giữa bài. Trợ lái mặc định bám đường xuống và tim boong. Dùng A/D để chỉnh ngang và W/S để lên hoặc xuống, hoặc giữ các nút cảm ứng. Khi tắt trợ lái, tự chỉnh độ cao và độ lệch. Bài tập tự điều tiết tốc độ tiến.
2. Đáp giữa hai vạch vàng, cách tâm tàu từ 90 đến 20 m về phía đuôi. Giữ lệch ngang trong 4 m, tốc độ ngang không quá 3 m/s và tốc độ hạ không quá 3,3 m/s so với boong. Bật phanh ngay khi chạm. Dừng quá xa về phía mũi sẽ thiếu đường chạy.
3. Khi dừng, thử cho tàu đổi hướng rồi chọn **Cất cánh**. Nhấn **Nâng mũi** từ 22 m/s trước khi ra khỏi boong. Trở về sân bay Hải Minh và phanh sau khi chạm đường băng. Phím cách thực hiện thao tác tương ứng mỗi giai đoạn. Có thể tạm dừng và thử lại.
4. Tọa độ bay lấy theo thế giới. Vận tốc tương đối dùng hai vị trí liên tiếp trong hệ tọa độ boong, tính cả chuyển động quay và lắc. Khi bánh chạm boong, máy bay chạy theo hệ tọa độ tàu. Camera bám hướng qua bộ lọc theo thời gian, giữ đường chân trời ổn định.

Kiểm tra bằng `node --test tests/carrier-flight.test.js` và `CHROME_CHANNEL=chrome node tests/integration/carrier-flight.mjs`.

## 72.1 · Du lịch liên tuyến

Tại Bắc Thành, mở **Điện thoại → Chuyến đi → Du lịch liên tuyến** hoặc dùng quầy vé. Chọn điểm đi ở biểu mẫu vé, nhập ngân sách, ngày giờ phải về theo đồng hồ thiết bị và số giây dự phòng mỗi lần nối chuyến. Chọn xe khách hoặc máy bay, Hải Minh hoặc thêm Vịnh Ngọc, và yêu cầu khách sạn nếu cần.

- Lịch ưu tiên nhiều điểm, sau đó tới giá thấp và về sớm. Mức chi bị giới hạn bởi số dư ví. Giá khứ hồi đường bộ hoặc hàng không đã bao gồm lượt về đúng bến ban đầu. Dự toán đi đảo tính ghế thường cả hai chiều. Phòng 302 tại Hải Đăng tính theo giá nhận phòng hiện tại.
- Ví dụ với 20.000 đ và đủ thời gian, có thể đi xe khách khứ hồi 12.000 đ, thuê phòng 4.000 đ và mua hai vé tàu 2.000 đ mỗi lượt. Mua quà, nâng hạng cabin và phát sinh do đổi lịch nằm ngoài dự toán.
- Mỗi chặng hiển thị giờ bắt đầu, kết thúc, giá và thời gian chờ. Giờ chạy xe khách làm tròn theo lịch bến. Thời lượng bay tính cả taxi, xe sân đỗ, xe đón và 30 giây dự phòng thủ tục. Thời gian dạo phố, nhận phòng và tham quan là ước tính. Cần kiểm tra giờ mở cửa trong game.
- **Lưu hành trình** lưu một lịch trên trình duyệt theo tài khoản hoặc khách. Dùng **Chọn chặng này tại quầy** rồi mua vé theo luồng hiện có. Tại Hải Minh, mở lịch để đi bộ đến điểm tiếp theo. Nhận phòng tại khách sạn, đánh dấu đã tham quan khi đến phố biển hoặc trung tâm thương mại. Mua vé đi và về tại bến khách HM01 và bến đảo. Bỏ lịch vẫn giữ nguyên vé và phòng.
- Chụp ảnh ở Hải Minh và trên đảo, mở **Album theo thành phố** hoặc **Máy ảnh → Album**. Ảnh cũ được phân nhóm theo tên địa điểm, mặc định Bắc Thành nếu không xác định được.

Kiểm tra bằng `node --test tests/itinerary.test.js` và `CHROME_CHANNEL=chrome node tests/integration/itinerary.mjs`.

## 72.2 · Du lịch cùng bạn

Đăng nhập rồi mở **Điện thoại → Chuyến đi → Du lịch cùng bạn**. Nhập tên hiển thị, chọn xe khách hoặc máy bay đi Hải Minh và tùy chọn nối tàu ra Vịnh Ngọc. Nếu có lịch 72.1, hệ thống lấy phương tiện và tuyến từ lịch đó. Chọn hàng ghế rồi bấm **Tạo nhóm và lái**. Gửi mã riêng cho tối đa hai người bạn. Bạn bè nhập tên và mã tại cùng màn hình rồi chọn **Vào nhóm** trước khi khởi hành.

- Một người lái và hai ghế khách cùng hàng. Hàng 1 tương ứng ghế xe 1–2, máy bay 1A–1B và tàu A1–A2. Hàng 2 tương ứng 3–4, 2A–2B và B1–B2. Mỗi tài khoản chỉ tham gia một nhóm. Máy chủ khóa phòng khi cấp ghế.
- Đây là chuyến ngắm cảnh theo tuyến định sẵn. Người lái khởi hành, giảm tốc, dừng, tiếp tục, chuyển chặng và giao lái. Cả nhóm đi cùng tiến độ qua các vùng, dừng chờ ở mỗi điểm nối. Chuyến nhóm độc lập với vị trí, vé, phòng và ví cá nhân.
- **Giao lái** đổi chỗ với hành khách đang online. **Rời nhóm** trả ghế và chuyển quyền ngay nếu còn bạn. Đóng cửa sổ chỉ ngừng gửi tín hiệu. Sau 20 giây mất kết nối, chuyến dừng, người online ở ghế khách đầu tiên tiếp quản. Mở lại để khôi phục theo tài khoản. Trong lúc chờ khởi hành, ghế khách vắng quá 90 giây có thể cấp lại. Phòng không hoạt động hơn một giờ được dọn khi tạo nhóm mới.
- Cần migration `202612220106_travel_party.sql` trên Supabase. Máy khách đồng bộ mỗi 2 giây khi cửa sổ nhóm đang hiển thị, nội suy tối đa 6 giây nếu mất mạng. Máy chủ giữ mốc thời gian, vai trò, ghế và phiên bản lệnh. Không cần cấp quyền đọc trực tiếp các bảng.
- Kiểm tra bằng `node --test tests/travel-party.test.js`, `node tests/integration/travel-party-pg.mjs` và `CHROME_CHANNEL=chrome node tests/integration/travel-party.mjs`. Bài Chrome dùng ba phiên và PostgreSQL cục bộ, rút ngắn thời gian bằng cách dịch mốc máy chủ trong dữ liệu thử.

## 72.3 · Kiểm tra vé, ví và khôi phục

Tại **Chuyến đi** hoặc quầy vé, chọn tuyến xe khách đi hoặc về Hải Minh. **Giờ xe** cho phép giữ chỗ trên chuyến cố định hoặc chọn chuyến kế tiếp lúc lên xe. Dùng **Làm mới giờ xe** nếu các lựa chọn đã qua. Khi áp dụng lịch 72.1, quầy điền giờ dự kiến còn hiệu lực. Giờ hiển thị theo thiết bị, máy chủ kiểm tra giờ chạy online theo nhịp 10 giây trong 24 giờ tới.

- Vé cố định giữ ghế hoặc giường theo điểm đi, điểm đến và giờ xuất bến. Vé linh hoạt chỉ xác nhận ghế online lúc lên xe. Nếu ghế bị trùng, giao dịch thất bại và ví cùng vé cũ được giữ nguyên.
- Trước khi lên xe, kể cả khi đã lỡ chuyến, chọn giờ mới rồi **Đổi giờ miễn phí**. Hủy vé hoàn đúng số tiền đã trả trên vé đó. Vé chiều về có giá 0 đ vì đã tính trong lượt đi. Sau khi lên xe, phải chờ đến giờ chạy và không thể đổi hoặc hủy.
- Vé cũ chưa chọn giờ dùng cơ chế linh hoạt. Tải lại khi chờ, đang đi hoặc nghỉ tại Bến Gió giữ trạng thái đã ghi nhận. Hành khách bay được khôi phục nhân vật khi tải lại giữa chuyến.
- Migration `202612220107_trip_schedule.sql` thêm ràng buộc giữ ghế và thao tác đổi giờ cho tài khoản online. Bản khách lưu theo hồ sơ trên trình duyệt. Quy tắc đổi giờ áp dụng cho xe khách liên tỉnh. Phòng ngắm cảnh 72.2 vẫn dùng ghế riêng.

Kiểm tra bằng `node --test tests/trip-schedule.test.js`, `node tests/integration/career-pg.mjs`, `node tests/integration/travel-party-pg.mjs` và `CHROME_CHANNEL=chrome node tests/integration/trip-schedule.mjs`. Bộ PostgreSQL thử áp dụng migration hai lần, giữ trùng ghế giữa hai tài khoản, đổi sang giờ đã có khách, ví không đủ, gửi lại giao dịch hoàn vé và trả công, cùng vé được tạo trước migration.
