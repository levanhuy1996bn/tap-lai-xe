# Luật đường phố và dịch vụ xe · 12.1 đến 12.2.1

Các mức tiền, điểm và ngưỡng dưới đây là quy ước trong trò chơi. Sân thi và bài tập của Trường lái giữ cách chấm điểm riêng.

## 12.1 · Luật giao thông

Khám phá hiển thị cảnh báo. Trong Nghề nghiệp, dừng xe, mở **T → Cứu hộ** để xem biên bản, lịch sử và nộp phạt. Mỗi biên bản chưa trả trừ 10 điểm uy tín. Cần ít nhất 80/100 để nhận đơn VIP mới. Chuyến đã nhận được tiếp tục. Giữ tối đa 10 biên bản tồn đọng và 10 lần nộp gần nhất.

| Vi phạm | Điều kiện ghi nhận | Tiền trong game |
|---|---|---:|
| Quá tốc độ | Cao hơn giới hạn trên HUD trên 3 km/h trong 2 giây | 20.000 ₫ |
| Vượt đèn đỏ | Đi tới qua vạch dừng trên trục chính khi tín hiệu đỏ | 40.000 ₫ |
| Ngược chiều | Đi tới ở nửa đường ngược chiều trên trục chính trong 3 giây | 50.000 ₫ |
| Đỗ sai | Dừng kéo phanh tay ở giữa giao lộ trong 5 giây | 15.000 ₫ |

Một lỗi liên tục chỉ ghi một lần. Cùng loại lỗi có khoảng nghỉ 30 giây. Camera và cảnh sát đánh dấu giao lộ. Xe tuần tra dùng luồng giao thông AI. Luật được kiểm tra theo vị trí và tín hiệu trên đường, không phụ thuộc việc xe tuần tra đến gần.

## 12.1.1 · Giao thông

Trên đường có dải phân cách, xe AI tìm khoảng trống và bật xi nhan để tránh xe người chơi đứng chắn làn. Khi gần người qua đường, giao lộ hoặc có sương mù dày, xe chờ. Xe ở làn bên nhường khoảng trống cho xe đang báo chuyển làn. Giờ cao điểm trong đô thị tăng khoảng cách bám đuôi khi xe chạy, tạo hàng chờ dài hơn.

## 12.2 · Tai nạn và bảo hiểm

Va chạm làm tăng ít nhất 8 điểm hư hỏng sẽ bật đèn cảnh báo và lưu vùng va chạm trong Nghề nghiệp. Thân xe có hiệu ứng lõm trên mẫu hỗ trợ. Đèn ở đầu hoặc đuôi xe có thể tắt khi hỏng từ 30%, khói xuất hiện từ 70%. Xe giảm tốc độ tối đa theo độ hỏng.

Dừng ô tô, mở **Điện thoại → Cứu hộ**. Khi xe nguyên vẹn, mua bảo hiểm một lượt với giá 25.000 ₫. Lần sửa lưu động hoặc kéo xe tiếp theo giảm 75% tiền sửa. Phí điều xe giữ nguyên. Sửa lưu động tốn thêm 10.000 ₫, kéo về gara thêm 30.000 ₫. Xe kéo có hoạt cảnh đến nhận xe rồi chuyển về gara. Chuyến đang làm giữ thời hạn cũ. Sửa trực tiếp ở xưởng theo bảng giá thường.

## 12.2.1 · Giá xăng và sạc

Mở **M → Chọn địa điểm** để so sánh giá một phần trăm dung lượng và tổng tiền nạp đầy. Giá theo loại xe, trạm và ngày thực tại Việt Nam. Dừng gần trạm, xuống ô tô và đi bộ đến trụ. Xe hai bánh có động cơ tiếp cận trụ trực tiếp. Nếu báo giá hết hạn qua nửa đêm, mở lại trạm.

Biên nhận tính số tiền được cộng khi giao đơn trừ các lần nạp tại trạm từ lúc nhận đơn. Đây là dòng tiền của đơn, chưa phân bổ phần nhiên liệu có sẵn, tiền nạp trong gara, sửa chữa hay phạt. Gara giữ bảng giá riêng. Trong Khám phá các trạm vẫn miễn phí.

