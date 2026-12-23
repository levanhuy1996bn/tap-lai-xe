# 73.1–73.6 · Tuyến Bắc Thành – Đồng An – Hải Minh

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

Mở **Điện thoại → Đường sắt**, chọn BT01, HM02 hoặc **Xem ga giữa**. Tại Hải Minh, chọn **Bến xe → Ga Hải Minh · Đường sắt**. Có thể dùng GPS từ điện thoại khi đang ở vùng có ga Bắc Thành và không nhận việc.

## Khảo sát bản đồ và lý trình

Trên bản đồ nghề nghiệp vdo3, các đường ngang Phase 31 có x xấp xỉ 607,81, 1.962,83 và 3.169,46, cùng z = 0. Các đoạn ray song song, mỗi đoạn dài khoảng 84 m giữa hai cổng. Chọn rail-0 làm điểm nối Bắc Thành. Giữ nhà ga cạnh đường, vị trí GPS, chuông báo, barie, va chạm, xe xếp hàng và ba toa dài tổng cộng 27 m. Hai đường ngang còn lại tiếp tục phục vụ tuyến địa phương.

Hải Minh dùng hệ tọa độ riêng. Lý trình s tính bằng mét dọc tuyến thử, với s = 0 tại đường ngang Bắc Thành. Đây là thiết kế hành lang riêng cho game. Cầu, hầm và ga giữa là vị trí đề xuất mới. Không thể suy khoảng cách địa lý bằng cách trừ tọa độ hai bản đồ.

| Lý trình | Đoạn và chức năng |
|---|---|
| −83,5 đến 42 | Sân ga đầu tuyến, đường ngang cũ từ −42 đến 42, chuyển vùng ở cổng phía nam |
| 86–154 | Cầu vượt mặt nước, hai dầm biên và trụ cầu |
| 190–230 | Ghi phía Bắc Thành nối đường tránh cách đường chính 6 m |
| 230–330 | Đoạn song song qua Đồng An tại 280, đủ chỗ hai đoàn dừng |
| 330–370 | Ghi phía Hải Minh nhập lại đường đơn |
| 414–478 | Đoạn hầm trước khi đổi vùng tại 504 |
| 643,5 | Sân ga Hải Minh tại x = 0, z = −17 phía sau bến xe |

Camera nạp vùng đang xem và vùng kề. Khi chuyển vùng, đoàn tàu giữ nguyên mã, hướng và vị trí tính từ đồng hồ DAT. Giữ nhịp qua barie mỗi giờ chẵn, đổi chiều sau mỗi lượt. Hai đoàn dừng 4 giây thực tại ga giữa để tránh nhau. Tín hiệu đỏ báo đoạn bị chiếm, xanh báo trống. Ghi khóa khi đoàn vào vùng chuyển hướng tới khi đuôi tàu ra khỏi vùng. Hai đoàn chạy theo lịch cố định. Chưa hỗ trợ chậm chuyến và điều độ thủ công.

## Kiểm tra

- `node --test tests/railway.test.js` kiểm tra đường ngang, xe người chơi, xe NPC và 9.600 mẫu trong một ngày DAT. Kiểm tra không chiếm chung đoạn, khóa ghi, đồng nhất tọa độ tàu trên đường ngang, tính liên tục qua vùng và khi quay đầu.
- `node tests/integration/rail73.mjs` trên Chrome tại localhost:5173 mở điện thoại, kiểm tra hai đường ga giữa, đổi camera và đặt GPS. Mô phỏng hai xe mỗi chiều tại hai lượt tàu bằng hàm giao thông của game. Kiểm tra Hải Minh dùng cảnh thử có sẵn trong pilot.html.

Hai đoàn tại Đồng An · Cầu · Hầm · Ga cuối · Bảng tại Hải Minh

## 73.3–73.4 · Nhà ga và vé · 23/12/2026

Đi bộ tới cửa ga Bắc Thành và nhấn F, hoặc mở **Điện thoại → Đường sắt → Sảnh ga và vé tàu**. Tại Hải Minh, vào **Bến xe → Ga Hải Minh · Đường sắt**. Chọn ga lên, mở bảng giờ hoặc quầy vé. Có thể tham quan sảnh bằng sơ đồ hoặc cảnh 3D. Chỉ đường theo các điểm dừng từ trạm buýt qua sảnh, lối qua sân ga đến cửa 1A, 1B, 2A hoặc 2B. Bãi P Bắc Thành có GPS và lưu dấu xe trong phiên chơi. Chọn Đón taxi để mở ứng dụng với điểm đón ga Bắc Thành.

Quầy vé · Sảnh 3D · Đường tới cửa · Cửa 2B

- Toa 1 có 12 ghế, 3.000 ₫ mỗi chặng. Toa 2 có 8 giường, 5.000 ₫ mỗi chặng. Mỗi hồ sơ có một lượt giữ hoặc vé hiện hành.
- Giờ bán vé dùng giờ Việt Nam thực để đồng bộ giữa các tài khoản. Hai đầu xuất phát mỗi 160 giây, dừng ga giữa ở giây 48, đi tiếp ở giây 52 và tới ga cuối ở giây 104. Sơ đồ chạy thử và barie ngoài đường vẫn dùng giờ DAT cá nhân. Từ 73.5, sau khi mua vé có thể soát vé và lên tàu.
- Giữ chỗ tối đa 60 giây, không trừ tiền. Khóa bán, đổi và hoàn trước giờ khởi hành 15 giây. Đổi giờ hoặc chỗ trên cùng chặng tính chênh lệch. Hoàn đủ tiền khi còn hạn.
- Chơi khách lưu trên trình duyệt. Chế độ tài khoản cần migration 202612230110_rail_tickets.sql. Mỗi chỗ được khóa theo chiều, lượt và từng đoạn. Máy chủ kiểm tra lại khi giao dịch, quầy cập nhật chỗ mỗi 5 giây.

Chrome tại localhost:5173 đã thử vào ga bằng F, mở taxi, mua giường 7 đi Hải Minh, theo đường tới cửa 2B, tải lại, đổi giờ và ghế, hoàn tiền. Cảnh thử Hải Minh kiểm tra giữ và hủy ghế về Đồng An. Chạy lại bằng `node tests/integration/rail-access73.mjs` và `node tests/integration/rail734.mjs`. PGlite kiểm tra xung đột hai hồ sơ, giao dịch lặp và hoàn tiền. Chưa chạy trên Supabase thật.

## 73.5–73.6 · Hành khách và lái tàu · 23/12/2026

**Điện thoại → Đường sắt → Sảnh ga và vé tàu → Quầy vé**. Thanh toán rồi chọn **Soát vé · Lên tàu** trước giờ khởi hành. Dựng xe hai bánh trước khi soát vé. Game kiểm tra thành phố, vé đã trả, giờ và cửa toa. Có thể lên tàu qua điện thoại trong thành phố xuất phát. Sau khi cất hành lý, chọn đi sang toa khác, trở về chỗ đã đặt hoặc đổi góc nhìn. Chuyển toa bằng nút. Thông báo dạng chữ xuất hiện trước ga 12 giây.

Đồng An dừng 4 giây. Báo xuống trước khi tàu rời ga để vẫn có thể lấy hành lý và xuống sau khi tải lại. Xuống sớm kết thúc vé, không hoàn phần còn lại. Nếu lỡ ga, xuống ga cuối rồi chọn vé chiều ngược lại. Từ Đồng An có thể mua vé đi tiếp hoặc dùng xe trung chuyển miễn phí về Bắc Thành.

Toa giường · Cửa sổ · Báo ga · Quá ga · Đồng An

**Điện thoại → Đường sắt → Nhận ca lái tàu** tại Bắc Thành. Hoàn thành công việc đang làm, xử lý vé và nhận lại xe gửi trước khi vào ca. Kiểm tra nguồn, phanh và bộ đàm. Chờ đèn xanh, đóng cửa, dùng thanh lực kéo và phanh hoặc bật trợ lái. Dừng cách mốc tối đa 1,5 m, mở cửa phải tại Đồng An rồi Hải Minh. Vượt đèn đỏ, chạy quá 13 m/s hoặc vượt mốc quá 1,5 m yêu cầu chạy lại chặng. Điểm tính từ độ êm, sai lệch thời gian vận hành và vị trí dừng. Lương cả ca từ 4.000 đến 8.000 ₫. Trạng thái ca nằm trong hồ sơ, vị trí lái giữa chặng lưu cục bộ theo ca và thiết bị. Ca chạy trong mô phỏng riêng, không điều khiển đoàn khách của người khác.