## Cập nhật Supabase trước khi phát hành

1. Sao lưu và xác nhận [030](sql/check-030.sql). Nếu chưa có 030, áp dụng [biển số](../supabase/migrations/202612160030_personal_plates.sql) sau 029.
2. Chạy [031](../supabase/migrations/202612160031_road_care.sql) trong SQL Editor, sau đó [kiểm tra 031](sql/check-031.sql). Kỳ vọng phiên bản 031, ba cờ true và hai bộ đếm 0. Không cần biến môi trường mới.
3. Thử với tài khoản kiểm thử trên Vercel Preview. Kiểm tra số dư trước và sau khi nộp phạt, mua bảo hiểm, sửa xe và nạp đầy. Đóng rồi mở lại chuyến, đối chiếu biên nhận và lịch sử. Thử cả điện thoại thật. Khi quay lui giao diện, giữ cột road và sổ giao dịch.
4. Supabase tính phí, kiểm tra số dư, loại dịch vụ, vị trí trạm được gửi lên và mã giao dịch. Vị trí, trạng thái xe và sự kiện vi phạm vẫn do mô phỏng phía người chơi cung cấp. Máy chủ chưa tự mô phỏng để phát hiện báo thiếu. Hồ sơ khách chỉ lưu trên trình duyệt.

Khi thay đổi cách sinh bản đồ vdo3, chạy lại bài kiểm tra danh sách trạm. Nếu thứ tự hoặc tọa độ đổi, cần migration cập nhật danh sách trạm tương ứng.

## 12.2.2 · Tiệm rửa xe

Mở bản đồ bằng M, chọn **Gara · Rửa xe** có ký hiệu G. Tấp ô tô sát lề cùng phía biển G, dừng hẳn và bấm **Rửa xe**. Dịch vụ miễn phí, có thể dùng khi đang giao hàng. Trong 2,4 giây rửa xe, thao tác lái tạm dừng và thời hạn giao hàng vẫn chạy. Lốp, má phanh, nhiên liệu và hư hỏng giữ nguyên.

Đường đất và mưa làm bẩn xe nhanh hơn. Trong Khám phá, độ bẩn đi cùng vị trí lưu trong trình duyệt. Nghề nghiệp khách lưu theo từng xe trên thiết bị. Tài khoản dùng độ bẩn từ quãng đường Supabase ghi nhận, hiệu ứng bùn theo mặt đường và mưa được tính trong chuyến. Rửa tại trạm đặt lại độ bẩn trên máy chủ. Không áp dụng cho xe hai bánh, xe buýt mượn, Đoàn xe hoặc bài thi.

## 12.3 · Công ty vận tải

Kết thúc đơn cá nhân, vào **Nghề nghiệp → Kinh doanh → Công ty vận tải**. Trên điện thoại, vuốt ngang danh sách cơ sở. Công ty cần 1.000 XP. Vốn và phí tuyển được trừ một lần. Chọn người phù hợp với xe đang có, chọn tuyến và xe dự phòng rồi xác nhận giao tuyến.

| Tài xế | Xe | Tuyến |
|---|---|---|
| Minh An | Hai bánh | Nội thành |
| Thảo Vy | Ô tô con | Nội thành, liên tỉnh |
| Hoàng Sơn | Xe tải và xe khách | Liên tỉnh, cảng và kho vận |

| Tuyến | Giờ thực | Doanh thu bậc 1 | Vận hành | Lương | Chi phí xe | Lãi bậc 1 |
|---|---:|---:|---:|---:|---:|---:|
| Nội thành | 2 | 170.000 | 55.000 | 30.000 | 15.000 | 70.000 |
| Liên tỉnh | 4 | 410.000 | 130.000 | 60.000 | 40.000 | 180.000 |
| Cảng và kho vận | 6 | 690.000 | 205.000 | 95.000 | 70.000 | 320.000 |