Buồng lái · Dừng ở Đồng An · Dừng ở Hải Minh

Tài khoản cần 0110 trước 0111. PGlite thử migration hai lần, sai cửa toa, xuống quá sớm, chờ đèn, từ chối sai mốc và thanh toán ca. Dữ liệu độ êm do máy khách tính, máy chủ kiểm tra giai đoạn, thời gian tối thiểu, tốc độ, vị trí, phía cửa và miền điểm. Chưa kiểm tra Supabase thật.

Chạy `node tests/integration/rail736.mjs` khi Vite mở cổng 5173. Chrome dùng hồ sơ khách riêng, tua đồng hồ hành khách và tăng tốc các bước vật lý trong bài thử lái. Lượt lái tự động dùng trợ lái. Lực kéo và phanh thủ công có kiểm thử logic trong `tests/rail-journey.test.js`.

Kiểm tra thêm bằng `node tests/integration/rail-manual73.mjs` trên Chrome. Đặt lực kéo tối đa, ghi nhận 9,2 km/h, xác nhận khóa cửa khi chạy, phanh về 0 km/h. Hai lượt thử quá ga dùng hồ sơ khách dựng sẵn. Đã sửa trường hợp không có tọa độ gửi xe làm mất tham chiếu xe đạp khi chuyển về bản đồ Bắc Thành.

## 23/12/2026 · 73.7–73.10

Tại **Điện thoại → Đường sắt**, nhận ca điều độ để đổi sân, báo tàu vào trễ 10 giây và giữ giờ khởi hành. Ca trưởng tàu yêu cầu đếm đúng khách xuống rồi khách lên trước khi đóng cửa. Mỗi vai trả 1.500 ₫ một lần mỗi chuyến. Số khách mô phỏng theo giờ chạy. Bảng giờ, vé và ca trực đọc thông báo trong cùng hồ sơ.

Từ khu nhà trọ, dựng xe rồi chọn **Metro Bắc Thành · M1**. Thẻ 3 lượt giá 3.000 ₫. Sơ đồ động nối khu nhà trọ, Bắc Thành Center và ga liên tỉnh. Tàu rời hai đầu mỗi 30 giây từ 05:00 đến 23:30 giờ Việt Nam. Quét thẻ, chờ đến nơi, ra cổng rồi mở M1 ở ga Bắc Thành để chuyển tuyến. Tại Hải Minh, quay lại qua **Bến xe → Ga Hải Minh · Đường sắt**.

Chọn **Chuyến đi → Du lịch liên tuyến → Metro + tàu** khi xuất phát từ khu nhà trọ. Gợi ý một người tính nguyên thẻ và hai vé ghế ngồi. Khi lỡ nối chuyến có thể tính lại giờ các chặng còn lại. Vé đã khởi hành phải bỏ riêng, không hoàn tiền. Nhóm 1–4 chỗ liên tiếp theo số ghế trong cùng toa, chung vé và ví. Dữ liệu từ máy chủ giữ chỗ trên từng đoạn. Toa đang đi, hướng nhìn và tư thế ngồi lưu tại trình duyệt theo mã vé.

### Kiểm tra Chrome tại localhost:5173

- Chạy `node tests/integration/rail7310.mjs` với giờ mô phỏng. Giữ và hủy ghế 5–6, đi hai chiều, tải lại ở toa 2 trong hầm, trở về nhà còn 5.000 ₫ và một lượt. Kết thúc hai ca còn 8.000 ₫.
- Sảnh với 48 khách xếp hàng có bốn nhân viên và người chơi. Một lượt 418 ms từ thao tác mở 3D đến khi vẽ lưới sảnh và thêm hai khung hình, gồm thời gian tự động hóa. Hầm chiều đi · Hầm chiều về.
- `rail736.mjs` kiểm tra hai chặng trợ lái tăng tốc, 97/100 và 7.880 ₫. `rail73.mjs` kiểm tra hai hướng xe chờ hai lượt tàu. Kiểm thử logic bổ sung va chạm barie, ghi và tín hiệu.
- Tài khoản cần chạy lần lượt migration 0110, 0111 và [0112](../../supabase/migrations/202612230112_rail_network.sql) nếu thiếu. Đã thử trên PGlite. Chưa áp dụng trên Supabase thật.