Bảng tính theo đồng trong game cho hồ sơ cũ. Vốn là 5 triệu, phí tuyển lần lượt 120.000, 200.000 và 320.000. Hồ sơ khởi đầu bằng xe đạp dùng hệ số 10 cho toàn bộ số tiền kinh doanh. Cứ 3 ca đã nhận lãi, tài xế tăng một bậc và thêm 5.000 doanh thu cơ sở mỗi ca, tối đa bậc 6.

- Có thể chạy đồng thời ba ca. Mỗi tài xế và xe chỉ giữ một ca trên toàn bộ các cơ sở. Không giao xe khởi đầu, xe đang chọn, xe hết năng lượng hoặc hỏng hoàn toàn.
- Ca được mô phỏng theo thời gian thực, tiếp tục khi đóng game. Khi hết giờ, vào lại công ty bấm **Nhận lãi** để trả xe và tài xế. Ca không tự lặp. Chi phí xe đã khấu trừ vào doanh thu. Xe NPC không chạy trực tiếp trên bản đồ và không trừ thêm năng lượng từ xe cá nhân.
- Số lãi tích lũy của tài xế là tổng thu sau chi phí từng ca. Số sau vốn và phí tuyển của công ty còn trừ các khoản đầu tư ban đầu.

### Cập nhật Supabase 032

Sau khi [kiểm tra 031](sql/check-031.sql) đạt, chạy [SQL 032](../supabase/migrations/202612160032_fleet_wash.sql), rồi [kiểm tra 032](sql/check-032.sql). Hai cờ phải là true và hai bộ đếm bằng 0. Giữ nguyên biến môi trường Vercel. Không cần lịch chạy nền. Máy chủ đối chiếu giờ khi nhận lãi. Nếu thay đổi bản đồ vdo3, kiểm tra lại danh sách tọa độ gara trong migration. Khi quay lui phải giữ các bản ghi công ty và ca đang chạy.

## 12.4 · Nhà đất và mở rộng sân xe

Trong Nghề nghiệp, dừng xe tại Bến Suối hoặc Vườn Trúc và chọn **Mua đất**. Về bảng việc để xây nhà. Sau khi xây, có thể đặt điểm xuất phát, trang trí, dùng sân xe hoặc cho thuê theo kỳ 24 giờ. Khi cho thuê, nhà tạm khóa cho chủ sử dụng.

| Khoản chi | Hồ sơ khởi đầu bằng xe đạp | Hồ sơ cũ hệ số 1 |
|---|---:|---:|
| Đất Bến Suối | 16.000.000 đ | 160.000 đ |
| Đất Vườn Trúc | 25.000.000 đ | 250.000 đ |
| Nhà mái bằng | 24.000.000 đ | 240.000 đ |
| Nhà hai tầng | 35.000.000 đ | 350.000 đ |
| Từ 3 lên 6 ô | 9.000.000 đ | 90.000 đ |
| Từ 6 lên 9 ô | 16.000.000 đ | 160.000 đ |

Giá xây tính riêng với đất. Hai mẫu cùng mức cho thuê trên cùng lô. Phòng trọ giữ 3 ô.

## 12.4.1 · Gara đi bộ 3D

Vào **Sân xe** và xếp xe sở hữu vào từng ô. Chọn **Gara 3D** từ sân hoặc xuống xe gần nhà rồi chạm **Gara 3D**. Chọn khu 3 ô, mở cửa, đi bằng WASD, phím mũi tên hoặc nút cảm ứng. Xoay bằng Q/E hoặc kéo màn hình. Đến sát xe rồi chọn **Lái xe này** để xuất phát tại nhà. Dùng **Xếp xe** để đổi vị trí. Xe đang chạy ca phải chờ kết thúc ca. Hoàn thành chuyến hiện tại trước khi đổi xe.

### Triển khai

Sau SQL 032, chạy [SQL 033](../supabase/migrations/202612160033_property_garages.sql) trong Supabase SQL Editor rồi chạy [kiểm tra 033](sql/check-033.sql). Mong đợi cả property_ready và protected_rpc đều true, invalid_plots và invalid_bays đều bằng 0. Sau đó triển khai ứng dụng lên Vercel. Không cần biến môi trường mới.

## 12.5 · Xe khách liên tỉnh

Trong **Nghề nghiệp → Gara cá nhân**, chọn Xe khách đường dài. Nhận **Chở khách liên tỉnh** trên bảng việc. Tuyến do hệ thống phân theo điểm xuất phát và tiến độ hiện có. Dừng trong phạm vi 10 m ở bến đón, bán lần lượt ba nhóm vé rồi bấm **Đón khách**. Đến bến cuối, dừng và chọn **Trả khách**.

| Chiều dài tuyến | Số vé | Giá mỗi vé với hồ sơ khởi đầu bằng xe đạp |
|---|---:|---:|
| Dưới 900 m | 15 | 234.000 ₫ |
| Từ 900 m đến dưới 1.800 m | 13 | 270.000 ₫ |
| Từ 1.800 m | 10 | 351.000 ₫ |

Tổng tiền vé bằng thù lao cơ bản của hợp đồng. Phụ phí quãng đường tính riêng. Bán vé chỉ là thao tác trong giao diện, tải lại trước khi đón khách sẽ phải bán lại. Sau khi đón khách, tiếp tục chuyến sẽ hiện đủ số vé. Hồ sơ trực tuyến vẫn dùng RPC hiện có để quyết toán một lần khi trả khách.

## 12.6 · Đua tính giờ Hải Vân

Vào **Khám phá → Vào đường đua**. Chọn 1 vòng (564 m) hoặc 3 vòng (1.692 m). Sau đếm ngược, giữ W để tăng tốc, S để phanh, A/D đổi làn hoặc dùng bốn nút cảm ứng. Xe tự theo hướng đường. Giảm xuống dưới 85 km/h trước cua để hạn chế trượt ra mép ngoài. Mỗi vòng có 4 cổng vàng. Mỗi cổng bỏ lỡ cộng 3 giây.

Sự kiện dùng BMW 330i riêng, không thay xe, vị trí khám phá hay số dư nghề nghiệp. Kỷ lục tính cả phạt và lưu riêng trên trình duyệt theo số vòng. Không có thưởng tiền hoặc bảng xếp hạng trực tuyến. Cả hai phase dùng cấu hình hiện tại sau SQL 033.

## 12.7 · Nhiệm vụ ngày, tuần và mùa

Mở **Nghề nghiệp → Nhiệm vụ** phía trên bảng việc. Mỗi chuyến hoàn thành được tính vào cả ba kỳ. Thưởng cộng tự động cùng tiền chuyến. Nếu đạt nhiều mốc cùng lúc, biên lai liệt kê từng khoản.

| Kỳ | Số chuyến | Thưởng thêm | Đặt lại theo giờ Việt Nam |
|---|---:|---:|---|
| Ngày | 3 | 60.000 ₫ | 0h mỗi ngày |
| Ngày | 6 | 120.000 ₫ | 0h mỗi ngày |
| Tuần | 12 | 250.000 ₫ | 0h thứ Hai |
| Tuần | 24 | 500.000 ₫ | 0h thứ Hai |
| Mùa | 40 | 1.000.000 ₫ | 0h ngày 1 mỗi tháng |

Tiến độ ngày và tuần hiện có được giữ lại. Bộ đếm mùa bắt đầu từ khi cập nhật. Các mốc đã vượt qua trước khi cập nhật không trả hồi tố. Supabase tính và trả thưởng cho hồ sơ trực tuyến. Chơi thử lưu riêng trên trình duyệt.

## 12.8 · Chợ xe người chơi

Đăng nhập, mở **Gara → Chợ xe người chơi** hoặc **Điện thoại → Chợ xe → Chợ xe người chơi**. Phần đại lý vẫn mua lại xe theo giá cũ.

1. Người bán chọn ô tô dự phòng, kéo thanh giá từ 65% đến 95% giá mới, kiểm tra số tiền rồi xác nhận đăng. Xe đang lái, xe ban đầu và xe chạy ca không đủ điều kiện.
2. Người mua xem độ bền, năng lượng và giá, chọn **Mua xe** rồi xác nhận. Cần đạt mức XP của mẫu xe, đủ tiền và chưa sở hữu mẫu đó. Hai hệ giá cũ và mới có chợ riêng.
3. Người bán chọn **Làm mới** để xem số dư mới và kiểm tra lịch sử ở Ngân hàng. Xe chuyển cùng màu sơn, nâng cấp và tình trạng bảo dưỡng. Biển số cá nhân ở lại với chủ cũ. Vị trí đỗ của xe trong sân cũ được giải phóng.

Danh sách ưu tiên tin của bạn, tối đa 100 tin. Tin hết hạn sau 7 ngày. Chủ xe có thể gỡ tin, kể cả khi đã hết hạn. Tin tạm ẩn trong chuyến và tự gỡ nếu chủ chọn lái, bán hoặc giao xe chạy ca. Nếu hai người mua cùng lúc, máy chủ chỉ hoàn tất một giao dịch. Khi thấy báo chưa xác nhận, bấm **Làm mới** trước khi thử lại.

### Cập nhật Supabase

Sau SQL 033, chạy [034](../supabase/migrations/202612160034_missions_market.sql) trong SQL Editor và đối chiếu [check-034](sql/check-034.sql). Ba cột missions_ready, market_ready và protected phải là true, invalid_ads bằng 0. Sau đó triển khai lên Vercel. Không cần thêm biến môi trường hay lịch cron. Bảng tin nằm trong vdo_private.car_ads, bật RLS, chỉ truy cập qua RPC nghề nghiệp. Khi sao lưu, bao gồm bảng này cùng hồ sơ và sổ giao dịch. Báo cáo restore-028 cũ chưa kiểm kê bảng tin.

## 12.8.1 · Địa điểm đô thị

Mở bản đồ bằng **M** hoặc chạm bản đồ nhỏ, chọn **Địa điểm đô thị gần nhất** và chọn tên nơi muốn đến. Danh sách phụ thuộc các khu vực đã tạo trên bản đồ. Giờ mở cửa dùng đồng hồ trong game. Dừng gần lối vào, nhấn **Enter** để xuống xe rồi đến gần sạp hoặc cửa chính.

| Địa điểm | Giờ mở cửa | Hoạt động trong Nghề nghiệp |
|---|---|---|
| Chợ đêm Bến Trăng | 17h đến nửa đêm | Mua bánh mì, tìm đơn đồ ăn và trà sữa |
| TTTM Vịnh Sao | 9h–22h | Mua cà phê, tìm đơn bưu kiện và giao nhanh |
| Trường Tiểu học Ban Mai | 6h–18h | Ghé căng tin, tìm việc đưa đón hoặc giao báo |
| Bệnh viện Hòa An | Cả ngày | Mua nước, tìm đơn taxi hoặc bưu kiện |

Quầy ở ngoài trời. Đơn chỉ mở khi đang lái tự do và phù hợp với xe, cấp và hồ sơ. Sau khi nhận, đi theo GPS đến điểm lấy hàng của hợp đồng. Khám phá cho phép ghé xem các quầy. Trường có đồng hồ chạy theo giờ game và sân ô màu, bệnh viện có biển tiếp đón và bãi đáp trang trí trên mái. Công viên có các cụm hoa quanh gốc cây.

## 12.9.1 · Ngoại hình và hoạt ảnh

Khi đi bộ, chọn **Tủ đồ → Cận mặt**. Màu tóc và kiểu tóc có thể đổi độc lập. Chọn một trong bốn dáng mặt và bốn kiểu áo, xoay người, thử đi, chạy hoặc vẫy tay. **Lưu bộ** giữ bộ đồ trong một trong ba ô trên máy. **Mặc và lưu trên máy** áp dụng ngoại hình đang thử. Tài khoản trực tuyến đồng bộ ngoại hình đã mặc, các ô phối đồ vẫn lưu trên thiết bị.

Sau 034, chạy [SQL 035](../supabase/migrations/202612160035_avatar_styles.sql) để cho phép đồng bộ ba chỉ số tùy chọn cut, face và top. Các bản lưu cũ vẫn hợp lệ. [Kiểm tra 035](sql/check-035.sql) phải trả styles_ready và private_sync đều true, invalid_looks bằng 0. Sau đó triển khai Vercel, không cần biến môi trường mới.
