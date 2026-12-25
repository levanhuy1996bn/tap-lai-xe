# Tiến độ Việt Nam Life

Cập nhật ngày 25/12/2026. Mở game vào thẳng Hành trình của tôi. Nhấn Esc để mở menu, chọn GPS đến gara hoặc GPS đến showroom.

## 25/12/2026 · Gỡ chơi nhiều người

- **Đã gỡ** Phòng đoàn xe và thế giới trực tuyến, bang hội, bạn bè (nhắn tin, thăm nhà, bán xe cho bạn), du lịch nhóm, đi đôi cáp treo và du thuyền, bảng xếp hạng, máy chủ trong `server/`, ba ảnh giới thiệu trong `public/og` và các bài kiểm thử riêng. Xóa 41 tệp, bớt khoảng 4.300 dòng. Dự án không có video.
- **Thư viện** Bỏ @colyseus/core, @colyseus/ws-transport và colyseus.js.
- **Liên kết cũ** `/doan-xe`, `/cong-dong` và lời mời cũ chuyển về trang chủ.
- **Giữ lại** Đăng nhập, đồng bộ tài khoản, chợ xe, đấu giá và chợ liên vùng. Các tệp SQL cũ giữ nguyên vì những bản sau nối tiếp nhau. Dữ liệu trên Supabase chưa bị đụng tới.
- **Kiểm thử** npm test 1.453/1.453, test:db tới 0128, build đạt. Chrome đạt beta-pages, save-recovery và touch-stick.

## 25/12/2026 · Cần xoay điện thoại, chạy, nhảy và tối ưu tải

- **Cần xoay** Trên điện thoại, đi bộ và xe hai bánh dùng một cần xoay thay sáu nút mũi tên. Chạm chỗ nào ở góc trái dưới cũng được, đẩy nhẹ là đi, đẩy hết là chạy, camera tự xoay theo. Xe hai bánh đẩy lên để đi, nghiêng để rẽ, kéo xuống để phanh rồi lùi. Cài đặt có mục dùng lại nút mũi tên.
- **Chạy và nhảy** Giữ Shift để chạy, bấm nhanh Shift để chạy luôn tới lần bấm sau. Dấu cách để nhảy, điện thoại có nút Nhảy. Nhảy không vượt được hàng rào và tường.
- **Chạy liên tỉnh** Chỉ dựng lại phần đường mới khi mở thêm đoạn, đoạn kế tiếp được chuẩn bị trước từng phần nhỏ. Bỏ bước vẽ GPU, CPU giả lập chậm 3 lần, khung hình đứng lâu nhất giảm từ khoảng 3,4 s xuống 0,2–0,3 s. Dữ liệu 25 đoạn đường giống hệt bản cũ.
- **Tải lần đầu** valley.glb nén từ 4,2 xuống 1,3 MB (`tools/pack-models.mjs`), màn hình và khu ít dùng tải sau khi vào game, ảnh phản chiếu HDR tải sau cùng. Tổng tải khi vào game từ 5,45 xuống 2,46 MB, gói chính từ 2.290 xuống khoảng 1.920 KB.
- **Kiểm thử** npm test 1.485/1.485, build đạt. Chrome đạt beta-pages, save-recovery, beta-mobile hai chế độ và bài mới touch-stick (đã thêm vào release:check). Không có SQL mới.
- **Còn lại** Thử cần xoay trên điện thoại thật, đo FPS trên máy có GPU. Người chơi khác trong đoàn chưa nhìn thấy động tác nhảy. Bài ebike-turn và bike-reverse (ngoài release:check) hỏng từ bản trước, chưa sửa.

## 25/12/2026 · Góp ý người chơi · Tự lái xe hai bánh, phố tỉnh, nhà thờ và độ mượt

- **Tự lái xe đạp, xe máy** Trước đây chỉ ô tô có tự lái. Nay xe hai bánh có nút Tự lái GPS, danh sách địa điểm tách thành Chỉ đường và Tự lái đến. Xe đi sát phải, rẽ theo làn, dừng đèn đỏ, tránh vật cản, chờ chốt thi công, tự lùi khi kẹt. Chạm phím lái để tiếp quản. Mô phỏng 13 lộ trình xe đạp và 6 lộ trình xe tay ga đều tới đích, xa nhất khoảng 2,3 km.
- **Giao diện điện thoại** Giờ trong game nằm trong bản đồ nhỏ. Bảng nút bên trái có khoảng cách và một nút chính nổi bật, không chạm thẻ GPS. Kết quả tìm địa điểm xuống dòng trên màn hẹp.
- **Phố tỉnh thành** Thêm khoảng 990 nhà mặt phố tại 22 mốc ngoài khu Bắc Ninh – Hà Nội, trước đó chỉ có cảnh thiên nhiên và di sản. Có biển hiệu cửa hàng, vỉa hè, xe máy đỗ có va chạm, người đi bộ theo giờ, giới hạn 50 km/h trong phố. Thành phố lớn dày và cao hơn thị trấn miền núi. Đèo Hải Vân chỉ có 4 nhà, Quy Nhơn 11, Cà Mau 17 vì vướng đèo hoặc mặt nước.
- **Mật độ** Đường chính trong đô thị có khoảng gấp rưỡi đến gấp đôi xe so với trước, khu phố có 4 xe mỗi ô thay vì 1. Người đi bộ mức thường tăng từ 16 lên 28.
- **Nhà thờ** Ngày thường thêm 22 người, Chúa nhật và lễ lớn thêm 40 người ở mức thường, gồm nhóm đứng ngoài sân. Máy yếu thêm tối đa 14. Ngoài giờ lễ có vài người cầu nguyện.
- **Giảm giật** Xe và người ở xa tính 10 lần mỗi giây thay vì mỗi bước, dùng chung ảnh mặt tiền, giảm tần suất vẽ lại bảng số trên cảm ứng. Đo bản production trên Chrome, bỏ bước vẽ GPU, CPU giả lập chậm 3 lần, chạy 25 giây qua phố, hai lượt mỗi bản. Khung hình từ 33–36 lên 57 mỗi giây, P95 từ 68–76 xuống 24–26 ms, khung trên 50 ms từ 107–136 xuống 13. Chưa đo GPU và điện thoại thật.
- **Kiểm thử** npm test 1.480/1.480, thêm tests/town-life.test.js. Chrome beta-mobile đạt cả hai chế độ. Đã xem ảnh Huế, Đà Nẵng, TP.HCM, Cần Thơ, Sa Pa, Quy Nhơn, Tây Nguyên và nhà thờ Ánh Sao. Không có SQL mới.
- **Còn lại** Phố tỉnh dùng chung kiểu nhà phố, chưa có quầy mua bán riêng từng tỉnh. Xe lưu thông trong phố tỉnh vẫn theo tuyến liên tỉnh. Chưa có nhà thờ ngoài khu bản đồ gốc.

## 24/12/2026 · Dọn tệp không còn dùng

- Xóa 8 tệp trong src không còn nơi nào nhập (sảnh cũ, hướng dẫn, điểm danh, ba tệp atlas, nhật ký giao hàng DAT), hai ảnh trong docs/sa-hinh và các tệp .DS_Store. Xóa dist, tạo lại bằng `npm run build`. Thêm .idea vào .gitignore.
- Kiểm tra trên bản sao sau khi xóa, build đạt, test:db đạt tới 0128, npm test 1.471/1.471.

## 24/12/2026 · Đợt 35 · Phase 138–139 · Đang nghiệm thu, còn đo trên máy thật và máy chủ thật

### Phase 138 · Hiệu năng

- **Công cụ** `npm run test:perf` dựng bản production riêng, chạy 13 mốc với ba cấu hình thường/trời quang, thấp/mưa, cao/tuyết. Ghi FPS, P95, GPU, RSS, heap, thời gian chuyển vùng, số ô đã nạp và giải phóng.
- **138.1** Mô phỏng 60 phút, 1.693 lần đổi ô, heap giữ 61,3–61,4 MiB sau khi ổn định. Cả 13 mốc chỉ có một cụm vùng, tối đa 23 ô, số ô nạp trừ giải phóng khớp số ô đang dùng.
- **Rà rò rỉ** Lần đo đầu trên Chrome vẽ bằng CPU (khoảng 2 FPS) thấy hình học và heap tăng mỗi lượt. Thử lại 14 lượt Ninh Bình ↔ Hạ Long ở 61 FPS, bỏ qua bước vẽ, hình học mồ côi trở về 0 và heap đứng quanh 125–128 MiB. React Three Fiber giải phóng khi rảnh nên bị trễ trên máy quá chậm. Không sửa mã. Cần nhìn lại số hình học khi đo trên GPU thật.
- **138.2–138.3 còn lại** Chưa có FPS, P95, GPU hợp lệ để so với đợt 28 vì lượt này không có GPU. Chưa thử điện thoại thật.

### Phase 139 · Hồi quy và khôi phục

- **139.1** Bài thử tự động đi từ hồ sơ mới, làm việc, mua xe, đi Hải Minh rồi về phòng trọ, tải lại giữa các bước.
- **139.2 · Bản lưu khách** Trước đây bản lưu hỏng làm kẹt ở màn báo lỗi, xe hoặc công việc đã gỡ làm game không mở được. Nay tự bổ sung trường thiếu, đổi sang xe còn dùng được và bỏ việc không còn tồn tại, giữ nguyên ví và danh sách xe. Bản không đọc được có nút Tạo hồ sơ mới, bản cũ được sao lại tại `vdo:career:guest:1:backup:<thời điểm>`. Không sao lưu được thì không ghi đè.
- **139.2 · Giao diện** Sửa bảng FPS đè bản đồ khi đi bộ trên màn cảm ứng và bản đồ đè nút đèn cảnh báo ở màn 812 × 300 bố cục tay trái.
- **139.3** Danh sách lỗi, migration, quay lui và tiêu chí phát hành tại [docs/phat-hanh-14.md](docs/phat-hanh-14.md).
- **Kiểm thử** npm test 1.471/1.471, test:db đạt tới 0128, build đạt, còn cảnh báo gói lớn. Chrome 159 trên Linux đạt beta-pages gồm chơi ngoại tuyến, beta-mobile hai chế độ, beta-convoy công ty và công trường, save-recovery mới. Bài beta-convoy chính hết hạn 6 giây khi vẽ bằng CPU, đạt trọn khi nới hạn 90 giây. Cần chạy lại nguyên bản trên máy Mac.
- **Còn lại** Chạy `CHROME_CHANNEL=chrome npm run release:check` và `npm run test:perf` trên máy Mac, áp dụng 0128 trên Supabase, thử hai thiết bị và điện thoại thật.

## 24/12/2026 · Đợt 34 · Phase 136–137 · Đã triển khai, chờ áp dụng 0128 trên Supabase

### Phase 136 · Lưu vị trí và quyền theo xe

- **136.1** Đã xác minh 0126 trên Supabase thật. RPC từ chối khách ẩn danh, tài khoản khác không ghi được cho chủ xe. Tài khoản thử đọc, ghi, đăng nhập lại và đọc đúng phiên bản. Máy chủ từ chối ghi trùng với phiên bản cũ. Không cần chạy lại 0126.
- **136.2** [0128](supabase/migrations/202612230128_online_driving.sql) thêm thời điểm lấy mẫu cho từng chủ xe và xe. Ngưỡng kiểm tra trong game là 35 m cộng 55 m/s theo thời gian máy chủ. Chấp nhận mốc cũ chưa có thời gian và điểm về gara trong bán kính 12 m. Đổi xe hoặc kết thúc công việc đặt lại mốc thời gian. Kiểm tra này bổ sung cho kiểm tra quyền, giới hạn tọa độ và phiên bản của 0126.
- **136.3** Không ghi đè bản lưu mới bằng phiên cũ. Bỏ kết quả tải muộn của xe đã đổi. Đọc lại sau khi mất phản hồi ghi và chỉ xác nhận khi đúng tọa độ, hướng, đích và phiên bản kế tiếp. Xung đột khác sẽ dừng ghi và báo tải lại.

### Phase 137 · Phòng online và bàn giao lái

- **137.1** Esc → Chơi cùng bạn bè mở /doan-xe. Sửa lỗi đường dẫn phòng và liên kết mời bị đưa về màn chơi đơn. Phòng bạn bè dùng cùng bản đồ vdo3, có bản đồ Việt Nam bằng M. Bám vị trí tài xế, nạp vùng theo người lái, bỏ gói cũ khi đổi ghế. Phòng theo vùng vẫn dùng lựa chọn vùng.
- **137.2** Tài xế dừng xe, chọn Giao lái, khách xác nhận trong 20 giây. Yêu cầu cả hai đăng nhập, không trong nhiệm vụ nhóm, không dùng xe hội hoặc xe chuyên dụng. Đổi xe trong phòng, giữ khách khác cùng xe, không chuyển tài sản cá nhân. Có nút Trở lại ghế trong đoàn trong cùng tab khi tài khoản còn phiên hợp lệ. Máy chủ giữ ghế tối đa 35 giây kể từ lần cập nhật cuối. Rời phòng chủ động sẽ trả ghế.
- **137.3** Hai tài khoản QA tạm trên Supabase thật tạo phòng riêng, xin và nhận ghế, gửi tọa độ mô phỏng trên đường tới Bắc Ninh rồi Hà Nội (chặng chính khoảng 1.413 m), đăng nhập lại và xác nhận đúng ghế ở đích. Số dư, danh sách xe, xe chọn, nhiệm vụ và trường hàng hóa khớp trước và sau. Hồ sơ thử không có hàng đang giao. Đã rời phòng và xóa đúng hai tài khoản tạm. Không dùng tài khoản người chơi hay hai tài khoản thử chợ.
- **Chrome tại http://localhost:5173/** Đã mở menu từ game thật, tạo và rời phòng khách kết nối Supabase. Hai trang Chrome dùng PGlite và kênh mô phỏng đã thử liên kết mời, cho đi cùng, bàn giao lái, ngắt và nối mạng, tải lại, phục hồi ghế, đồng bộ tại tọa độ Hà Nội và mở/đóng bản đồ Việt Nam. Đã sửa nạp thừa màn nghề nghiệp ở phòng và chạy lại. Hai phiên chạy trên một máy, chưa thử hai thiết bị vật lý.
- **Kiểm thử** npm test đạt 1.464/1.464. npm run test:db đạt cả bộ nghề nghiệp và bộ online mới, áp dụng 0128 hai lần, kiểm tra đủ 128 dấu hiệu cục bộ, từ chối nhảy xa, sai chủ xe, lái khi chưa nhận lời hoặc xe chưa dừng. Build đạt, Vite còn cảnh báo gói lớn.
- **Còn lại** Chạy [0128](supabase/migrations/202612230128_online_driving.sql) sau 0127, đối chiếu [128 migration](docs/kiem-tra-migrations.sql), thử lại giao lái và giới hạn dịch chuyển trên máy chủ thật. 0128 mới áp dụng trong PGlite. Chưa triển khai bản web lên production. Đợt kế tiếp là 35.

## 24/12/2026 · Đợt 33 · Phase 134–135 · Đã thử cục bộ

- **134.1–134.2** Mặt nước sông ở khu vực cầu và biển dùng chung mốc cao độ trong mỗi vùng, đáy hạ theo khoảng cách bờ. Thêm cát, màu nước nông, sóng chuyển động, bọt ven bờ và thủy triều. Lối đi và bến dùng chung cao độ với tàu.
- **134.3** Kiểm tra trên Chrome tại http://localhost:5173/ ở bến Rạch Giá, cầu Rồng, dưới cầu và sát ranh ô ban đêm. Kiểm thử cao độ hai bên các mốc 32, 64, 128 m, va chạm ở bờ và đường qua cầu. Đã sửa thiết lập kiểm thử để nạp đúng vùng và phân biệt đoạn đường bắc qua nước với mép bờ.
- **135.1–135.2** Đi từ cầu tàu vào Cát Bà, Phú Quốc, Côn Đảo, có hải đăng và đường ven đảo. Mở bản đồ thấy người trên tuyến, xe ở bến xuất phát, điểm lên tàu và tên đảo. Giữ nhãn Hoàng Sa, Trường Sa và không mở tuyến giả. Mô hình đảo thu nhỏ ở từng bến, ghim toàn quốc nội suy giữa các điểm trong atlas.
- **135.3** Vé miễn phí, 0–2 kiện, vị trí người và xe, chặng và thời gian lưu theo hồ sơ và xe trong trình duyệt khi chơi đơn, mỗi 0,5 giây và khi rời trang hoặc mất mạng. Trở về gần cầu tàu để đi chuyến về. Không thêm SQL. Chưa hỗ trợ đồng bộ vé qua máy khác hay tải trang lần đầu ngoại tuyến.
- **Kiểm tra Chrome** Dùng hồ sơ khách, đặt xe và người tại bến thử, bấm nhận vé, chọn hai kiện, tăng tốc đồng hồ chuyến, mô phỏng đi bộ vào đảo và quay lại. Đạt cả Hạ Long ↔ Cát Bà, Hải Phòng ↔ Cát Bà, Rạch Giá ↔ Phú Quốc, TP.HCM ↔ Côn Đảo. Đã thử tải lại giữa chuyến Hạ Long, ngắt mạng trong chuyến Hải Phòng, mở và đóng M. Sửa mái tàu che người khi cập bến và nhãn bản đồ lệch ghim, chọn sai điểm đến. Thử lại thấy Cát Bà, xe ở Hạ Long và nhận đủ hai kiện khi trở về.
- **Kết quả** Build đạt, 1.462/1.462 kiểm thử toàn bộ, sau chỉnh giao diện bản đồ chạy lại 23/23 kiểm thử atlas và cảnh quan. [Bốn cặp ảnh và sáu góc kiểm tra](file:///Users/user/.codex/visualizations/2026/12/21/01a29905-4bff-7130-a3fd-45ce6ff7436f/dot-33/index.html) lưu ngoài repo. Chưa thử trên điện thoại thật hay máy chủ online. Vẫn cần xác minh 0126 theo ghi chú đợt 32. Tiếp theo là đợt 34.

## 24/12/2026 · Đợt 32 · Phase 132–133 · Đã triển khai và thử cục bộ

### Phase 132 · Bốn đèo

- Mã Pí Lèng, Khau Phạ, Pha Đin và Ô Quy Hồ có cấu hình cao độ, cua tay áo, chỗ tránh xe và điểm dừng riêng trên mạng đường liên tỉnh. Điều chỉnh cua Ô Quy Hồ để tránh tự cắt đường. Bổ sung lan can có va chạm, vách núi, sương, ruộng bậc thang, đường mòn và góc ngắm hẻm Tu Sản, sông Nho Quế.
- Sửa lỗi bốn trạm nhiên liệu đổi tọa độ khi kéo dài đường đèo. Giữ tọa độ khảo sát trước khi thêm cua, khớp cả 28 trạm liên tỉnh với SQL 0127. Không đổi ID hay giá.
- Chrome tại http://localhost:5173/ chạy mô phỏng GPS và vật lý trên đoạn khoảng 760 m mỗi lượt, VF3 và xe ben, hai chiều trên bốn đèo. Sau sửa đạt 16/16, không ghi nhận hư hại. Đường mòn và cứu hộ đã thử bằng mã kiểm thử, chưa lái tay toàn tuyến.

### Phase 133 · Di sản và đường thủy

- Thêm GPS bến Tràng An, lên thuyền khi đi bộ ở bến trong chế độ khách, camera qua hang, nhũ đá, đèn thuyền và nhãn địa danh trong album. Tràng An và Tam Cốc ghép thành một vòng mô phỏng 48 giây. Thêm bảo tháp Bái Đính 13 tầng.
- Chỉnh mái, đèn lồng, kênh, đường đi qua Chùa Cầu và va chạm nhà ven đường ở Hội An, thân và đầu Cầu Rồng, sáu nhịp cầu ở Huế. Giảm chi tiết từ xa, bỏ cây che tầm nhìn hoặc mọc xuyên đường.
- Chrome dùng hồ sơ khách, đặt vị trí thử tại bến, bấm Xuống thuyền, tăng tốc thời gian để kiểm tra camera và địa danh ở năm mốc, xác nhận trở lại bến. Đã kiểm tra trang so sánh 9 cặp ảnh trước/sau và 4 ảnh thuyền. Ảnh lưu ngoài repo tại [thư viện cục bộ](file:///Users/user/.codex/visualizations/2026/12/21/01a29905-4bff-7130-a3fd-45ce6ff7436f/dot-32.html).
- Tư liệu tham khảo tạo hình gồm [Hà Giang](https://vietnam.travel/things-to-do/ha-giang-loop-where-nature-and-culture-come-one/), [Ninh Bình](https://vietnam.travel/things-to-do/guide-boat-tours-ninh-binh/), [Bái Đính](https://baoninhbinh.org.vn/chiem-nguong-tuyet-tac-thap-bao-thien-13-tang-tai-chua-bai-dinh-260909215727948.html), [Hội An](https://vietnam.travel/things-to-do/historic-hoi-an-melting-pot-of-cultures/), [Huế](https://svhttdl.hue.gov.vn/tin-chuyen-trang-phong-trao/tren-dong-huong.html) và [Cầu Rồng](https://danangfantasticity.com/en/places-to-visit/dragon-bridge).

### Kiểm tra và SQL

- Build đạt. Lần đầu 1.459/1.460 do tọa độ trạm xăng. Sau sửa đạt 21 kiểm thử liên quan và 1.460/1.460 toàn bộ. Chưa thử điện thoại thật hoặc máy chủ online trong đợt này.
- Đợt 32 không thêm migration. Ảnh kết quả Supabase ngày 24/12/2026 xác nhận dấu hiệu 0124, 0125 và 0127. **0126 trả về false** nên thiếu bảng hoặc hàm lưu vị trí. Cần chạy [0126](supabase/migrations/202612230126_world_position.sql) rồi kiểm tra lại. Chưa áp dụng thay đổi máy chủ trong lượt này.
- Đã sửa lỗi 42P01 khi dự án không có bảng lịch sử CLI. Chạy toàn bộ [SQL kiểm tra chỉ đọc](docs/kiem-tra-migrations.sql) một lần trong SQL Editor. Kết quả có 127 dòng, đưa found=false lên đầu. Kiểm tra dấu hiệu trong định nghĩa hàm hiện tại, kể cả khi chạy tay. Bản mới có thể thay thế dấu hiệu cũ. Không suy ra thứ tự đã chạy hoặc tự chạy lại hàng loạt.
- PGlite cục bộ đạt kiểm thử SQL nghề nghiệp. Khi thiếu 0106, 0121, 0123, bộ kiểm tra báo đúng ba dòng false. Sau khi bổ sung đạt 127/127 cả khi không có bảng lịch sử và khi có bảng lịch sử trống. Chưa có kết quả đủ 127 dòng trên máy chủ thật.
- Tiếp theo là đợt 33 về sông, biển và đảo.

## 24/12/2026 · Đợt 31 · Phase 130–131 · Đã thử cục bộ

- 130 · Chỉnh ánh sáng, sắc độ vùng tối, góc bám xe và buồng lái, bảng GPS, kích thước nút dịch vụ cảm ứng. Ảnh so sánh 1280 × 720 trên Chrome ở localhost:5173. Kiểm tra bố cục cảm ứng giả lập 844 × 390 và 390 × 844. Loại cát, đá và cây chắn tuyến phía tây Hà Nội. Tách cao độ đường hai làn khỏi đáy biển, kiểm tra lại cảnh ngày và đêm.
- 131 · Chỉnh tóc, da, nếp áo, khuỷu tay và đầu gối. Thêm ghế GLB dùng chung, co theo bề ngang khoang, kính, sơn, bậc cửa, vạch đồng hồ, chi tiết vô lăng VF 3 và che khe sàn. Bổ sung thông số lái Isuzu NQR. Xe đạp, xe số, VF 3, Isuzu, xe ben và xe khách qua mốc x = −700 bằng mô phỏng điều khiển trong Chrome, không tăng hư hại và bước dịch chuyển lớn nhất dưới 0,15 m ở 60 Hz.
- Apple M4, Chrome ANGLE Metal, cảnh VF 3 trong mưa sau 45 khung làm nóng. Mẫu ngắn 60 khung theo thứ tự thấp / trung bình / cao đạt 55,7 / 60,0 / 60,1 FPS, P95 36,6 / 28,6 / 26,2 ms, GPU trung vị 1,33 / 3,65 / 3,64 ms. Bóng và hậu kỳ bật từ trung bình, phản xạ động bật mức cao. Truy vấn GPU xen giữa các khung, số liệu chỉ tham khảo. Lần đầu mức cao ghi nhận một khung 373 ms. Cảnh thử tách riêng 60 người ở 400 × 240 khoảng 60 FPS.
- Bộ so sánh 12 cặp ảnh lưu ngoài repo. Có cả ngày và đêm tại Hà Nội – Ninh Bình, Mã Pí Lèng, Hạ Long. Hai cặp giao lộ có xe qua lại so riêng ánh sáng và hậu kỳ cũ, mới trên cùng mô hình. Chưa đo giờ cao điểm toàn thành phố. Chưa đo trên điện thoại thật hay rà hết mọi ranh giới. Node đạt 1.457/1.457. Build Vite đạt, còn cảnh báo dung lượng gói. Không thêm SQL.

## 24/12/2026 · Đợt 30 · Phase 128–129 · Đã thử cục bộ

- 128 · Kiểm kê nhà mở, tầng trên, nhà nền và lối thẳng cần rà theo vùng. Bổ sung nhà thấp ở các tuyến ngoài cao tốc, kiểu nhà và màu thảm theo lô. Dùng chung hình học cho sân lát, lề và thảm. Mở các đoạn lan can trùng lối cổng trên đường nhánh, giữ hình ảnh và va chạm đồng nhất.
- 129 · Vạch qua đường tại lối dịch vụ, mở sảnh trường học, thư viện, bệnh viện, chung cư và TTTM Vịnh Sao. Xe vẫn bị chặn. Nhân viên theo giờ mở cửa, người bên trong ra được sau giờ đóng. Lưu đường quay về khi đỗ gần điểm đã chọn, sửa đường về Sen Retreat và lỗi camera gần quầy.
- Chrome tại http://localhost:5173/ với hồ sơ khách. Đặt nhân vật gần nhà Loft rồi đi qua cổng, mở cửa, lên xuống tầng và trở về đường. Đặt nhân vật ngoài bệnh viện rồi đi vào và lùi ra. Mở M, chọn Về xe, thấy Đã tới xe và lên xe lại tại điểm xuống. Kiểm tra logic trong Chrome cho 40 điểm, gồm đường nội khu công viên, và hai hồ sơ mua, thuê nhà. Thử nhận ca, lương 15.000 ₫, giao bưu kiện, vé bay và hai kiện hành lý, từ chối thao tác trùng. Chưa thao tác thủ công toàn bộ quầy hay dùng tài khoản máy chủ thật.
- Bản đồ gốc có 720 lô thử đường tiếp cận hai chiều, cho phép đi vòng và dùng mốc cách tâm 12 m khi thiếu dữ liệu lề. Cảnh Chrome có thêm lô tải theo vùng, ghi nhận 732 nhà có mô hình mở, 368 nhà có tầng trên. Nhà nền và lô công nghiệp vẫn được phân loại riêng. Không suy rộng số liệu sang mọi ô liên tỉnh.
- Kiểm thử cục bộ gồm build Vite (còn cảnh báo gói trên 500 kB), PGlite đạt và Node đạt 1.455/1.455. Không thêm migration.

## 24/12/2026 · Đợt 29 · Phase 126–127 · Đã thử cục bộ

- Master Plan đã chia đợt 29–35 thành Phase 126–139. Đợt 30–35 chưa triển khai trong lượt này.
- 126 · Thêm xe nền hai chiều trên hành lang liên tỉnh dài, duy trì xe qua ô cảnh và nhường trước chỗ quay đầu. Tự lái báo rẽ phải khi tới mốc thành phố, chỉ dịch điểm dừng trong 18 m cuối. Loại bỏ việc bám lại kết quả GPS cũ khi đã đi xa. Kiểm tra đồ thị 25 mốc, hai miệng 28 trạm. Lấy mẫu tim đường mỗi 5 m tại 33.544 điểm trên 67 đoạn, không thấy điểm thiếu mặt đường.
- 127 · Cây xăng và sạc, quầy mua và dùng bánh mì, nước suối, nghỉ hồi sức và nút WC (thông báo, chưa có nội thất WC). Giới hạn biển Hồ Sen theo chiều bắc nam, giữ luồng tàu Hải Minh. Sửa điểm đi bộ bị tính là biển tại 4 trạm Tây Bắc, giá xăng lấn đường tránh và công trình chặn đường Phong Nha. Chuyển quầy ra khỏi nhóm nút chỉ hiện khi lái xe.
- Chrome localhost:5173, hồ sơ khách Xforce, giao thông thường, tăng số bước vật lý giữa khung hình. Đặt GPS bằng phiên thử và bấm Tự lái GPS. Hà Nội → Đất Mũi → Hà Nội cùng xe, không đặt lại giữa chặng, không can thiệp tay lái, không va chạm ghi nhận, còn 52,42% rồi 1,00%. Thử nối tiếp đi Bắc Ninh thì hết xăng. Mô phỏng Node khứ hồi độc lập còn 24,44%. Tăng tốc có thể làm GPS cập nhật muộn, không dùng số liệu này làm định mức tiêu hao. Đèn, vượt, chướng ngại và đổi tuyến được thử riêng bằng kiểm thử tự động.
- Sau khi sửa lỗi tấp sớm sát lan can, thử riêng Chrome với bình đầy, M → Bản đồ Việt Nam → Bắc Ninh từ Hà Nội. Tới x 317,212184 và z −102,040662, cách tim đường khoảng 2,01 m, về P, hư hỏng 0. M, Escape, tải lại đều giữ nguyên tọa độ. Chưa chạy lại cả vòng xuyên Việt sau tinh chỉnh 18 m cuối.
- Chrome đặt xe tại trạm Hà Nội – Khau Phạ. Xforce bơm 1 L mất 18.000 ₫, VF3 sạc 75% lên 100%, hồ sơ khách riêng thử mua và dùng bánh mì, nghỉ và WC. Đã đặt nhân vật ở quầy để kiểm tra nút.
- npm test đạt 1.452/1.452. Sau sửa cuối chạy lại 76/76 bài liên quan. npm run test:db đạt, chạy hai lần migration 0127 trong PGlite, kiểm tra trừ tiền và từ chối sai vị trí ở 28 trạm. Build đạt, còn cảnh báo kích thước gói. Chưa chạy supabase/migrations/202612230127_rest_stations.sql trên Supabase thật. Còn thử giao dịch online sau migration, lái dài ở tốc độ thường và kiểm tra từng nút giao ngoài các mẫu tự động.

## 24/12/2026 · Đợt 28 · Phase 124–125 · Đạt kiểm thử cục bộ

- 124 · Bản lưu trên máy mỗi 1,5 giây, gửi vị trí thay đổi mỗi 10 giây và khi có mạng. Server xác thực chủ xe, xe đang chọn, vùng nội đô hoặc cách tim tuyến dưới khoảng 45 m và phiên bản ghi. Không kiểm tra tốc độ di chuyển giữa hai lần lưu. Chấp nhận bản lưu cũ, ưu tiên bản máy chủ khi cục bộ hỏng hoặc khác phiên bản. Khi mở phòng nhóm mất mạng, thử lại thao tác đọc khi có kết nối, tránh gửi lại lệnh giao lái.
- PGlite · Chạy hai lần migration 202612230126_world_position.sql trên DB thử, kiểm tra 67 đường, chống ghi khác chủ, sai xe và trùng phiên. Chạy tests/integration/world-position-pg.mjs, travel-party-pg.mjs và world82-pg.mjs. Đổi lái, khôi phục ghế, chuyển chặng, mất kết nối đạt. Chênh lệch tiền và hàng bằng 0 ở 1, 4 và 12 nhóm.
- 125 · Giữ tối đa 23 ô, ưu tiên gần camera trong khung đầu. npm test đạt 1.448/1.448, sau sửa xử lý mất mạng chạy lại 13 bài liên quan đều đạt. npm run build đạt, còn cảnh báo kích thước gói.
- Chrome 159 tại localhost:5173, Vite, 1280 × 720, đồ họa thường, Xforce khách. Đặt xe tại từng mốc. Thời gian chuyển tính tới lúc cụm mới xuất hiện trong đồ thị cảnh, chưa tính tải đủ mọi tài nguyên. Đợi 2,2 giây rồi lấy mẫu requestAnimationFrame trong 3,5 giây. RSS cộng các tiến trình của Chrome thử, có thể tính trùng bộ nhớ dùng chung.

| Mốc | FPS | P95 khung (ms) | Chuyển (ms) | RSS (MiB) |
|---|---:|---:|---:|---:|
| Ninh Bình | 60,2 | 18 | 227 | 1733 |
| Hạ Long | 60,2 | 19 | 114 | 1515 |
| Huế | 59,9 | 20 | 124 | 1661 |
| Ninh Bình lượt về | 60,0 | 20 | 128 | 1523 |

- Thử riêng hai vòng, sau thu gom bộ nhớ tại Ninh Bình lần lượt 144, 158, 153 MiB heap JS. Cả ba lượt giữ một cụm và 5.797 hình học. Mở M, Escape, tải lại giữ x −211,700637 và z 2276,893966. Thử lại có ngắt mạng trong Chrome rồi kết nối lại.
- Còn chạy migration 0126 trên Supabase thật, thử nhiều tài khoản trên nhiều thiết bị và đo điện thoại thật. Đổi lái hiện dùng phòng du lịch đã có, chưa đo đồng bộ xe tự do liên tỉnh giữa nhiều máy.

## 24/12/2026 · Đợt 27 · Phase 122–123 · Đã triển khai theo cụm

- 122 · Cảnh quanh 23 mốc liên tỉnh, địa hình ruộng tầng, lối đi và cọc tiêu vùng cao, núi đá vôi GLB, cửa hang, mái chùa, cầu vòm và cầu dây văng. Gắn tên vùng vào ảnh lưu trong album. Chặn xe và người tại công trình chính và bờ nước.
- 123 · Sóng và triều dùng đồng hồ chung. GPS bến Hạ Long, Hải Phòng đi Cát Bà, Rạch Giá đi Phú Quốc, TP.HCM đi Côn Đảo. Vé miễn phí, 0–2 kiện, đi bộ trên cầu tàu phía đảo, quay về chỗ lên tàu. Bản đồ ghi rõ các điểm chưa có tuyến, gồm Hoàng Sa và Trường Sa.
- Chrome localhost:5173 · Đặt Xforce tại cùng tọa độ, cố định camera để so ảnh 1280 × 720 trước/sau tại Ninh Bình, Mã Pí Lèng, Huế, Hạ Long, Tây Nguyên và Đất Mũi. Thử sương 18 giờ tại Mã Pí Lèng và Huế. Đặt người tại bến Hạ Long, dùng nút vé và hành lý, tua một phần đồng hồ chuyến, đi bộ 2,97 m trên bến Cát Bà, trở về nhận lại 1 kiện. Ảnh thử lưu ngoài repo.
- Đã sửa trạm dịch vụ sát nhịp cầu, màu nền vùng đá vôi, giới hạn mặt nước Hải Phòng tránh nền giáo xứ Chúa Kitô Vua. Sửa bài thử dùng dữ liệu vùng cũ sau chuyển vùng. npm test đạt 1.447/1.447. Vite build đạt, còn cảnh báo kích thước gói.
- Còn mở rộng các cụm nước thành biển liên tục, bổ sung địa hình riêng từng đèo, nội cảnh hang và đất đảo. Chuyến đi thu nhỏ trong phiên hiện tại. Chưa chạy xe xuyên suốt tất cả các chặng hoặc kiểm tra điện thoại thật.

## 24/12/2026 · Đợt 26 · Phase 120–121

- Thêm mạng 25 mốc đất liền dựa vào phép chiếu của bản đồ Việt Nam. Giữ các đường nội đô cũ để tránh cắt qua giáo xứ, trùng vỉa hè hay thay đổi cự ly trả công. Tạo đoạn đường 3D theo vùng, biển hướng hai chiều, quốc lộ, cao tốc, đèo, 28 trạm nghỉ có vòng quay đầu và các sân quay xe. Mốc là tọa độ trong game, chưa mô phỏng chính xác hình học đường thực địa.
- GPS, bản đồ và tự lái dùng chung đồ thị cho hành trình ô tô. Đường tránh cho xe trên 3,5 tấn ở đèo Hội An – Tây Nguyên, tính lại khi lệch hướng, ngập hoặc đóng đường. Mở lưu và tải vị trí trên đường liên tỉnh. Không sửa dữ liệu tài khoản, không thêm SQL.
- Thử đầu tiên Xforce hết nhiên liệu trước đích. Điều chỉnh tiêu hao trên phần đường xa ngoài vùng đô thị còn 1/3, đồng bộ dự toán GPS. Chạy mô phỏng Xforce trời quang, tắt xe nền, bước 1/15 giây. Hà Nội – Đất Mũi khoảng 47,8 km game, còn 61,2%. Đặt xe ở mốc quay đầu để chạy ngược cùng mức nhiên liệu, về Hà Nội còn 22,4%, hai chặng không hỏng xe. Đèn và vượt xe có kiểm thử riêng.
- Chrome localhost:5173, ảnh trước/sau 1280 × 720 tại Hà Nội. Đặt GPS Ninh Bình, báo rẽ phải sau 42 m. Dùng phiên thử đặt xe qua Ninh Bình, Huế, Đà Nẵng, Tây Nguyên, TP.HCM, Đất Mũi rồi về. Các mốc đều có mặt đường. Mở và đóng M ở Đất Mũi rồi tải lại, giữ x = -5061,928 và z = 34063,851 cùng GPS Ninh Bình. Đã sửa biển trùng và khoảng trống mặt đường ở chỗ quay đầu.
- Build đạt, npm test đạt 1.445/1.445. Chưa lái thủ công toàn tuyến trên Chrome có giao thông. Đợt 27 tiếp tục cảnh quan vùng và địa danh, đặc biệt điểm quay đầu Đất Mũi còn trống. Trạm nghỉ chỉ có đường vòng và biển, dịch vụ nhiên liệu vẫn theo điểm xăng hoặc sạc sẵn có.

## 24/12/2026 · Đợt 25 · Phase 118–119

- Bản đồ M thêm dải dịch vụ gần nhất, giờ mở cửa và lịch hoạt động từ dữ liệu NPC. Chọn từ dải, tìm kiếm hoặc danh sách để GPS nối điểm dừng xe với lối bộ. Khi xuống xe có thể chọn Về xe. Không thay đổi hồ sơ hay SQL.
- Trường, thư viện, bệnh viện, chung cư và Vịnh Sao có khung cửa, kính trượt, quầy, đèn và thảm. Phím F tại chung cư An Bình mở sảnh có tủ thư. Dùng lại nội thất và cơ chế tương tác hiện có ở các quầy khác. Đường vào giáo xứ đi vòng tượng Fatima. Đã cắt đoạn lan can chắn lối vào trường Ban Mai.
- Nối điểm làm việc Đồng Nam, kho, bãi cảng, ga, sân bay, phà, quầy vé xe khách, khu vui chơi và lễ tân Sen Retreat. Kiểm tra hồ sơ vdo3 gồm 40 điểm, trong đó 39 điểm có 97 đoạn đi bộ và khu vui chơi dùng bộ dẫn đường riêng.
- Chrome localhost:5173, 1280 × 720, dùng hồ sơ khách riêng và đặt sẵn vị trí để so sánh. Bấm M, chọn Vịnh Sao, Enter xuống xe, kiểm tra chỉ dẫn tới sảnh, chọn Về xe, đặt lại nhân vật tại điểm xuống và Enter vào ghế. Ở An Bình đã chọn lối tắt, xuống xe và bấm F vào sảnh. Ảnh nằm ngoài repo.
- Chrome tại Ban Mai, sau khi đặt nhân vật ở lối từ đường và di chuyển xe ra khỏi lối thử, giữ W đi được 5,14 m qua đoạn lan can cũ vào sân.
- Build đạt, toàn bộ 1.442 kiểm thử đạt. Sau đó mở rộng và chạy lại 2 kiểm thử service-access, xác nhận xuống và lên lại Xforce tại 40 điểm, tìm đường từ cửa xe và kiểm tra từng đoạn. Bộ tự động bao gồm kiểm tra lịch, điểm giao dịch, nhận ca, vé tàu và giao nhận. Chưa tự lái hoặc đi bộ trọn mọi tuyến và thực hiện từng giao dịch trong Chrome. Các sảnh vẫn dùng màn hình tương tác trong game.

## 24/12/2026 · Đợt 24 · Phase 116–117

- Chỉnh dáng người, mặt, áo, giày, chuyển trọng tâm và điểm nối đùi theo xương hông. Giữ cơ chế đặt chân theo mặt đường. Giảm chi tiết chân NPC ở xa. Sửa điểm nắm vô lăng theo mặt phẳng nghiêng, kiểm tra bán kính trong 3D.
- Thêm khung kính và nẹp Xforce GLB 42.888 byte từ tools/bake-car-trim.mjs, sàn, bàn đạp, tay và tay áo trong cabin. Chỉnh phản xạ sơn và kính dùng chung theo đêm, bụi và độ ướt ở chế độ có hiệu ứng. Dùng lại vật lý, đèn, âm thanh và hư hỏng.
- Sửa tải cảnh phía tây khi đi xe hai bánh theo người lái thay vì ô tô đỗ lại. Kiểm thử mô phỏng xe đạp, xe máy, Xforce, tải C1 và xe khách đường dài qua mốc x = -160. Build đạt, npm test đạt 1.440/1.440.
- Chrome localhost:5173, ảnh 1280 × 720 ở Hà Nội với góc máy cố định để so sánh ngoại thất và người, chuyển camera X vào cabin, Enter xuống xe và W đi 1,51 m. Cảnh thử riêng 60 NPC có 15 → 60 → 20 người giảm chi tiết chân khi lùi rồi quay lại, do ngưỡng chuyển hai chiều khác nhau. Kiểm thử logic với 180 NPC.
- Còn mở rộng nội thất chi tiết ngoài Xforce, kiểm tra trực tiếp từng loại xe qua ranh giới trên Chrome và đo trên thiết bị di động thật.

## 24/12/2026 · Đợt 23 · Phase 114–115

- Cập nhật nhựa đường, sơn, vạch qua đường, gạch và bó vỉa. Trên nhánh -2/0/z ở cửa ngõ Hà Nội, thay lan can bằng 436 đoạn bó vỉa và vỉa hè, trong đó 70 đoạn hạ thấp. Cây dùng tán GLB biến thiên theo vùng, phân biệt thường xanh và thay lá, có chuyển động gió. Sửa lỗi tên biến GLSL trùng hàm gây lỗi biên dịch mặt đường trên Chrome.
- Dựng lại valley.glb bằng tools/atlas-scenery.py. Sáu kiểu nhà có màu theo vùng và lô, cổng, đèn, lam gỗ, tủ dưới cầu thang, ghế, thảm và phòng tầng trên theo mẫu. GLB tăng từ 3,62 lên 4,37 MB. Trên tuyến gốc của hồ sơ mặc định đếm được 716 lô có thể vào, 359 lô có tầng hai.
- Chrome localhost:5173 với hồ sơ khách. Chụp trước và sau bằng góc máy cố định trong bài thử. Thử riêng camera chơi thật, đặt nhân vật sau khi xuống xe ở mặt đường trước căn Loft gần X −642, Z 148. Dùng W, S, Enter để đi qua vỉa hè, mở cổng, mở cửa, lên và xuống cầu thang, đóng cửa, đóng cổng và trở lại mặt đường. Ảnh lưu ngoài repo.
- 1.438/1.438 kiểm thử đạt, bao gồm giao cắt, va chạm, kiểu nhà sau tạo lại và quyền thuê, sở hữu. Sau khi bổ sung trang trí phòng ngủ đã kiểm tra lại 45 bài liên quan, chụp lại trên Chrome và build đạt, còn cảnh báo kích thước gói. Chưa thử hợp đồng online bằng tài khoản thật hoặc khảo sát từng căn. Tiếp theo là đợt 24 về người và phương tiện.

## 24/12/2026 · Đợt 22 · Phase 112–113

- Dùng chung HDRI Hồ Sen ở mức thường trở lên khi không tiết kiệm pin hoặc giảm chi tiết. Chỉnh màu trời, mây, ánh sáng theo giờ, địa hình xa, hạt nhựa đường, độ nhám khi mưa và hậu kỳ.
- Cân camera bám xe theo chiều dài và tỉ lệ khung hình. Tăng diện tích lái trên máy tính, làm rõ mũi tên, thẻ GPS, bản đồ nhỏ và tốc độ. Khi chạy thử, nhắc nhận dấu che xe nên đã chuyển sang bên trái và kiểm tra lại.
- Chrome localhost:5173, Xforce tại cửa ngõ Hà Nội hướng về Bắc Ninh. Ảnh trước và sau dùng cùng vị trí, hướng và giờ khởi tạo buổi sáng. So sánh nắng, mưa, ban đêm. Tự lái 32 km/h, mở M rồi đóng, tiếp tục 37 km/h. Thử 390×844 và 844×390 với vùng khuyết giả lập bằng Chrome DevTools.
- WebGL2, cửa sổ 1280×720, khung 3D tăng từ 1280×550 lên 1280×664. Sau khi cảnh ổn định, đo 80 lần requestAnimationFrame khi đỗ xe. Thấp, thường và cao đều xấp xỉ 17 ms mỗi nhịp. Chưa đo riêng thời gian GPU hoặc FPS chạy đường dài trên điện thoại thật.
- Bộ kiểm thử đạt 1.437/1.437. Sau tinh chỉnh kiểm tra lại 79 bài liên quan và chạy build thành công, còn cảnh báo kích thước gói và import. Bước tiếp theo là đợt 23 cải thiện đường, nhà và cây.

## 24/12/2026 · Đợt 21 · Phase 110–111

- Cập nhật [đợt 21–28](Vietnam-Driving-Online-Master-Plan.md#dot-21-28). Bản đồ toàn quốc đặt GPS vào phiên lái hiện tại. Bỏ cửa sổ hành trình riêng. Mở tuyến mẫu hai chiều Bắc Ninh – cửa ngõ Hà Nội trên đường phía tây. Chỉnh tự lái khi ra khỏi chỗ đỗ và qua góc gấp.
- Giữ các điểm dịch vụ và tuyến tàu Hải Minh sau khi kiểm tra phương án đường mới. Bổ sung nhà, cây, biển Hà Nội. Giới hạn mặt biển theo đường bờ và lùi đồi thông khỏi tầm nhìn.
- Lưu cục bộ khi lái tự do theo hồ sơ và mẫu xe. Kiểm tra Chrome trên localhost:5173 với Xforce, hồ sơ khách và GPS tự lái. Tăng số bước mô phỏng mỗi khung khi chạy thử. Không dịch chuyển xe. Mở và đóng M giữ nguyên tọa độ ở giữa đường và ở đích. Tải lại giữa đường tại (−324.071789, 50.587142), ở đích tại (−640.256773, 277.721440). Sai số cả hai lần 0 m, đúng hướng và xe, trở về số P và bật phanh tay. Bật lại tự lái sau lần tải giữa đường. Không xuất hiện khung hành trình riêng.
- Kiểm thử 1.437/1.437 đạt, build đạt với cảnh báo kích thước gói, git diff --check sạch. Chiều về đã kiểm tra tìm đường bằng mã, chưa lái thử trên Chrome. Xe tới đích dừng gần vạch tim đường, cần bổ sung vị trí tấp lề. Các tuyến chưa nối chỉ xem trước. Đồ họa và HUD chung thuộc đợt 22, mở rộng đường liên tỉnh thuộc đợt 26, đồng bộ máy chủ thuộc đợt 28.

## 24/12/2026 · Dọn chế độ sát hạch cũ và rà soát Phase 101

- Gỡ màn sa hình, đường trường, sân tập tự do, lý thuyết, lịch sử thi trên giao diện, các tài nguyên và bài kiểm thử riêng. Giữ chức năng lái xe trong thế giới hiện tại, học nghề và dữ liệu người chơi. Build và git diff --check đạt. Đã khởi chạy npm test, chưa xác nhận kết quả cuối hoặc thử Chrome sau khi gỡ.
- Phase 101 còn tách trạng thái xe thành phố và chuyến liên tỉnh. M đóng cửa sổ hành trình và hiện lại thành phố. Đã giải thích, chưa sửa phần bản đồ theo yêu cầu trả lời trước.

<a id="dot-13-20"></a>

## 23/12/2026 · Đợt 13–20 · Phase 97–109 · Nhà hai tầng, ghé nhà và chuyển chặng

- Sáu kiểu nhà, trong 705 căn mặc định ở Bắc Ninh có 355 căn hai tầng. Thêm cầu thang gỗ 18 bậc, tay vịn, ô thông tầng, va chạm theo tầng, hoạt ảnh và camera theo bước. Có phòng ngủ, góc đọc sách, tủ, thảm, tranh, giàn che và bồn hoa tùy mẫu.
- Thử Chrome localhost:5173 từ cổng X 385 Z −98, qua sân, vào nhà, lên tầng 2, xuống lại và đóng cổng. Tại làng tranh Đông Hồ đã thử Ghé nhà bên phải, qua hai lớp cửa, lên xuống cầu thang và Về tuyến. Khi ghé, nhân vật xuất hiện ở cổng. Mốc lưu vẫn là chặng di chuyển.
- Kiểm tra hình học 171 chặng và trải nghiệm, chọn được 3.526 vị trí nhà trên 80 chặng có nhà, gồm cả lượt về. Kiểm thử va chạm cầu thang, cửa, các mẫu nhà và khớp đường tại ranh giới. Chrome chạy ô tô tự đi Hà Nội → Ninh Bình → Hải Phòng → Hạ Long, qua hai lần chuyển trên cùng canvas, đo đầu chặng hai 57 km/h. Hành trình giữ tối đa ba cảnh liền kề và tự chuyển khi cùng phương tiện, không có lịch nghỉ bắt buộc.
- Build đạt, 1.489/1.489 kiểm thử đạt. Sau bổ sung tay vịn, kiểm tra lại 14/14 bài atlas, chạy lại build và Chrome. Ảnh ngoài repo. Không cần SQL.
- Phạm vi còn lại trong [hồ sơ từng đợt](docs/vietnam-atlas.md). Hành trình vẫn rút gọn, chưa lái tự do từ đường nội đô ra toàn quốc trên cùng địa hình. Đổi phương tiện vẫn có bước xác nhận. Chưa đo trên điện thoại thật hoặc kiểm tra toàn tuyến ngoại tuyến. Các ghi chú bên dưới là lịch sử trước lượt này.


## 23/12/2026 · Đợt 13–20 · Phase 97–109 · Nhà dân, cảnh quan và bản đồ

- Tạo `src/valley.glb` với cây, núi đá vôi, bốn kiểu nhà khác mái, màu, cửa, ban công, cách bố trí nội thất. Phân kiểu theo lô cố định. Áp dụng cho khu dân cư và một số chặng tham quan. [Ghi chú và hướng dẫn](docs/vietnam-atlas.md).
- Bắc Ninh mặc định có 705 lô nhà dân mở được cổng và cửa tầng trệt, giữ va chạm xe. Đã loại lô có quầy ngân hàng che cổng, nhà chồng lấn hoặc lối vướng hộ lan. Thử va chạm dọc lối vào từng nhà. Trên Chrome localhost:5173, hồ sơ khách được đặt trước cổng X 385, Z −98, dùng Enter và W đi qua sân vào phòng, S lùi ra, đóng cổng bằng nút trên màn hình. Cửa giữ trạng thái trong phiên chơi.
- Cùng SVG bản đồ và vị trí khi thu phóng từ đường phố đến toàn quốc, định vị khu trọ tại Bắc Ninh, thêm 50 mốc đảo và bãi, gồm Hoàng Sa và Trường Sa. Chrome thử tìm Lý Sơn, GPS Showroom, quay lại vị trí và màn hình hẹp. Tọa độ mô phỏng trong game.
- Thêm tuyến Bắc Ninh – Hạ Long và Mã Pí Lèng – Sa Pa, sửa nút nối ở cảng, làng và nhà máy, thêm vòng quay đầu tại giáo xứ. Đồ thị đường mặc định có 10.015 nút liên thông, số đầu mút bậc một giảm từ 33 xuống 0. Kiểm tra hình học 98 chặng và 73 trải nghiệm.
- Kiểm tra build, 1.487 kiểm thử tự động, git diff --check và Chrome. Ảnh đặt ngoài repo. Không thay đổi SQL.
- Chưa chốt toàn bộ đợt. Chưa có chuyển vùng 3D liền mạch toàn quốc, nhà ven các chặng du lịch vẫn là cảnh nền, chưa có cầu thang cho mẫu nhà dân mới, chưa lái thực tế mọi tuyến hoặc đo trên điện thoại thật. Còn các đầu việc phát hành nêu bên dưới.

## 23/12/2026 · Đợt 13–20 · Phase 97–109 · Lượt nâng cấp hình ảnh

- Phase 97–99. Nhân vật áo dài xanh và hướng dẫn viên áo đỏ dùng hai bộ xương riêng trong phần đi bộ du lịch. Thêm phản xạ HDRI, bóng nắng, mây, chi tiết mặt đường, chỉ dẫn theo đường cong và xe thuê trắng. Xe và ngoại hình đã lưu trong hồ sơ gốc được giữ nguyên.
- Phase 100–108. Dựng thung lũng và đường mòn, đồng lúa, nhà ven đường, cột điện, cây cỏ, đá vôi và đảo nhỏ. Thêm cảnh đèn lồng, nhà ven sông và bờ biển phía Nam. Giới hạn tam giác hiển thị theo từng ô dọc chặng. [Chi tiết và phạm vi còn mở](docs/vietnam-atlas.md).
- Phase 109. Lưu album theo nơi đến, đặt phòng, nghỉ, tính chi phí và hoàn điểm mô phỏng. Đã kiểm tra đặt, hủy, đặt lại và nghỉ ở Ninh Bình trên Chrome. Không trừ ví và không chạy SQL.
- Chrome tại localhost:5173. Ảnh trước/sau tuyến Hà Nội → Ninh Bình và đi bộ Hang Múa lưu ngoài repo. Đo ngắn 120 khoảng khung hình ở tốc độ thường, cả hai khoảng 60 FPS, P95 16,7 ms. Thử desktop và cửa sổ điện thoại dọc/ngang. Chạy lại 21/21 chặng với 3 hồ sơ khách mới, tăng tốc chuyển động 38 bước mỗi khung hình. Build đạt, cảnh báo gói lớn. npm test đạt 1.483/1.483, git diff --check sạch.
- Chưa chốt phát hành. Đồ họa còn cách ảnh tham chiếu, mô hình chuyên biệt từng địa danh, NPC toàn thế giới, dữ liệu đường thực, nạp vùng liên tục, giao dịch online, bàn giao người lái và máy thật còn mở.

### Lượt bản mẫu trước đó ngày 23/12/2026

- Phase 97. Gắn 17 xương khi nạp Lan, dùng chung bộ xương giữa ba mức chi tiết của cùng người. Dáng đi theo quãng đường, quay, khuỵu gối, chớp mắt, vẫy tay và tiếp đất. Chrome tại localhost:5173/?sen95=lan ghi nhận 6 phần lưới hiện, đứng → đi → chạy → nhảy → đứng. 53 kiểm thử người, hoạt ảnh, xe đạp, taxi, ảnh, nhà, đò và đoàn xe đạt. Người chơi mặc định và NPC giữ ngoại hình cũ, dùng khớp xương và theo dõi bước đi của người qua đường. Chưa chuyển toàn bộ NPC sang GLB, chưa nghiệm thu hai người thật và các tư thế chuyên biệt của Lan.
- Phase 98–99. Thử bảng lil-gui bằng ?tune, hậu kỳ hiện có, chỉnh chiếu sáng, phản xạ và góc máy, bản đồ nhỏ tròn và đồng hồ khi lái. 13 kiểm thử hậu kỳ và bản đồ nhỏ đạt. Chưa so đầy đủ các thư viện và mọi loại xe.
- Phase 100–109. Đã mở bản mẫu hành trình mô phỏng riêng từ M → Bản đồ Việt Nam, kèm lộ trình địa phương, chuyển phương tiện và tham quan. Chưa phải bản đồ đường thật hay thay thế tài khoản, vé, kinh tế và hệ thống online. [Phạm vi, nguồn và kết quả](docs/vietnam-atlas.md).
- Phase 97 và 101. Lan là hướng dẫn viên GLB trong các chặng đi bộ, nạp theo nhu cầu. Bản dựng có một tệp Lan 263,22 kB. Tách bản lưu theo tài khoản, giữ sức đi bộ, ngày đêm và thời tiết. Chuyển chặng dùng lại canvas WebGL. Thử mở lại Hang Múa trên Chrome thấy còn 79% sức, đêm và sương.
- Phase 102–109. Có 27 điểm chính, 90 cạnh có hướng, 70 lựa chọn tham quan. Thêm cabin và dây cáp, đổi góc nhìn trên biển, thêm chi tiết cho Cầu Rồng, Cầu Vàng, Thê Húc, Long Biên và Chùa Cầu. Đã kiểm tra Cầu Rồng ban đêm và Cầu Vàng ban ngày. Ba chuyến mẫu 7 + 6 + 8 chặng hoàn tất trên Chrome localhost:5173 với bước mô phỏng tăng tốc. Chưa chạy liên tục tất cả ở tốc độ thường.
- Hồi quy GPS. Taxi đứng chờ cạnh xe đạp điện đã ngã khiến sự cố không thể dọn theo khoảng cách. Cho giải tỏa sau 35 giây khi xe người chơi dừng và xe ngã cùng người đã nằm yên. Bài đón taxi đúng hướng, đúng ô, không hư hại đã đạt lại.
- Kiểm tra cục bộ ngày 23/12. Build thành công, còn cảnh báo gói trên 500 kB. Bộ npm test đạt 1.481/1.481 sau sửa lỗi taxi. Đo 120 khoảng khung hình mỗi cảnh trên Chrome máy tính, P95 từ 16,7 đến 16,8 ms. Màn hình dọc và ngang được mô phỏng bằng kích thước cửa sổ. Còn đo điện thoại thật và đối chiếu từng địa danh. Chưa chốt phát hành đợt 13–20.
- Người dùng xác nhận đã chạy 0124 và 0125. Không cần SQL mới cho bản thử này. Các migration sau chỉ chạy khi thực sự cần để kiểm thử, còn lại liệt kê cuối đợt.

<a id="dot-13"></a>

## 23/12/2026 · Đợt 13 · Phase 96.1–96.6 · Kho GLB và Blender

- [Kho mô hình, nguồn CC0 và số đo](docs/kho-glb.md). Đã dựng Lan với khuôn mặt từ MakeHuman, tóc đen, nón lá, áo dài đỏ hoa mai và quần lụa. Blender 4.3.2 chạy tạm, kiểm tra SHA-256 trước khi xuất. [Thử Lan trên Vite](http://localhost:5173/?sen95=lan) bằng cách đi bộ tới ghế Hồ Sen. Chỉ đổi hình hiển thị trong vùng thử. Giữ dữ liệu chơi và va chạm.
- Chrome tại localhost:5173, 1280 × 720, cùng góc máy, HDRI và vị trí như Michelle. Kiểm tra thước 2 m, cửa 2,1 m, ghế và sedan. Lan cao 1,72 m tính cả nón. Đã sửa lỗi thân áo, quần và đầu biến mất khi giảm lưới, kiểm tra lại tại 4, 10 và 22 m. Đã thử đi, chạy, nhảy, rời vùng, chặn tải GLB và trở lại sau khi khôi phục mạng. Ảnh nằm ngoài kho mã.
- Chọn Meshopt 263.216 byte, giảm 79,5% so với GLB gốc. Đã thử cả Draco. Build đạt, cảnh báo kích thước gói cũ. dist chỉ có một GLB ghế, không kèm mô hình thử. 12/12 ca kiểm tra liên quan đạt. Toàn dự án đạt 1.473/1.474, còn ca GPS đón taxi đã ghi ở đợt 12.
- Tiếp theo là Phase 97 cùng đợt 13. Lan đang cử động bằng điểm xoay, chưa gắn xương toàn thân, chưa thử biến dạng xương sau nén hay thay NPC đại trà. Chưa đo điện thoại thật.

<a id="dot-12"></a>

## 23/12/2026 · Đợt 12 · Phase 95.1–95.6 · Thử GLB và HDRI tại Hồ Sen

- Mở Vite với [cả hai](http://localhost:5173/?sen95=both), [chỉ người](http://localhost:5173/?sen95=model), [chỉ HDRI](http://localhost:5173/?sen95=light) hoặc [mặc định](http://localhost:5173/). Đi bộ đến ghế ở x = −468, z = 241,15. Vùng bật 28 m, rời 32 m gỡ thử nghiệm và trả ánh sáng cũ. Chỉ thử trên người chơi đi bộ. W đi, Shift + W chạy, phím số 0 thử hoạt ảnh nhảy tại chỗ. Giữ nguyên va chạm, điều khiển, camera, hồ sơ và trời động.
- [Michelle và Xbot từ Three.js](https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf) đã có xương Mixamo và được xuất qua Blender. Ghép lại 66 kênh mỗi động tác, hiệu chỉnh tư thế chân, loại chuyển động tiến của gốc, dùng đứng, đi, chạy từ Xbot và tạo riêng động tác nhảy. GLB 1,96 MB. [Park Parking 1K](https://polyhaven.com/a/park_parking) CC0, HDR 1,70 MB, cường độ 0,55. [FAQ Adobe](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) cho phép dùng trong game. Chưa tải trực tiếp bằng Adobe ID hay tự xuất FBX qua Blender. Cần xác minh quyền phân phối từng mẫu trước khi phát hành. Đã kiểm tra cả hai tệp đều nằm ngoài dist.
- Đã sửa lỗi cả người cũ và mới chìm giày trên mặt lát 14 cm do độ nâng mặc định 2,6 cm. Chân đứng y = 0,142 m, nhân vật cao khoảng 1,71 m. Đã xem bóng chân và ghế cao 0,865 m. Đối chiếu kích thước trong mã với cửa Hồ Sen 2,8 m và nóc sedan khoảng 1,47 m. Chưa chụp cạnh xe và cửa.
- Chrome tại localhost:5173, hồ sơ khách, 1280 × 720, camera cố định, trời quang 9h, cùng cấu hình NPC. So cả bốn sau khi sửa độ cao chân. Thử thêm camera xa ở 844 × 390 và 390 × 844, rời rồi quay lại, đứng → đi → chạy → nhảy → đứng. Chưa thử điện thoại thật.

| Cảnh | Sẵn sàng (ms) | FPS | P95 (ms) | Heap JS (MiB) | RSS Chrome (MiB) | Lệnh vẽ trung vị |
|---|---:|---:|---:|---:|---:|---:|
| Cũ | 4023 | 61 | 23 | 364 | 1120 | 149 |
| GLB | 3788 | 61 | 20 | 383 | 1115 | 73 |
| HDRI | 3524 | 61 | 19 | 379 | 1448 | 171 |
| GLB + HDRI | 3648 | 61 | 19 | 386 | 1063 | 73 |

- Một lượt mỗi cấu hình, lấy 65 khung sau khi ổn định, đếm lệnh vẽ WebGL2 qua các lượt kết xuất. RSS cộng các tiến trình phiên Chrome. Thời gian tải gồm Vite và mã đo, chịu ảnh hưởng bộ nhớ đệm và kiểm thử Node chạy đồng thời. Chưa đủ kết luận hiệu năng toàn bản đồ. Ảnh so sánh lưu ngoài kho mã.
- Build đạt với cảnh báo kích thước gói. 9/9 kiểm thử mặt đường và bước chân đạt. Toàn bộ 1.472/1.473 đạt. Ca taxi GPS chờ đường trống cạnh xe đạp điện cách điểm đón khoảng 10 m cũng lỗi khi nạp lại mã HEAD trước đợt 12. Cần xử lý riêng ở Phase 94. Tiếp theo là đợt 13, Phase 96 về kho GLB và Blender.

<a id="dot-11"></a>

## 23/12/2026 · Đợt 11 · Phase 94.1–94.7 · GPS vượt xe chạy chậm

- Đã triển khai cục bộ. GPS một người nhận diện xe chậm cùng chiều, chờ khoảng trống, báo trái trước khi vượt rồi báo phải và nhập về khi đủ khoảng cách. Trên đường chính hai làn ô tô cùng chiều, chỉ khởi động từ làn ngoài. Bám theo khi thiếu tầm nhìn, thiếu khoảng trống hoặc không đủ lợi thế tốc độ. Giữ làn an toàn khi không thể nhập lại. Không vượt lấn đường ngược chiều. Phạm vi cấm vượt phụ thuộc dữ liệu bản đồ. Chưa thử xe kéo sơ mi rơ moóc và không bật tính năng vượt cho xe này.
- Chrome tại localhost:5173 dùng Xforce, hồ sơ khách, đoạn đường rộng, giới hạn 50 km/h. Điều khiển bằng nút GPS, đặt trước vị trí và chuyển động xe thử. Ba lần vượt xe chạy 2,4 m/s đều ghi nhận trái → tắt → phải → tắt, trở về làn cũ, GPS còn bật. Khoảng hở dưới đây ước lượng từ hộp thân xe trong mô phỏng.

| Xe phía trước | Tốc độ đỉnh của xe mình | Khoảng hở nhỏ nhất |
|---|---|---|
| Xforce | 28,9 km/h | 1,43 m |
| Xe khách | 30,5 km/h | 1,08 m |
| Xe tải C1 | 29,0 km/h | 1,30 m |

- Năm ca Chrome khác gồm xe áp sát sau khi bật xi nhan, hàng xe chậm, xe chen vào làn về, tiếp quản khi báo trái và xe dừng chờ đèn đỏ. Không ghi nhận hư hại hay vé phạt trong tám ca. Đã sửa lỗi bật lại xi nhan phải và tăng thời gian quan sát để đo hết lượt nhập làn của xe khách.
- Build đạt với cảnh báo kích thước gói có từ trước. 1.472/1.472 kiểm thử Node đạt, gồm tám ca mới. Chưa kiểm thử thiết bị thật. Không đổi SQL. Tiếp theo là đợt 12, Phase 95.

## 23/12/2026 · Bổ sung kế hoạch giao diện và bản đồ

- [Đợt 11–20](Vietnam-Driving-Online-Master-Plan.md#dot-11-20) hiện có 16 phase với 97 mục nhỏ. Thêm 99.5–99.10 cho màn lái, 100.6–100.9 cho bản đồ có Quần đảo Hoàng Sa và Quần đảo Trường Sa, 101.5–101.6 cho dữ liệu đường dùng chung, 109.6–109.7 cho nghiệm thu. Các hạng mục này mới lập kế hoạch.

## 23/12/2026 · Kế hoạch đợt 11–20 · Phase 94–109

- Đã lập [16 phase với 83 mục nhỏ](Vietnam-Driving-Online-Master-Plan.md#dot-11-20). Đợt 11 dự kiến làm GPS vượt xe chậm, đợt 12 thử nhân vật và HDRI tại Hồ Sen. Sau đó chuẩn hóa mô hình, chuyển động, ánh sáng, bản đồ Việt Nam, danh thắng, cầu và các hành trình.
- Đã rà thứ tự và liên kết nội bộ, kiểm tra git diff --check. Chỉ cập nhật Markdown theo yêu cầu. Chưa sửa game, tải GLB hay HDRI, chạy Chrome hoặc tạo commit cho kế hoạch mới.

## 23/12/2026 · Phase bổ sung · GPS né trái và xi nhan chuyển làn

- Nhận biết khi bật tự lái ở làn ô tô ngoài trên tuyến rộng, né sang làn trái cùng chiều rồi nhập lại. Làn trong vẫn né phải. Không sử dụng làn ngược chiều hay làn xe máy. Chờ nếu làn bên bị chiếm. Xi nhan tự bật theo hướng né và hướng trở về, tắt sau khi nhập làn hoặc khi tiếp quản.
- Chrome tại localhost:5173 với Xforce và vật cản đặt trước. Đã kiểm tra nút xi nhan trái → tắt → phải → tắt và chiều ngược lại, cả hai bên bị chắn rồi mở làn trái, tiếp quản khi xi nhan trái đang bật. Không ghi nhận va chạm. Xe áp sát từ sau thử riêng bằng Node.
- Build đạt với cảnh báo gói lớn có từ trước, 1.464/1.464 kiểm thử đạt, git diff --check sạch. Không đổi SQL.

## 23/12/2026 · Phase bổ sung · Tự lái GPS né vật cản

- Xe giảm tốc, đánh lái sang làn ô tô bên phải cùng chiều khi đường đủ rộng, kiểm tra điểm mù, xe áp sát và lối nhập lại làn cũ. Giữ khoảng trống để đánh lái sau khi chờ. Không chủ động vượt ở giao lộ, qua chắn đường sắt, khi kéo sơ mi rơ moóc hoặc khi thiếu khoảng cách. Nếu không có lối an toàn, xe chờ hoặc người chơi tiếp quản.
- Chrome tại localhost:5173 với Xforce, đặt rào 2 m và 4 m trên đoạn đường rộng. Mỗi cỡ thử khi trống và khi đặt thêm vật thể mô phỏng xe bên cạnh rồi dỡ đi. Cả bốn lần vượt rào và về làn, giữ D, không kéo phanh tay, không hư hại. Xe áp sát từ phía sau được thử riêng bằng mô phỏng Node.
- Build đạt với cảnh báo gói lớn có từ trước, 1.461/1.461 kiểm thử đạt, git diff --check sạch. Không đổi SQL.

## 23/12/2026 · Phase bổ sung · Sửa tự lái GPS

- Dùng cùng pha đèn và vạch dừng với hệ thống xử phạt. Kiểm tra cả hai hướng đường chính, đường nhánh, người đi bộ và vật cản theo hướng tiến hoặc lùi. Giữ tự lái khi chờ quá 14 giây, sau va chạm và khi tạm đóng đường. Nhận tuyến tránh khi GPS cung cấp. Trường hợp bị chặn hoàn toàn và không có tuyến tránh vẫn cần chờ hoặc tiếp quản.
- Chrome tại localhost:5173, Xforce với vị trí thử đặt trước. Dừng cách vạch khoảng 1,2 m, giữ D, không kéo phanh tay, qua đèn xanh không bị phạt. Thử rào chắn thông thường và rào xuất hiện sát đầu xe gây va chạm. Cả hai lần đều giữ tự lái và tự đi tiếp sau khi dỡ rào.
- Build đạt với cảnh báo gói lớn có từ trước, 1.458/1.458 kiểm thử đạt, gồm 7 ca mới. Không đổi SQL.

## 23/12/2026 · Đợt 10 · Tổng kiểm thử Phase 1–93

- Đã hoàn tất [đối chiếu 10 đợt](docs/ra-soat-master-plan-2026-12-23.md#dot-10) theo phạm vi cục bộ. Đã sửa đường dẫn #sanh, liên kết tài liệu và mở lại mục Thiết bị để tải ngoại tuyến trong cài đặt bản phát hành.
- Build đạt, 1.451 kiểm thử Node đạt, test:db và test:browser đạt. Đã thử Chrome tải lại ngoại tuyến, giữ số dư, điều khiển cảm ứng, đoàn xe, công ty và công trường. PGlite đạt bài nhóm du lịch, phục hồi và thử tải kinh tế với 24 nhóm.
- Còn theo dõi gói career và khung chậm lúc tải đầu, thử máy thật, dịch vụ online, 0124–0125 trên Supabase và các mục vận hành trong báo cáo. Chưa triển khai lên máy chủ.

## 23/12/2026 · Đợt 9 · Phase 92.5–92.8 và rà soát 1–5

- Đã triển khai cục bộ lối tắt điện thoại, hóa đơn, chống bấm lặp, hỗ trợ lái tự do, rung tùy chọn, giới hạn điểm ảnh tự động và camera theo tỉ lệ màn hình. Sửa GPS chồng đồng hồ và nút taxi bị khuất khi xoay máy.
- Đến cạnh giường, chạm Nằm lên giường hoặc nhấn F. Có thể đứng dậy hoặc ngủ tới 6h tại nhà sở hữu. Đã thử đổi hướng màn hình trong khi nằm. Nhà tự xây không có giường chưa hỗ trợ thao tác này.
- Build đạt, 1.451/1.451 kiểm thử đạt. Chrome tại localhost:5173 đã thử hành trình cảm ứng từ xe đạp qua ca pha chế, taxi, mua sách đến về nhà nghỉ, thử cầu thang ở hai nhà riêng và khôi phục WebGL. Một số chặng đặt sẵn vị trí xuất phát.
- [Báo cáo đợt 9](docs/ra-soat-master-plan-2026-12-23.md#dot-9) ghi phần còn chờ thiết bị thật, dịch vụ online và xác minh vận hành. Đợt 10 tiếp theo là tổng kiểm thử 1–93.

## 23/12/2026 · Đợt 8 · Phase 82 và 93.1–93.7

- Thử tải PGlite riêng tới 24 nhóm, sao lưu và phục hồi, xác nhận phát lại giao dịch không nhân đôi tiền hoặc hàng.
- Chỉnh vật liệu, nước, mưa, bóng, phản chiếu, khử răng cưa và bloom. Sửa lỗi dọn HDR khi thiếu extension. Chrome localhost:5173 đã thử tiết kiệm, thường, cao, Ultra và giả lập thiếu HDR.
- Build đạt, 1.450 kiểm thử đạt, cả hai chế độ world82-pg đạt. [Số đo và giới hạn đợt 8](docs/ra-soat-master-plan-2026-12-23.md#dot-8). Dọn log và nguyên mẫu thử. Không thêm migration.
- Đợt 9 tiếp tục tối ưu cảm ứng, tải đầu và các khung chậm. Chưa đo điện thoại thật hoặc tải máy chủ sản xuất.

## 23/12/2026 · Đợt 7 · Phase 91.1–91.7 và rà 81

- Mở rộng Đồng Nam thành KCN 6,76 ha. Thêm trụ sở, sáu phân xưởng, kho, silo, hạ tầng kỹ thuật, đường xe tải và khu nhân viên. Chọn Điện thoại → Nhà máy → Điều hành hoặc bật Làm tại hiện trường trong Ca làm.
- Build và 1.447 kiểm thử đạt. Chrome localhost:5173 đạt ca ngày, mưa đêm, hoàn tiền sau ký và hai hành trình Xuyên Việt. KCN 58,6–60 FPS, P95 16,7–16,8 ms. [Điều kiện đo và giới hạn](docs/ra-soat-master-plan-2026-12-23.md#dot-7).
- Chưa đo điện thoại thật. Điều hành qua điện thoại, hướng đi theo biển, xe ca mô phỏng. Không có migration mới. Tiếp theo là đợt 8.

## 23/12/2026 · Bổ sung Phase 62 trước đợt 7 · Nhà thờ Lớn Nam Định

- Thêm giáo xứ thứ 11, GPS Nam Định, tháp đồng hồ bốn mặt, cửa vòm, kính màu, nội thất, ánh sáng đêm và trang trí Noel theo mùa. Xuống xe để vào cửa chính.
- Đặt tượng Đức Mẹ Fatima giữa bồn hoa sân trước theo [kỷ yếu giáo xứ](https://www.tonggiaophanhanoi.org/ky-yeu-giao-xu-nam-dinh-chuong-ii-ho-vi-xuyen-thanh-xu-nam-dinh/). Tách hai làn xe giáo dân vòng qua bồn hoa. Tỷ lệ ước lượng theo ảnh công khai vì Maps giới hạn album.
- Chrome localhost:5173 đã kiểm tra GPS, đi bộ vào cửa, nội thất, mặt tiền ngày và đêm Noel. Build thành công, 1.446/1.446 kiểm thử đạt. Đạt kiểm thử kiến trúc Chrome và 23 bài giao thông giáo xứ. Ảnh xem trước lưu ngoài repo.
- Migration 0125 đã thử hai lần trên PGlite, kiểm tra mua nến đúng và sai vị trí. Còn áp dụng trên Supabase thật cho cửa hàng lưu niệm online.

## 23/12/2026 · Đợt 6, Phase 90.1–90.6, 92.1–92.4, 45.4 và 47

- [Chi tiết và số đo Chrome](docs/ra-soat-master-plan-2026-12-23.md#dot-6). Nâng xe đạp, năm góc camera, nhớ theo mẫu xe, chỉnh HUD và điều khiển đa chạm. Bổ sung đá rơi khi mưa và chặng tự chọn đưa xe gặp nạn về gara.
- Sửa camera bị ép bởi xe ẩn lúc xuất phát và lỗi mô hình khi dựng xe đạp để đi taxi. Đã kiểm tra lại trên localhost:5173. Chrome qua giao hàng, taxi, xe máy, xe điện, ô tô, tàu, thao tác trường bay, sạt lở và bàn giao xe kéo, xe sàn. npm test đạt 1.418/1.418, build thành công, còn cảnh báo gói lớn. Không ghi ảnh hoặc phim thử mới vào dự án.
- Màn hình cảm ứng mô phỏng đạt khoảng 60 FPS, P95 từ 16,9 đến 17,4 ms. Chưa đo máy thật, chưa chạy toàn bộ góc trong Đoàn xe. Chặng cứu hộ về gara chỉ lưu trong phiên. Tiếp theo là đợt 7 gồm Phase 91 và rà lại Phase 81.

## 23/12/2026 · Đợt 5, Phase 89.1–89.6 và 36–37

- [Báo cáo đợt 5](docs/ra-soat-master-plan-2026-12-23.md#dot-5). Dọn 235 ảnh/video trong docs cùng đầu ra thử tạm, tổng giảm 391,1 MiB trên máy. Các bài thử dùng chung bộ xuất media tùy chọn. Sau mỗi lượt dọn mã tạm và đầu ra không cần giữ.
- Đồng bộ theo mốc phòng và vị trí trưởng đoàn, bảo vệ thành viên ở gần cầu và điểm chặn. NPC đi vòng một nhánh khi có tai nạn. GPS và biển cấm cộng tải hàng.
- npm test đạt 1.415 bài, sau khi bổ sung kiểm tra biên tải trọng và thành viên gần điểm chặn đã chạy lại 40 bài liên quan, đều đạt. Build thành công, còn cảnh báo kích thước gói. Chrome đạt infrastructure, storm, duplex77, weather-phone, beta-convoy. Hai phiên cục bộ cùng thời điểm khớp 5 tín hiệu, chưa kiểm thử hai máy thật có độ trễ mạng.
- Tiếp theo là đợt 6 theo bảng rà soát.

## 23/12/2026 · Lập kế hoạch Phase 89–93

Đã thêm [34 mục mới](Vietnam-Driving-Online-Master-Plan.md#phase-89) và [lịch đợt 5–10](docs/ra-soat-master-plan-2026-12-23.md#lich-dot-5-10). Đã đối chiếu mã camera, WebGL2, shader, hậu kỳ và kiểm kê dung lượng media. Chưa sửa game, xóa tệp hoặc chạy thử thiết bị. Đợt 5 bắt đầu bằng phân loại media và chuyển bằng chứng sang Markdown.

## 23/12/2026 · Đợt 4, Phase 77 và 79

- [Nhà tự xây](docs/phase-77/README.md) mở tầng hai theo ô thang, cửa sàn, di chuyển, camera và giới hạn tường. Chrome localhost:5173 dùng hồ sơ khách, đi từ sân lên tầng và trở ra ở Bến Suối và Vườn Trúc.
- [Nhà máy](docs/phase-79/README.md) thêm hoàn theo mã lô sau ký nhận hoặc chốt ca, giữ tiền công, đối soát tồn kho, lãi lỗ và biên nhận. Chrome mill79 xác minh lô 5 kg, hoàn 5.600 ₫ một lần qua tải lại. Lệnh cách ly từ bản cũ không tự trừ tiền.
- npm test đạt 1.412/1.412. Chạy lại 12 bài nhà và nhà máy, career-pg và build sau chỉnh sửa. Build cảnh báo gói lớn. [Migration 0124](supabase/migrations/202612230124_factory_refunds.sql) đã thử bằng PGlite, chưa triển khai hay kiểm tra trên Supabase thật.

## 23/12/2026 · Đợt 3, Phase 65–68

- [Báo cáo, ảnh và mẫu âm thanh](docs/kiem-thu-dot-3/README.md). Khôi phục taxi, xe ôm và vị trí xe đã dựng khi tải lại cùng tab. Sửa lỗi thiếu xe đạp gây lỗi đọc tốc độ. Nối mặt nước 13,5 m dưới cầu Hồ Sen, đồng bộ đáy, trụ, kè và va chạm, giữ nguyên tuyến phà.
- Chrome tại localhost:5173 đạt taxi-ride cả hai chế độ, trip-schedule, river-bus và river-piers. Đã kiểm tra thanh toán một lần, đánh giá, chữ và nghe lại chuông hai tuyến. npm test đạt 1.410/1.410, 17 bài liên quan đạt sau tinh chỉnh, build thành công với cảnh báo gói lớn.
- Dùng hồ sơ khách, chưa kiểm tra thanh toán taxi tài khoản thật. Khôi phục cùng tab phụ thuộc sessionStorage và pagehide. Không thay đổi SQL.

## 23/12/2026 · Đợt 2 kiểm tra máy chủ và tài khoản thật

- [Kết quả và giới hạn](docs/kiem-thu-may-chu-67-88.md) đối chiếu hành vi API của 27 bản 0095–0121. Chủ dự án đã áp dụng 0122 sửa kiểm tra mã hành lý và 0123 sửa điều kiện cập nhật đồng hồ chợ. Cả hai lỗi đã qua kiểm tra lại trên Supabase.
- career-pg và world82-pg đạt. server-live đạt cả ba chế độ. Đã thử đồng bộ mùa, chuyển lái sau mất tín hiệu, đăng nhập lại, giao dịch đồng thời, chống ghi trùng và đối soát. Đã xóa các tài khoản tạm, giữ hai tài khoản thử chợ theo yêu cầu.
- Chưa xác minh lịch sử migration qua SQL trực tiếp, tải nhiều kết nối PostgreSQL hoặc phục hồi cơ sở dữ liệu thật từ bản sao.

## 23/12/2026 · Đợt 1 hoàn tất kiểm thử Chrome Phase 67–72

- [Báo cáo và ảnh](docs/kiem-thu-67-72/README.md) ghi nhận 21/21 kịch bản đạt qua các lượt chạy trên Chrome 159 tại localhost:5173, gồm 18 bài cần kiểm tra bù và 3 bài bổ sung cho Bến Ngọc, sân bay và trường bay.
- Sửa điểm xuất phát vé về khi GPS Hải Minh chưa sẵn sàng và màu chữ bảng quyết toán. Bài hành khách máy bay chờ lưu đúng trạng thái trước khi tải lại. Thêm bộ chạy dùng chung máy chủ và kiểm tra ca bảo vệ Bến Ngọc qua hai lần đổi vùng.
- npm test đạt 1.409/1.409, npm run build thành công, còn cảnh báo kích thước gói. Dùng hồ sơ thử cục bộ và giả lập một số điều kiện, chưa kiểm tra tài khoản thật hoặc điện thoại thật. Không đổi cơ sở dữ liệu. Đoạn đất 13,5 m ở 68.1 vẫn cần xử lý riêng.

## 23/12/2026 · Phase 82.1–82.10 đã triển khai và kiểm tra cục bộ

- [Chợ liên vùng](docs/phase-82/README.md) trong điện thoại. Thử tại Đồng Nam với ba khu giao nhận, đồng hồ máy chủ, giờ mở cửa, lịch xe và tàu, ca NPC, bù nguồn cung giới hạn. Dùng điểm và gạo thử riêng, không đổi sang ví nghề.
- Đồng bộ đoàn xe theo khoảng cách, ưu tiên tín hiệu và người cùng xe. Nhóm 72.2 lưu vali, ghế, chặng, bàn giao quyền lái và thu hồi chỗ hết hạn. HTX có ba vai trò, chuyển chủ, kho, quỹ, bán theo lô, giữ 30 giây, chia công, hoàn phần chưa thực hiện, chặn, báo cáo, khóa lô và sổ đối chiếu.
- Chrome 159 tại localhost:5173 với ba phiên và RPC nối PGlite cục bộ. Đã thử đi xe khách, máy bay và tàu, mất người lái, khôi phục hành lý, đóng gói, giao hàng, ngắt phản hồi sau thanh toán và gửi lại. Sửa tín hiệu phanh khi đi cáp treo, giao diện chợ và tên nhóm sau tải lại.
- npm test đạt 1.409/1.409, npm run test:db và npm run build đạt, còn cảnh báo gói lớn. Bài riêng world82-pg.mjs thử hai lần khôi phục, tranh lô, chống ghi trùng, NPC và tranh chấp. Tải 1, 4 và 12 nhóm không lệch tiền hoặc gạo, P95 cục bộ 7,95 ms ở 12 nhóm.
- Chưa áp dụng [0121](supabase/migrations/202612230121_world.sql) lên Supabase thật. Chạy sau 0120. Chỉ thử chợ ở quy mô hiện tại, cần đo nhiều kết nối thật và đối soát trước khi mở rộng.

## 23/12/2026 · Chốt Phase 81.1–81.10 cục bộ

- [Xuyên Việt](docs/phase-81/README.md) trên điện thoại. Tuyến thu gọn từ Bắc Thành qua ba miền, sáu chuyến tham quan ngắn, phố biển và phòng 302 Hải Minh. Năm lựa chọn di chuyển, phòng 2–5 đêm, gửi vali, thuê xe một chiều, lưu giữa chặng và đổi lịch có báo phí.
- Ca hướng dẫn đoàn bốn người, tìm khách lạc, điểm danh, thuyết minh, trả công một lần. Hộ chiếu, món ăn, quà và bản đồ ảnh dùng lại album của từng hồ sơ.
- Chrome 159 tại localhost:5173 qua tour81.mjs. Đường sắt không có xe và Xforce tự lái đều nhận ba dấu rồi về phòng trọ. Đo 60 FPS, P95 16,7–16,8 ms, vào tuyến 382–409 ms, đổi vùng sau đó 46–63 ms. Tổng RSS 890–1.518 MiB, đỉnh cao hơn mốc 72.4. Sau khi đo đã chỉnh nhân vật và thuyền tại điểm dừng, thử lại cả sáu cảnh và phí trễ bằng tour81-stops.mjs. tour81-extra.mjs kiểm tra ảnh cũ và mở thêm bốn loại chuyến.
- npm test đạt 1.406/1.406. npm run test:db đạt trên PGlite, bao gồm chạy lặp migration và yêu cầu trùng. npm run build đạt, còn cảnh báo gói lớn. Chưa áp dụng [0120](supabase/migrations/202612230120_tour.sql) lên Supabase thật. Cần chạy sau 0119 cho hồ sơ online.

## 23/12/2026 · Chốt Phase 80.1–80.10 cục bộ

- [Ngân hàng An Bình](docs/phase-80/README.md) trên điện thoại, quầy và ATM gần Nhà mái ngói. Ba tài khoản trong một hồ sơ. Giữ ví, cọc và quỹ cũ. Tiết kiệm định kỳ khi mở ngân hàng, vay VF 3, nhà hoặc máy cày, trả trước và giãn kỳ. Hồ sơ khách tính thời gian mở game, online dùng giờ máy chủ.
- Bảo hiểm xe, nhà, sức khỏe, vận chuyển gắn với hóa đơn. Ba ca nghiệp vụ chỉ xử lý hồ sơ NPC. Sổ dòng tiền, nhắc hạn và đối chiếu yêu cầu khi kết nối lại.
- Chrome localhost:5173 qua bank80.mjs và bank-reconnect80.mjs. Thử cả hai điểm giao dịch, đổi giờ, tải lại, vay xe, sửa xe, bổ sung chứng từ, nhận 3.500 ₫ bồi thường. Ví cuối 3.370.666 ₫ đúng dự tính. Tắt mạng sau khi RPC mô phỏng ghi tiền, xác nhận chỉ ghi một lần.
- npm test đạt 1.404/1.404. npm run test:db đạt trên PGlite. npm run build đạt, còn cảnh báo gói lớn. Tài khoản cần [0119](supabase/migrations/202612230119_bank.sql) sau 0118. Chưa áp dụng trên Supabase thật.

## 23/12/2026 · Chốt Phase 79.1–79.10 cục bộ

- [Nhà máy gạo Đồng Nam](docs/phase-79/README.md) có đường nhánh, trạm cân, kho, dây chuyền, xe nâng, bãi chờ, cửa xuất và quầy tại chợ. Chủ xưởng hoặc người làm thuê nhận ca, kiểm nhập từng phần từ Phase 78 hay HTX, vận hành, bàn giao, sửa máy, kiểm phẩm và truy nguồn từng pallet.
- Xe nâng theo vị trí, xe tải và tàu đường sắt điều phối qua điện thoại. Tàu biển dùng hàng đợi và xác nhận Phase 69.5. Thu hồi sau ký nhận chuyển tồn kệ sang cách ly trước chốt ca, chưa xử lý hoàn tiền khách.
- Chrome localhost:5173 qua tests/integration/mill79.mjs với hồ sơ thử, camera và tua giờ. Tải lại giữa ca, quá nhiệt, cách ly, thiếu pallet, đổi sang tàu hàng và trễ giờ. Từ 6 kg lúa thu 5 kg gạo, 1 kg cám. Quầy hiện 10 túi. Lãi xưởng 1.200 ₫, ví tăng 2.400 ₫ gồm 1.200 ₫ giá trị lúa nhà.
- npm test đạt 1.397/1.397. Sau bổ sung quầy, 13 bài nhà máy và nông nghiệp đạt. npm run test:db qua PGlite gồm ca cảng, tiền công, chống ký trùng. npm run build đạt, còn cảnh báo gói lớn. Tài khoản cần [0118](supabase/migrations/202612230118_factory.sql) sau 0117. Chưa chạy trên Supabase thật.

## 23/12/2026 · Chốt Phase 78.1–78.10 cục bộ

- [Đồng Nam](docs/phase-78/README.md) trên điện thoại và bản đồ vdo3. Thêm nhánh dẫn tới sân đình, chợ sớm, kho, cầu kênh, ruộng, đồng cỏ, chuồng và ao. Kiểm tra khoảng quay đầu và cầu đi bộ. Giữ nguyên cự ly hợp đồng lúa, cam.
- Nhận hoặc thuê đất, chia thửa, chọn giống theo mùa, tưới tiêu và phòng sâu. Máy cày, máy gặt và xe kéo được điều phối theo luống qua điện thoại. Kho theo mã lô và hạn dùng, chuyển hàng sang Phase 66, chia tiền hợp tác xã, ghép đoàn theo ca và sức chứa. Các dịch vụ khách và giao hàng mô phỏng theo lệnh. Đò thực tế dùng bến Hồ Sen.
- Google Chrome localhost:5173 qua tests/integration/village78.mjs bằng hồ sơ riêng, tua giờ và camera toàn cảnh. Mưa kéo dài, tải lại giữa vụ, thu 12 kg, phà tạm ngừng, đi đường bộ, lãi 800 ₫. Hủy trứng hết hạn, ghép hai khách nhà dân, tồn kho cuối 0 và ví 20.600 ₫ từ 20.000 ₫.
- npm test đạt 1.392/1.392, npm run test:db qua PGlite, npm run build đạt với cảnh báo gói lớn. Tài khoản cần [0117](supabase/migrations/202612230117_village.sql) sau 0116. Chưa áp dụng lên Supabase thật.

## 23/12/2026 · Chốt Phase 77.1–77.10 cục bộ

- [Điện thoại → Nhà đất](docs/phase-77/README.md) có bản đồ bốn lô, hẹn xem, môi giới và cọc NPC theo hồ sơ. Bến Suối và Vườn Trúc hỗ trợ bản vẽ 5×5, mái, vật cản 3D, đội thi công theo kinh nghiệm Phase 46, kho và bốn đợt nghiệm thu. Thang chọn mẫu hai tầng, chưa mở đi bộ tầng trên.
- Mở thuê cả căn hoặc hai phòng, ca quản lý, sửa chữa, công tơ, trả đồ, hoàn cọc và báo cáo lãi. Bán nhà đang cho thuê giữ hợp đồng, chìa khóa và cọc trong hồ sơ bàn giao. Khoản vay Phase 80 mới có dự trù.
- Chrome localhost:5173 qua tests/integration/property77.mjs với hồ sơ khách riêng và tua giờ. Kiểm tra mua, tải lại giữa công trình, cửa và tường, hai phòng, gia hạn, bán, chuyển nhà, thuê lại Nhà sân vườn, khóa hết hạn và hoàn tiền. Số dư cuối 136.276.000 ₫ đúng dự tính.
- npm test đạt 1.386/1.386, npm run test:db qua PGlite, npm run build đạt và còn cảnh báo gói lớn. Tài khoản cần [0116](supabase/migrations/202612230116_property.sql) sau 0115. Chưa chạy Supabase thật.

## 23/12/2026 · Chốt Phase 76.1–76.10 cục bộ

- [Gia đình và cư dân An Bình](docs/phase-76/README.md) trong điện thoại, danh bạ và tương tác F. Tám cư dân, bốn hộ ban đầu, lịch riêng 90 lần, chuyển vùng theo lịch, ghi nhớ, việc hàng xóm, lời mời, bốn quyền, việc nhà, quỹ và album chân dung 3D. Phạm vi NPC theo hồ sơ.
- Chrome localhost:5173 qua household76 và residents76. Thử quỹ và giao dịch, hẹn lại, ảnh, thu hồi quyền sau rời hộ. Quét 1.344 mẫu trong một tuần, đổi nhà và ca, không phát hiện trùng mã hay sai lịch. Cảnh 13 nhân vật lân cận đo một lượt 60,03 FPS, P95 22 ms.
- Bộ chung 1.379 bài đạt. Sau khi chỉnh vị trí và bổ sung kiểm tra quyền, 22 bài liên quan đạt. Build đạt, còn cảnh báo gói lớn. npm run test:db qua PGlite.
- Cần [0115](supabase/migrations/202612230115_household.sql) sau 0114 nếu dùng tài khoản. Chưa chạy Supabase thật.

## 23/12/2026 · Chốt Phase 75.1–75.10 cục bộ

- [Học tập](docs/phase-75/README.md) trên điện thoại và tại cơ sở. Ngày học Ban Mai, xe BM01, hai học phần đại học tại Thư viện Ánh Dương, ba khóa nghề, hai vai dạy. Mở năm cảnh 3D theo khu. Thực tập A/B mô phỏng theo mô hình 66.9, nhận phụ cấp, thi lại và cấp chứng chỉ gắn điểm nghề Phase 66.
- Chrome localhost:5173 qua academy-access75, academy-legacy75 và academy75. Kiểm tra phím F tại ba điểm, ngày học, hồ sơ hạng B cũ mô phỏng, bảo lưu bếp, giữ ca thợ sửa xe. Du lịch hai tín chỉ có một lần vắng, tải lại giữa bài, đổi cơ sở và thi lần hai trước khi nhận ca hướng dẫn viên.
- Bộ chung 1.375 bài đạt. Sau chỉnh giao diện và điểm đón chạy lại 24 bài liên quan đều đạt. Build thành công, còn cảnh báo gói lớn. npm run test:db qua PGlite gồm chạy lại migration, trả phụ cấp đúng một lần, chứng chỉ và ca sáng.
- Cần chạy [0114](supabase/migrations/202612230114_academy.sql) sau 0113 trên Supabase. Chưa kiểm tra tài khoản thật. Chưa bắt đầu Phase 76.

## 23/12/2026 · Chốt Phase 74.1–74.10 cục bộ

- [Bệnh viện Hòa An](docs/phase-74/README.md) có hai lối A/B, sáu phòng xem 3D, mức mệt, nghỉ, đặt và đổi lịch, xếp hàng, cấp cứu, lưu bệnh, quầy thuốc, hóa đơn HA- và tái khám. Hợp đồng cứu thương Phase 47 giữ mã khi bàn giao. Xe gọi cá nhân chạy trên sơ đồ mô phỏng. Giường, kho và hàng chờ theo hồ sơ.
- Chrome localhost:5173 qua hospital74 và hospital-access74, gồm hai cửa bằng F, khám hẹn, hết và trả giường, tạm dừng khi ngắt mạng ở chế độ khách, kết nối lại và tải lại, chuyển cùng mã qua bốn nghề, trở về hành trình. Ví 20.000 → 15.400 → 25.400 ₫.
- Bộ chung 1.366 bài đạt. Sau khi thêm kiểm tra lối A/B, chạy lại 18 bài bệnh viện và thao tác đô thị đều đạt. Build đạt, còn cảnh báo kích thước gói. npm run test:db qua PGlite, gồm thử lại thanh toán và lương.
- Cần chạy [0113](supabase/migrations/202612230113_hospital.sql) sau 0112 trên Supabase. Chưa kiểm tra tài khoản thật. Chưa bắt đầu Phase 75.

## 23/12/2026 · Chốt Phase 73.7–73.10 cục bộ

- Ca trưởng tàu, điều độ theo hồ sơ, M1 ba ga bằng sơ đồ động, thẻ lượt và cửa chuyển tuyến. Ghép lịch Phase 72, tính lại khi lỡ nối chuyến, giữ 1–4 ghế chung vé, lưu toa và góc nhìn. [Cách thử và ảnh](docs/phase-73/README.md).
- Chrome localhost:5173 với hồ sơ khách, tua giờ và trợ lái tăng tốc. Qua rail73, rail734, rail736 và rail7310. Khứ hồi từ nhà qua M1 tới Hải Minh, tải lại trong hầm, đổi và hoàn vé, hai ca trực, lái tàu 97/100, bốn hàng xe chờ barie. Sảnh 48 khách đo một lượt 418 ms.
- Build đạt, còn cảnh báo kích thước gói. Bộ cũ 1.356 bài đạt, sau khi thêm bài và chỉnh lịch chạy lại 22 bài đường sắt và hành trình đều đạt. npm run test:db đạt trên PGlite, gồm chạy migration hai lần và tranh ghế.
- Chưa chạy Supabase thật. Kiểm tra 0110 và 0111 rồi chạy [0112](supabase/migrations/202612230112_rail_network.sql) nếu thiếu. Chưa bắt đầu Phase 74.

## 23/12/2026 · Phase 73.5–73.6 · Hành khách và nghề lái tàu

- Soát vé từ điện thoại, cất hành lý, đổi toa, tìm chỗ, ngắm cảnh, thông báo chữ trước ga 12 giây, báo xuống Đồng An, hướng dẫn khi quá ga. Giữ xe đạp khi khôi phục hồ sơ thiếu vị trí gửi xe. Chọn trung chuyển miễn phí từ Đồng An về Bắc Thành hoặc mua vé đi tiếp.
- Ca lái riêng Bắc Thành → Đồng An → Hải Minh, kiểm tra đầu máy, nhận tín hiệu, kéo, phanh, trợ lái, chấm dừng đúng mốc, khóa cửa sai phía, chấm độ êm và giờ đến, trả lương. [Hướng dẫn và ảnh](docs/phase-73/README.md).
- Chrome localhost:5173 thử khách với giờ tua, tải lại, xuống giữa tuyến và quá ga cả hai chiều. Ca trợ lái tăng tốc đạt 97/100, trả 7.880 ₫. Lượt thủ công kiểm tra kéo, phanh và khóa cửa. npm test đạt 1.356/1.356, npm run test:db đạt cục bộ, build đạt với cảnh báo kích thước gói, git diff --check sạch.
- Cần migration 0110 rồi 0111 trên Supabase nếu chưa chạy, chưa thử tài khoản thật. Tiếp theo 73.7 trưởng tàu và điều độ ga.

## 23/12/2026 · Phase 73.3–73.4 · Nhà ga và bán vé

- Mở sảnh, quầy, bảng giờ và hướng dẫn từ trạm buýt tới cửa toa bằng sơ đồ và 3D ở ba ga. Thêm lối F, bãi xe lưu vị trí trong phiên và điểm gọi taxi tại Bắc Thành. [Ảnh và hướng dẫn](docs/phase-73/README.md).
- Chọn ga, giờ, ghế hoặc giường. Giữ tối đa 60 giây, trừ ví khi trả tiền, đổi cùng chặng theo chênh lệch, hoàn 100% trước hạn 15 giây. Lịch bán theo giờ thực, sơ đồ thử và đường ngang theo DAT.
- Chrome localhost:5173 thử F, taxi, mua giường 7, đi tới cửa 2B, tải lại, đổi vé, hoàn tiền, giữ và hủy chỗ từ Hải Minh. npm test đạt 1.351/1.351, PGlite đạt. Sau chỉnh biển ga đã chạy lại 12 bài đường sắt và taxi, build đạt với cảnh báo kích thước gói, git diff --check sạch.
- Còn áp dụng migration 202612230110_rail_tickets.sql và xác minh tài khoản thật. Tiếp theo 73.5 soát vé, lên tàu, ngắm cảnh và xuống ga.

## 23/12/2026 · Phase 73.1–73.2 · Tuyến đường sắt thử nghiệm

- Đối chiếu ray Phase 31 trên bản đồ vdo3, dùng đường ngang rail-0 ở Bắc Thành và đặt ga Hải Minh phía sau bến xe. Thêm ga giữa Đồng An, cầu, hầm, hai ghi, đường tránh, sáu đoạn tín hiệu và camera theo tàu. Mở Điện thoại → Đường sắt hoặc đến bến xe Hải Minh.
- Chrome localhost:5173 kiểm tra sơ đồ, camera, GPS, bến xe Hải Minh qua cảnh thử và bốn tổ hợp xe chờ rồi qua barie. Kiểm tra 9.600 mốc thời gian, hai đoàn không chiếm cùng đoạn. npm test đạt 1.348/1.348, npm run build đạt với cảnh báo kích thước gói, git diff --check sạch. [Sơ đồ và ảnh](docs/phase-73/README.md).
- Tuyến dùng hành lang 3D riêng, lịch cố định. Làm tiếp 73.3 sảnh ga và kết nối giao thông, 73.4 bán vé.

## 23/12/2026 · Phase 88.8–88.10 · Kiểm tra bổ sung

- Nạp song song màn hành trình và chia đợt dựng cảnh. Trung vị Bắc Thành qua ba lượt giảm từ 2.685 xuống 2.606 ms. Lần đầu tăng 4 ms.
- Chặn hạt dưới mái trạm xăng và sát cửa hầm Hải Vân. Sửa ngưỡng cao độ cho hai cảnh bay, thêm tuyết khi chọn tay. Chrome localhost:5173 đạt 22 mẫu gồm cả cabin Xforce, hầm, cửa hầm và khi hạ xuống. [Ảnh và số đo](docs/phase-88/README.md).
- Hai phiên Chrome mô phỏng chung giờ phòng đạt. npm test đạt 1.347/1.347, build đạt với cảnh báo kích thước gói, git diff --check sạch. Còn xác nhận migration 0109 và hai tài khoản thật trên Supabase.

## 23/12/2026 · Phase 88.1–88.10 · Đã triển khai và kiểm tra cục bộ

- Lịch theo mùa và vùng, dự báo 7 ngày trên điện thoại, tua riêng thời tiết, lưu theo hồ sơ, chế độ chọn tay và đồng hồ phòng chung. Nối mây, gió, ánh sáng, âm thanh, mặt nước, đường ướt, áo mưa, tán cây, tuyết phủ và vệt bánh. Tuyết mặc định ở vùng lạnh, có tùy chọn toàn bản đồ khi chơi riêng.
- Chrome tại localhost:5173 đã thử điện thoại và tải lại giữa mưa và tuyết tan. Hai lượt tua đủ 366 mốc xuân → xuân. Bốn góc 83.1 đạt khoảng 60 FPS, P95 17,4–18,9 ms. Bắc Thành tải chậm hơn 788 ms trong lần đo này. [Video, số liệu và giới hạn kiểm tra](docs/phase-88/README.md).
- npm test đạt 1.347/1.347, npm run test:db đạt trên PGlite kể cả quyền đổi thời tiết, npm run build đạt với cảnh báo kích thước gói. Đã kiểm tra git diff --check.
- Còn áp dụng 202612230109_convoy_seasons.sql trên Supabase và thử hai tài khoản thật. Che hạt trong nhà, xe, hầm và khi bay đã kiểm tra logic, chưa rà trực quan toàn bộ cảnh.

## 23/12/2026 · Phase 84.7–87.10 · Đã chốt trên phạm vi kiểm thử Chrome

- **84.10** chỉnh độ hạ hông theo chiều cao, giới hạn phần đầu và tóc theo trần taxi, ẩn mũ Giáng sinh cao khi ngồi, tách trạng thái xe ôm. Trong 276 mẫu, đỉnh hộp bao giảm từ 1,652 xuống 1,591 m dưới trần 1,620 m. Đáy hông ở 0,580 m. Cả 32 tổ hợp dáng, tóc và phụ kiện đều đạt. Cảnh taxi đạt 59,9 FPS, P95 16,8 ms.
- **85** kiểm tra hình học điều khiển 34 mẫu, dựng 42 mẫu gồm xe hai bánh, đo ba gương trong mưa. Đã quay và xem lại video trước và sau, sửa đường chạy thử tại P1-01. Phanh, va chạm và ba đề đường trường trùng bản đối chiếu, điểm thi 100/100.
- **86** tăng mật độ lưới sông gần mắt. Đo bảy mặt nước trên GPU, mỗi khu 4.356 mẫu. Sai lệch lớn nhất ở bến phà giảm từ 40,86 còn 7,29 mm. Vòng bơi 24 giây có 1.450 mẫu, 6 lần ngoi, không phát hiện mắt camera vượt biên khi dưới nước.
- **87** thêm tán theo mùa tại vườn thú, gió cho cây và dừa tại khu nghỉ dưỡng, công viên nước, khu bảo tồn và khu thương mại. Bổ sung vùng loại trừ lá rơi cho nhà, gara, đèo và giáo xứ. Đã kiểm tra mái chính và hai dãy nhà ở cả 10 giáo xứ. Tổng RSS Chrome dao động 1.828–2.100 MiB qua sáu vòng đổi vùng.
- **Xác minh** build thành công, npm test đạt 1.344/1.344. Chrome 159 tại localhost:5173 và các cảnh thử riêng đã qua taxi, xe ôm, đỗ xe, tàu, bơi, gương, ghế, kiểm tra mô hình và mặt nước. [Video, ảnh và phương pháp đo](docs/phase-87/README.md). Phạm vi chưa bao gồm kiểm tra từng tam giác mái trang trí, mọi góc nhìn trên mỗi xe hay RAM trong phiên nhiều giờ. Chưa triển khai Phase 88 trong lượt này.

## 22/12/2026 · 22:15 · Tạm dừng theo yêu cầu · 84.7–87.10 chưa chốt

- **Tiếp tục từ 84.10.** Bài Chrome mới trong tests/integration/taxi-study.mjs không đạt với nhân vật cao. Trong 276 mẫu, đỉnh hộp bao nhân vật cao nhất 1,652 m, vượt ngưỡng thử 1,63 m và mặt dưới trần 1,62 m. Đáy hông 0,596 m, chiều dài đoạn chân 0,390–0,495 m. Xem test-results/seat87.log. Chưa áp dụng sửa tư thế. Cần kiểm tra cả tóc, đầu, đệm ghế và tách xe ôm khỏi taxi khi chỉnh. Video journey.webm và metrics.json là lần đạt trước khi thêm phép đo này.
- **85** đã thêm vùng cắt cửa và cốp Xforce, chuyển động hành lý, phản chiếu cảnh theo sáu hướng. Đã ghi video trước và sau trong docs/phase-85, chưa duyệt lại cặp video cuối. Cảnh quay dùng đường đặt sẵn và xung giảm xóc. Đối chiếu riêng với bản nguồn từ Git staging trong test-results/v85-base cho cùng quãng phanh 80 km/h khô, mưa, tuyết lần lượt 26,59 / 34,98 / 61,81 m, cùng phản ứng va chạm C1 và 100 điểm cả ba đề đường trường. Xem [physics.json](docs/phase-85/physics.json). Chưa rà từng ghế, từng mẫu xe và độ chói gương.
- **86** đã nối phao luồng, tàu hàng và độ nhô sau bước di chuyển với sóng. Kiểm thử hai tàu khi tiếp cận, neo và đợi 90 giây đạt. Chưa đo sai lệch hiển thị trên từng mặt nước.
- **87** đã mở rộng mùa sang phố, rừng DAT, vùng cao, công viên, sân thi, khu thương mại, khu bảo tồn, công viên nước và giáo xứ. Giữ cây thường xanh. Có kiểm tra khoảng trống cho lá rơi gần công trình. Chưa xác nhận mọi cây trang trí và mọi mái nhà. [Sáu vòng đổi vùng Chrome](docs/phase-87/route.json) có tổng RSS 1.867–2.133 MiB, chưa đủ kết luận dài hạn.
- Build và npm test đạt 1.342/1.342. Chrome localhost:5173 mở game được, đã thử xe tải trong mưa và xe ngược chiều. Các bài riêng parking, taxi-ride và harbor-helm đạt. Bài đo ghế bổ sung nêu trên chạy riêng sau đó. Chưa cập nhật master plan và báo cáo docs/phase-87/README.md cho lượt này. Chưa commit. Khi tiếp tục, chạy source "$HOME/.bash_profile" trước npm trong cùng shell.

## 22/12/2026 · Phase 84.7–87.10 · Nhân vật, xe, nước và gió

- 84.7–85.10 đã thêm tư thế theo xe, cử chỉ, né người đứng yên, giảm chi tiết NPC xa, nâng cấp taxi Xforce, đèn, nội thất và chuyển động bánh xe.
- 86.1–87.10 đã nối sóng và tàu mẫu, gợn nước, ngưỡng camera, gió và cây theo mùa ở Hồ Sen. [Video, bản đồ mặt nước và giới hạn kiểm tra](docs/phase-87/README.md).
- Build thành công, npm test đạt 1.337/1.337. Chrome localhost:5173 mở game sau sửa NPC, kiểm tra taxi, xe máy, tàu, 16 tổ hợp cảnh và thời tiết. Cảnh taxi đạt 60 FPS, P95 16,7 ms. Vòng bơi 24 giây có 6 lượt ngoi, không phát hiện mắt camera vượt biên dưới nước. Năm vòng đổi cảnh giữ 8 geometry ở góc tán cây.
- Chưa chốt toàn bộ. Còn cửa và cốp, phản chiếu, kiểm tra từng ghế, đối chiếu lái và thi với bản cũ, rà mực nước khi cập bến, đường rơi của lá ngoài khu mẫu và đo RAM dài hạn.

## 22/12/2026 · Phase 84.5, 84.6 và 83.7 · Cử động chờ và bước chân

- **84.5** Thêm nhịp thở, đổi trọng tâm, xem đồng hồ, chỉnh quai ba lô và nhìn đường khi chờ xe. Lệch nhịp theo từng người và tránh chồng lên hoạt động khác.
- **84.6** Nối đi, chạy, rẽ và dừng theo vận tốc. Giữ chân trụ trong tầm với, lấy độ cao ở mũi và gót trên dốc, vỉa hè và bậc thềm.
- **83.7** Bổ sung lấy độ cao trực tiếp trên lưới bờ cát Hồ Sen. Kiểm tra tâm 5.120 tam giác, kè cầu và quy tắc độ cao nền. Không đổi tuyến xe hay phạm vi mặt nước.
- Build thành công và 185 bài kiểm tra đạt. Chrome mở localhost:5173 và ghi hình tuyến thử ven hồ. Trong [202 mẫu khi rẽ](docs/phase-84/stride.json), điểm đặt chân trụ không dịch ngang, chênh cao lớn nhất 1,67 cm. Bài thử dùng đường cong đặt trước, chưa kiểm tra mọi địa hình bằng tay. Dốc, bậc và đổi hướng ở 30, 60, 120 FPS có bài kiểm tra tự động.
- Tiếp theo 84.7 về tương tác với xe. Không thêm migration trong lượt này.

## 22/12/2026 · Phase 84.3–84.4 · Diện mạo và ánh mắt

- **84.3 đã triển khai.** Thêm bốn vóc dáng và bốn mẫu phối trong tủ đồ. Giữ diện mạo khi tải Hải Minh, cảng, chuyến đi Vịnh Ngọc và boong tàu. Sửa áo người đi xe đạp lúc vào game và góc máy bị biển bến che.
- **84.4 đã triển khai.** Chớp mắt lệch nhịp, liếc mắt, biểu cảm nhẹ. Khi tương tác, NPC quay đầu theo người chơi trong giới hạn khoảng 47° mỗi bên. Thân và chân giữ hướng cũ.
- [Ảnh và video Chrome](docs/phase-84/README.md) từ localhost:5173. Lưu mẫu áo cam, kiểm tra ở cảng rồi tải lại trang chủ. Build đạt. Toàn bộ 1.325 bài kiểm tra đạt trước lần chỉnh xe và camera. Sau chỉnh sửa, chạy lại 80 bài liên quan và kiểm tra Chrome đều đạt. Kiểm tra SQL bằng PGlite đạt.
- Còn áp dụng [migration 108](supabase/migrations/202612220108_avatar_build.sql) trên Supabase để đồng bộ vóc dáng. Chưa thay toàn bộ nhân vật bằng bộ xương thử. Tiếp theo 84.5 về cử động khi đứng chờ.

## 22/12/2026 · Phase 83.10 và 84.1–84.2

- **83.10 đã chốt cảnh mẫu** trên Chrome 159, Apple M4. [Ảnh, video và số đo](docs/phase-83/review/README.md) gồm 16 mẫu tĩnh và hai lượt di chuyển 56 m. P95 bốn cấu hình ở phố lúc 12h từ 17,6 đến 19,7 ms. Mốc tĩnh 83.1, mốc video 83.6.
- **84.1–84.2 đã thử trên Chrome** tại localhost:5173. Trang chủ vào Hành trình của tôi. [Sáu video và nhận xét](docs/phase-84/README.md) gồm ba nhân vật hiện tại và ba động tác mẫu 25 xương. Đã chỉnh hông để cổ chân đứng yên khi ngồi. Mẫu chỉ có trong phòng thử.
- Build đạt, 125 bài kiểm tra đạt. Chrome mở trang chủ và quay lại đủ sáu mẫu sau chỉnh sửa, không ghi nhận lỗi JavaScript hay shader. Tiếp theo 84.3 về biến thể ngoại hình. Việc xuất lại GLB bằng Blender ở 83.3 vẫn riêng biệt.

## 22/12/2026 · Phase 83.7–83.10 · Địa hình, bóng và độ chi tiết

- **83.7–83.9 đã triển khai tại cảnh mẫu.** Nối bờ đá, cát và cỏ Hồ Sen, bổ sung kè cầu và chân nhà, thu taluy cửa hầm Hải Vân. Thêm bóng tiếp xúc, chỉnh ánh sáng tối và phản chiếu đường ướt. Chia mặt tiền thành ba mức chi tiết, ưu tiên hướng đi, người, xe tới gần và biển báo.
- **83.10 đang kiểm chứng.** [So sánh chuyển động, ảnh và số đo CPU](docs/phase-83/review/README.md). 83.1 chỉ có ảnh tĩnh nên dùng hình học 83.6 làm mốc chuyển động. Mức thường giảm từ 47.004 xuống 45.812 tam giác. Bộ đệm tăng 7%, trung vị thời gian dựng hình học tăng từ 9 lên 10,62 ms.
- 123 bài kiểm tra đạt, build thành công, đo CPU 30 lượt mỗi mức và xác nhận ảnh động có 120 khung. Duyệt chạy Chrome hết thời gian. Còn kiểm tra hai cửa hầm, bóng và chuyển mức khi chạy xe, so ảnh với 83.1, quay video WebGL và đo FPS, P95 ở bốn cấu hình trước khi chốt ngân sách.

## 22/12/2026 · Phase 83.3–83.6 · Mặt đường, hè và nhà phố

- 83.3 đã bổ sung kiểm tra điểm xoay, hệ trục, kích thước, lưng ghế và dung lượng trước và sau xuất lại trong công cụ Blender. Đã kiểm tra GLB gốc và phép đổi trục bằng Three.js. Máy không có Blender. Các yêu cầu tải ứng dụng vẫn hết hạn duyệt tự động dù người dùng đã cho phép, chưa chạy được bước xuất GLB từ Blender.
- 83.4 đã đo 210 khung khi ra hầm Hải Vân trên Chrome ngoại tuyến. Sửa mốc đo trong hầm từ x = 835 về x = 818 vì dải chuyển sáng bắt đầu trước cửa 22 m. Kiểm tra lại dữ liệu đạt, phơi sáng giảm về 0,960. Đã kiểm tra tắt âm thanh khi rời phố.
- 83.5–83.6 đã thêm mạch vá, độ nhám khi ướt, sơn mòn, ba dải gạch, bó vỉa, rãnh và sáu nắp cống. Cập nhật 16 mặt tiền khu Hồ Sen với cửa lùi, quầy, kính, ban công và mái hiên. Đã chừa lối cửa trượt. [Ảnh và số đo Chrome](docs/phase-83/README.md#chrome-ngoại-tuyến--kiểm-tra-sau-thay-đổi) dùng cùng góc cũ lúc 12h và có mẫu đường ướt.
- 87 bài kiểm tra đạt, npm run build thành công, còn cảnh báo dung lượng gói. Đã đo riêng thời gian dựng hình học và lưu dữ liệu CPU. Đã xác nhận ảnh trong và ngoài hầm sau khi dời camera thử khỏi nhân vật. Còn xuất lại GLB trên Blender. Ghi nhận mảng xanh ở chân tường hầm cho 83.7.

## 22/12/2026 · Phase 83.1–83.4 · Ưu tiên đồ họa trước 73–82

- 83.1–83.2 đã lưu [báo cáo, ảnh gốc và số đo](docs/phase-83/README.md) cho 3 cảnh × 4 giờ cùng góc mẫu ở phía tây vòng xuyến Hồ Sen. Chrome trên Apple M4, 16 GiB, 1280 × 720. Các góc cố định đạt 57,58–60,02 FPS, P95 17,5–19 ms. Đo riêng chi phí tạo hình học bằng Node.
- 83.3 đã đưa ghế GLB tự dựng bằng Three.js vào game, có vùng va chạm và mẫu thay thế. Đã kiểm tra kích thước, trục, vật liệu, điểm xoay và dung lượng. Chưa kiểm chứng xuất lại qua Blender vì duyệt tự động tải ứng dụng hết thời gian dù người dùng đã đồng ý.
- 83.4 đã chuẩn hóa sRGB, ánh xạ tông màu, giảm ánh sáng môi trường lúc nắng, điều chỉnh phơi sáng khi vào và ra hầm. Bài kiểm tra mô phỏng hai chiều hầm Hải Vân đã qua. Bộ ảnh đo được chụp sau thay đổi ánh sáng.
- Chrome phát hiện lỗi biến phrase khi dọn âm thanh lúc đóng cảnh. Đã bỏ hai dòng còn sót và kiểm tra gọi tắt âm thanh liên tiếp. 71 bài kiểm tra qua, npm run build thành công, còn cảnh báo kích thước gói. Chờ xác nhận lại thao tác rời cảnh và chuyển sáng trong hầm trên Chrome.

## 22/12/2026 · Phase 83–88 · Nghiên cứu đồ họa và lập kế hoạch

- Đối chiếu mã cảnh, nhân vật, xe, mặt nước, gió và thời tiết với tài liệu Three.js và GPU Gems. Bổ sung 60 mốc cùng kịch bản nghiệm thu trong master plan.
- Kiểm tra thứ tự 83.1–88.10 và đường dẫn mã nguồn. Chỉ cập nhật tài liệu, chưa thay đổi hình ảnh hoặc đo hiệu năng trong game.
- Khi bắt đầu nhóm đồ họa, 83.1 sẽ ghi hình và đo cảnh gốc để so sánh.

## 22/12/2026 · Âm thanh đường phố và báo trạm Phase 65–68

- Gỡ giọng tổng hợp trình duyệt khỏi hội thoại, tiếng rao và báo trạm. Bỏ tùy chọn hội thoại. Xe khách và buýt sông giữ thông báo chữ kèm chuông có thể tắt.
- Qua 36 bài kiểm tra liên quan và npm run build. Kiểm tra mô phỏng Web Audio qua các trường hợp đổi trạm, lặp thông báo, tắt chuông và thiếu API. Rà mã nguồn và bản build không còn speechSynthesis.
- Chưa nghe thử trực tiếp. Chrome bị chặn trong sandbox và duyệt quyền chạy lại hết thời gian.

## 22/12/2026 · Phase 73–82 · Đã lập kế hoạch

- Bổ sung 10 phase với 100 mốc trong master plan, từ đường sắt đến kinh tế online. Mỗi phase có kịch bản nghiệm thu riêng.
- Đã kiểm tra thứ tự 73–82 và dãy .1–.10 của từng phase. Chỉ cập nhật tài liệu, chưa triển khai tính năng hoặc chạy thử game.
- Tiếp theo là 73.1, khảo sát đường sắt Phase 31 và lập sơ đồ tuyến thử Bắc Thành – Hải Minh.

## 22/12/2026 · Phase 72.4 · Đã chốt kiểm thử trên máy tính

- [Báo cáo kiểm thử](docs/phase-64-72/kiem-thu-72-4.md) và [nhật ký Chrome](docs/phase-64-72/72-4-chrome-mac.json). Chrome 159 trên Mac M4 16 GiB chạy trọn hành trình từ hồ sơ chưa có xe, tải lại khi đi xe khách và nghỉ ở Bến Gió, nhận phòng, mua và trả sách, đi bộ về đúng phòng trọ. Số dư từ 20.000 đ còn 4.000 đ, không ghi nhận lỗi JavaScript.
- Đo năm cảnh ở 1366 × 880. FPS trung bình từng cảnh 57,4–60, P95 khung hình 16,7–16,8 ms, tổng RSS các tiến trình Chrome tại các lần lấy mẫu 807,4–1.125,3 MiB. Chuyển sang Hải Minh 254 ms và về Bắc Thành 382 ms, mỗi chiều một lần. Đã kiểm tra nhật ký, cú pháp hai kịch bản đo và git diff --check.
- Kiểm thử trước đó đạt build, 1.305 bài tự động, hai bộ PGlite, trong đó chạy riêng 61 bài nghề và kinh tế, 36 bài phương tiện và gara, 22 bài cửa hàng. Không có migration mới.
- Theo quyết định của chủ dự án ngày 22/12/2026, phép đo điện thoại thật nằm ngoài phạm vi nghiệm thu 72.4. Chưa có số liệu di động. Giữ lại kịch bản Android để dùng khi có thiết bị.

## 22/12/2026 · Phase 72.3 · Vé, ví, tiền công và lưu giữa chuyến

- Đã triển khai cục bộ chọn giờ và đổi giờ miễn phí trước khi lên xe khách liên tỉnh, giữ ghế theo tuyến và giờ cho tài khoản online, nối lịch 72.1 và giữ tương thích với vé linh hoạt cũ. Sửa khởi tạo hành trình khi tải lại giữa chuyến bay.
- Build, 1.304 bài kiểm thử, git diff --check và hai bộ PGlite career-pg, travel-party-pg đạt. Đã thử nâng cấp vé cũ, chạy migration hai lần, tranh ghế, đổi giờ thất bại giữ vé và ví, hoàn tiền và trả công đúng một lần, lưu giữa chuyến và khi nghỉ ở Bến Gió.
- Còn chạy migration 202612220107_trip_schedule.sql trên Supabase. Hai lượt duyệt tự động mở Chrome đều hết thời gian trước khi chạy tests/integration/trip-schedule.mjs. Chưa kiểm tra trên máy chủ thật hoặc điện thoại thật. Tiếp theo là 72.4 chạy hành trình mẫu và đo hiệu năng.

## 22/12/2026 · Phase 72.2 · Du lịch cùng bạn online

- Triển khai cục bộ ở Chuyến đi cho tài khoản đăng nhập. Tạo phòng bằng mã mời, một người lái, giữ hai ghế cạnh nhau theo hàng trên xe, máy bay và tàu biển. Lấy tuyến từ lịch 72.1. Người lái điều khiển tốc độ, dừng và nối chặng trên tuyến định sẵn. Máy chủ chuyển tay lái khi bàn giao, rời nhóm hoặc mất liên lạc quá 20 giây. Chuyến nhóm không đổi vị trí, vé và ví cá nhân.
- Build, 1.298 bài kiểm thử và git diff --check đạt. PGlite kiểm tra chạy migration hai lần, tranh ghế, lệnh cũ, quyền lái, đổi tốc độ, khôi phục, hết kết nối và khứ hồi bốn chặng. Chrome 159 với ba phiên và PGlite đã thử máy bay, tàu biển, đổi vùng, tải lại và bàn giao khi mất người lái. Đã bổ sung ánh sáng cho cảnh máy bay sau khi xem ảnh. Hai lượt duyệt Chrome sau đó hết thời gian, còn xác nhận lại ánh sáng và luồng xe khách trên Chrome.
- Chưa chạy migration 202612220106_travel_party.sql trên Supabase. Chưa kiểm tra với tài khoản thật qua mạng hoặc điện thoại thật. Tiếp theo là 72.3 kiểm tra vé, ví và khôi phục chuyến.

## 22/12/2026 · Phase 72.1 · Du lịch liên tuyến

- Triển khai cục bộ trong Chuyến đi và quầy vé. Gợi ý lịch khứ hồi Bắc Thành – Hải Minh bằng xe khách hoặc máy bay, nối tàu đi Vịnh Ngọc. Tính giá vé, phòng Hải Đăng, giờ chạy xe, thời gian nối chuyến và tham quan theo ví, ngân sách và hạn về. Chọn tuyến tại quầy, đi bộ theo lịch ở Hải Minh, xem giờ tàu khi ở đảo. Lưu lịch và lọc album theo thành phố trên trình duyệt, bổ sung chụp ảnh tại Hải Minh và đảo Ngọc Trai.
- Build, git diff --check và 1.295 bài kiểm thử đạt, gồm thực hiện hành trình 20.000 đ bằng hệ thống vé, phòng và ví trong game. Lịch dùng giờ thiết bị và thời lượng ước tính. Người chơi mua vé từng chặng và nhận phòng riêng. Không cần migration.
- Chrome đã kiểm tra ngân sách thấp rồi dừng khi tìm ô chọn tuyến. Đã thêm nhãn và sửa bộ chọn kiểm thử. Hai lượt duyệt mở Chrome sau đó hết thời gian, còn xác nhận lưu lịch, lọc album và dẫn đường trên Chrome. Chưa đo trên điện thoại thật. Tiếp theo là 72.2 về chuyến đi cùng bạn bè online.

## 22/12/2026 · Phase 71.4 · Huấn luyện bay Hải Âu 71

- Đã triển khai cục bộ tại HM01 trong giờ bay 13:00–17:00 khi chưa nhận ca. Tiếp cận boong đang chuyển động, kiểm tra vùng đáp và tốc độ tương đối, phanh, chạy đà, nâng mũi và trở về đường băng Hải Minh. Trợ lái tùy chọn, ga tự động, không trả thưởng hoặc lưu giữa bài.
- Build, 1.291 bài kiểm thử và git diff --check đạt. Sau chỉnh góc máy bay trên boong và vận tốc khi dừng, build và 5 bài riêng đạt. Mô phỏng 20/60/120 FPS có đảo hướng, vị trí đỗ không trượt, tốc độ xoay camera tối đa khoảng 9,2 độ/giây. Tâm máy bay nằm trong khung chiếu 390 × 844. Có kiểm tra lỗi đáp, phanh và nâng mũi.
- Còn xác nhận hình ảnh và thao tác trên Chrome bằng tests/integration/carrier-flight.mjs vì hai lượt duyệt tự động hết thời gian trước khi chạy. Chưa thử điện thoại thật. Không thêm migration, lịch online dùng 105. Tiếp theo là 72.1.

## 22/12/2026 · Phase 71.3 · Lịch và ca Hải Âu 71

- Đã triển khai tại HM01. Lịch mô phỏng theo hồ sơ tách giờ khách, phục vụ bay và lái tàu. Hướng dẫn đoàn hai khách qua ba điểm và về bến, vận hành thang nâng và kéo máy bay, điều khiển ga và bánh lái qua hai điểm dẫn rồi neo. Lưu theo chặng, hủy không thưởng, bàn giao chuyển lịch.
- Build, 1.286 bài kiểm thử, git diff --check và PGlite với migration 105 chạy hai lần đều đạt. Chrome 159 đã hoàn tất ca boong và hướng dẫn, kiểm tra khóa tuyến, thử ga, bánh lái và hủy ca lái. Lượt Chrome mở rộng đã hoàn thành cả ba ca, gồm lái đủ ba chặng, neo và xác nhận tổng tiền công 305.000 đ.
- Chưa áp dụng migration 202612220105_carrier_duty.sql lên Supabase. Chưa đo trên điện thoại thật. Tiếp theo là 71.4 huấn luyện cất hạ cánh.

## 22/12/2026 · Phase 71.2 · Tham quan Hải Âu 71

- Triển khai cục bộ tuyến trung chuyển miễn phí từ HM01, qua cửa đê đến tàu sân bay neo ngoài khơi và trở về bến. Chọn khoang chứa, boong bay hoặc đài quan sát, đi dọc lối tham quan, đổi góc nhìn và chụp ảnh vào album cá nhân. Chuyến đi tính theo phiên, ảnh lưu trên trình duyệt. Không cần migration.
- Đã nắn tuyến tránh cầu cảng và đuôi tàu. Build, 1.283 bài kiểm thử và git diff --check đạt. Chrome 159 hoàn thành khứ hồi, đi bộ và lưu ba JPEG tại ba điểm. Sau khi đổi phía ban công và chỉnh sàn khoang đã chạy lại build, 7 bài riêng 71.1–71.2 và kiểm tra 82 tia nhìn từ đài quan sát. Còn xác nhận lại hình ảnh ban công mới trên Chrome do hai lượt duyệt tự động sau chỉnh sửa đều hết thời gian.
- Chưa đo trên điện thoại thật. Cất hạ cánh vẫn khóa. Tiếp theo là 71.3 về ca điều khiển tàu, hướng dẫn tham quan và nhân viên boong.

## 22/12/2026 · Phase 71.1 · Thử boong tàu sân bay

- Đã triển khai cục bộ tại cảng Hải Minh. Tàu Hải Âu 71 chuyển động, đổi hướng, lắc theo gió, có ống gió và thang nâng 8 m. Đi bộ, kéo máy bay, chuyển góc nhìn và thử tải 1, 5 hoặc 10 máy bay. Bảng đo hiển thị FPS, lệnh vẽ, tam giác và độ lệch tọa độ.
- Build và 1.280 bài kiểm thử đạt. 20 lượt thang trong 7.200 bước mô phỏng cho sai số dưới 0,001 mm. Sau khi chỉnh camera khoang và hình học hố thang đã chạy lại build, 4 bài riêng và git diff --check đều đạt.
- Còn kiểm tra giao diện và FPS trên Chrome bằng tests/integration/deck-lab.mjs. Hai lần duyệt tự động mở Chrome đều hết thời gian trước khi chạy. Giữ khóa cất hạ cánh. Tiếp theo là 71.2 về tuyến trung chuyển và tham quan tàu.

## 22/12/2026 · Phase 70.7 · Thời tiết và khôi phục chuyến

- Đã triển khai cục bộ [mây, mưa và chuyển vùng](docs/phase-64-72/hai-minh.md#707--thời-tiết-và-khôi-phục-chuyến). Thêm tùy chọn gió giật, phanh trên mặt đường ướt, xe phục vụ cắt ngang và kiểm tra va chạm thân/cánh. Chế độ mưa hành khách hoãn cửa 12 giây, kiện cuối trễ 15 giây. Lưu vị trí và vận tốc phi công trong cùng tab, dự phòng bằng mốc chặng trên hồ sơ.
- Build đạt với cảnh báo chunk, npm test 1.276/1.276, git diff --check và kết xuất React 7 trạng thái đạt. PGlite career-pg chạy 104 hai lần, chặn qua cửa và nhận hành lý sớm, giữ hạn sau khi nhận kiện đầu. Mô phỏng kiểm tra va chạm, trợ lái, chuyển vùng hai hướng và khôi phục cả bay lại, chuyển sân.
- Hai lần duyệt tự động mở Chrome cho pilot.mjs và air-passenger.mjs tại localhost 5626/5627 hết hạn trước khi chạy. Chưa xác minh trực tiếp trên trình duyệt hoặc điện thoại thật. [Migration 104](supabase/migrations/202612220104_air_weather.sql) cần chạy sau 103 trên Supabase. Tiếp theo là 71.1.

## 22/12/2026 · Phase 70.6 · Việc làm hàng không

- Đã triển khai cục bộ [bốn nghề TX246C](docs/phase-64-72/hai-minh.md#706--việc-làm-hàng-không) ở Hải Minh. Một hồ sơ chuyến hỗn hợp cho từng người chơi. Quầy cấp ghế và thẻ hành lý, tiếp viên đối chiếu khách và phục vụ theo ghế, điều phối quét thẻ và xếp pallet, phi công kiểm tải và bay theo 70.4. Có bàn giao từ NPC, lưu theo bước, giữ tiền công đã nhận và biên nhận cuối chuyến.
- Build đạt với cảnh báo kích thước chunk, npm test 1.271/1.271, git diff --check và kết xuất React 20 trạng thái đạt. PGlite career-pg đạt, chạy migration 103 hai lần, kiểm tra ghế trùng, sai thẻ và khoang, hủy bay, nhận lại phiếu tải, chốt công một lần. Thử vật lý hạ tại B2 và chuyển sân H2.
- Hai lần duyệt tự động mở Chrome cho tests/integration/air-ops.mjs cổng 5628 hết thời gian trước khi chạy. Chưa xác minh trực tiếp Chrome hoặc điện thoại thật. [Migration 103](supabase/migrations/202612220103_air_ops.sql) cần chạy sau 102 trên Supabase. Tiếp theo là 70.7.

## 22/12/2026 · Phase 70.5 · Hành khách bay liên thành phố

- Đã triển khai cục bộ [TX247 và TX246](docs/phase-64-72/hai-minh.md#705--hành-khách-bay-liên-thành-phố). Gọi taxi tại bến, vé khứ hồi 16.000 ₫, chọn ghế, ký gửi 0–2 kiện, kiểm tra vé, phòng chờ, xe sân đỗ, cài dây an toàn, ngắm cảnh qua cửa sổ, xem đủ 48 giây hoặc tua. Nhận đúng thẻ, đi tiếp tới Hải Đăng hoặc bến gốc, bảo toàn xe gửi. Phòng 302 tính riêng.
- Build đạt với cảnh báo kích thước chunk, npm test 1.267/1.267, git diff --check và kết xuất React 26 trạng thái đạt. PGlite career-pg chạy migration 102 hai lần, thử hủy và hoàn vé, sai điểm đón, hai chiều, chặn nhận trùng kiện và nhận lại xe.
- Hai lần duyệt tự động mở Chrome cho tests/integration/air-passenger.mjs trên localhost 5627 hết thời gian trước khi chạy. Chưa kiểm tra trực tiếp Chrome hoặc điện thoại thật. [Migration 102](supabase/migrations/202612220102_air_passenger.sql) cần chạy sau 101 trên Supabase. Tiếp theo là 70.6.

## 22/12/2026 · Phase 70.4 · Phi công chở khách

- Đã triển khai cục bộ [ca TX246](docs/phase-64-72/hai-minh.md#704--phi-công-chở-khách) tại Hải Minh. Kiểm tra buồng lái theo danh sách, xác nhận 18 khách, lăn theo tuyến dẫn có phanh, cất cánh, bay hành trình, tiếp cận, bay lại, hạ cánh và về sân đỗ. Trả 480.000 ₫ tại Bắc Thành B2 hoặc 240.000 ₫ khi chuyển sân về Hải Minh H2. Lưu theo chặng và giữ xe gửi.
- Build đạt với cảnh báo chunk, npm test 1.264/1.264, git diff --check, kết xuất React 9 trạng thái, career-pg trên PGlite đạt. Thử vật lý ba kịch bản tới sân đỗ. Chạy 101 hai lần trên PGlite, kiểm tra sai vị trí, bỏ bước, chốt sớm, hủy ca và chặn trả trùng.
- Chưa xác minh giao diện Chrome. Hai lần duyệt tự động chạy tests/integration/pilot.mjs tại localhost 5626 hết thời gian trước khi mở trình duyệt. [Migration 101](supabase/migrations/202612220101_pilot.sql) cần chạy sau 100 trên Supabase. Tiếp theo là 70.5.

## 22/12/2026 · Phase 70.3 · Trường bay Hải Minh

- Đã mở [ba bài tập máy bay nhỏ](docs/phase-64-72/hai-minh.md#703--trường-bay) tại sân bay Hải Minh. Cất cánh, hạ cánh và bay một vòng qua 19 điểm dẫn, hai hướng đường băng, gió ngang, ga, lái hướng, nghiêng cánh, góc mũi, lực nâng, lực cản và phanh. Trợ lái tùy chọn, bàn phím, nút cảm ứng và tay cầm chuẩn. Mô phỏng thu nhỏ, không lưu điểm, không có migration.
- Build đạt với cảnh báo kích thước chunk, npm test 1.259/1.259, git diff --check, kết xuất menu hai hướng đạt. Sáu lượt trợ lái hai hướng × ba mức gió hoàn tất và dừng trong đường băng. Kiểm thử thêm điều khiển tay, gió dạt, tốc độ thấp, hạ mạnh và ra ngoài đường băng. Chrome 159 đạt tăng ga bằng W, tạm dừng, bay trọn vòng trợ lái gió +3 m/s, chuyển từ 1366 × 880 sang 390 × 844, hạ cánh dừng hẳn và về sân bay. Chưa thử tay cầm vật lý hoặc điện thoại thật. Tiếp theo là 70.4.

## 22/12/2026 · Phase 70.2 · Nhà ga đi và đến

- Đã triển khai cục bộ [nhà ga Bắc Thành và Hải Minh](docs/phase-64-72/hai-minh.md#702--nhà-ga-đi-và-đến). Bảng chuyến theo chu kỳ TX246, mã mô phỏng TX247 cho chiều ngược lại, hiển thị chuyến và điểm phục vụ của bốn nghề mặt đất. Giữ nguyên giờ hạ cánh theo hợp đồng đón khách và tiền công.
- Vé thử tại ga, quầy 01, ký gửi 0–2 kiện, đối chiếu vé, phòng chờ, cửa A1/H1, xe buýt hai chiều, băng chuyền 01/02 và nhận theo thẻ. Hai bài ga đi và đến độc lập, không chuyển thành phố hoặc lưu vé. Không cần migration mới. Chuyến hành khách liên thành phố thuộc 70.5.
- Build đạt với cảnh báo kích thước chunk, npm test 1.249/1.249, git diff --check đạt. Chrome 159 dùng hồ sơ thử đi từ cảng sang sân bay Hải Minh, thử các góc nhìn 70.1, cất cánh một phần và hạ cánh trọn lượt, làm thủ tục, lên xe và nhận hai kiện trên khung 390 × 844 có tua thời gian. Chrome Bắc Thành đặt nhân vật thử gần Ga đến A, vào ga từ hành trình tự do, mở bảng bốn ca, nhận hai kiện TX246 và trở lại đúng cổng. Chưa đo trên điện thoại thật. Tiếp theo là 70.3.

## 22/12/2026 · Phase 70.1 · Sân bay Bắc Thành và Hải Minh

- [Khảo sát và triển khai cục bộ](docs/phase-64-72/hai-minh.md#701--hai-sân-bay). Bắc Thành giữ đầu tây, mở về đông từ 230 × 28 lên 480 × 36 m, chỉnh nền giáp Hải Vân, chuyển đường 4/-3/z, nối đường lăn với sân đỗ. Nâng đường tiếp cận mô phỏng TX246, giữ chu kỳ và bốn ca mặt đất.
- Cổng phía tây Hải Minh mở cảnh 3D riêng có nhà ga, tháp, kho, đường lăn, sân đỗ và đường băng. Tám góc nhìn, cất hạ cánh thử tự động hai hướng. Chưa bán vé hoặc cho lái tự do. Không có migration mới.
- Build đạt với cảnh báo kích thước chunk, npm test 1.241/1.241 và git diff --check đạt. Quét địa hình, đường tự sinh, vật cản, TX246 và GPS bốn nghề. Chrome chưa xác minh được cảnh mới. Lần chạy đầu không tới cổng, đã đổi kịch bản sang đi bộ từ cảng. Hai lần xét duyệt chạy lại hết thời gian. Chưa đo điện thoại thật. Tiếp theo là 70.2.

## 22/12/2026 · Phase 69.6 · Thủy triều và lưu giữa biển

- Đã triển khai cục bộ [ba ca mô phỏng HM03](docs/phase-64-72/hai-minh.md#696--thủy-triều-và-lưu-giữa-biển). Nhường tàu, chờ triều, đổi bến VN02, mắc cạn và cứu hộ, kiểm tra nhãn hàng nguy hiểm, hủy vì bão, hoàn hợp đồng xe tải về đầu hàng chờ. Lưu và tiếp tục giữa biển. Hành khách HM01 có thể bước trên boong theo chuyển động tàu.
- Build, npm test 1.239/1.239, git diff --check, kết xuất React 7 trạng thái, mô phỏng camera 1.921 khung và career-pg trên PGlite đạt. Chạy 100 hai lần. Chrome 159 với hồ sơ thử và tua thời gian đạt khứ hồi HM01, đi trên boong, cẩu hàng nguy hiểm, tải lại khi tạm dừng và ký nhận VN02 ở khung 390 × 844. Bão và cứu hộ kiểm tra bằng logic và SQL.
- Sau Chrome đã bỏ màu tô đen thừa trên khung cẩu SVG, build và 6 bài thử liên quan đạt. Chưa chụp lại sau sửa màu hoặc đo điện thoại thật. [Migration 100](supabase/migrations/202612220100_marine.sql) cần chạy sau 099 trên Supabase. Tiếp theo là 70.1.

## 22/12/2026 · Phase 69.5 · Vận tải container đường biển

- Đã triển khai cục bộ [ca HM03 → VN01](docs/phase-64-72/hai-minh.md#695--ca-vận-tải-biển). Giữ UUID hợp đồng xe tải chiều kho → cảng, nhận lần lượt hoặc dùng xe NPC. Luân phiên điều độ, thủy thủ, cẩu và thuyền trưởng trên sơ đồ 2D. Lưu từng bước, ba chặng chạy theo lệnh hướng và tốc độ, dỡ lên xe đích và ký nhận 320.000 ₫ một lần.
- Build đạt, npm test 1.235/1.235, kiểm tra kết xuất React 22 trạng thái, git diff --check và career-pg trên PGlite đạt. Chạy 099 hai lần, giao từ hợp đồng xe thật trong bộ thử, kiểm tra sai mã, sai thứ tự, thời gian đi tàu và ký lặp.
- Hai lần duyệt tự động mở Chrome cổng 5622 hết thời gian trước khi chạy. Chưa xác minh giao diện trên trình duyệt hoặc máy thật. [Migration 099](supabase/migrations/202612220099_sea_freight.sql) cần chạy sau 098 trên Supabase. Tiếp theo là 69.6.

## 22/12/2026 · Phase 69.4 · Hải Minh ↔ Vịnh Ngọc

- Đã triển khai cục bộ [tuyến HM01 – Đảo Ngọc Trai](docs/phase-64-72/hai-minh.md#694--hành-khách-hải-minh--vịnh-ngọc). Vé ghế 2.000 ₫, cabin 4.000 ₫ mỗi chiều, kiểm tra đủ tiền về, hoàn trước khi gửi kiện, cầu dẫn, khoang, boong, góc nhìn biển, bãi tắm và hiên bungalow. Giữ 0–2 kiện, vé và giờ qua tải lại. Mua vé về riêng, giữ điểm gửi xe và lượt về đô thị. Tour Hồ Sen giữ nguyên.
- Build, npm test 1.233/1.233, git diff --check, kết xuất React 12 bước và career-pg trên PGlite đạt. Chạy 098 hai lần. Chrome 159 với hồ sơ thử ở cổng cảng và tua thời gian đã qua cabin C2, tải lại, boong, bãi biển, nghỉ, về ghế A1, nhận 2 kiện và trừ tổng 6.000 ₫.
- Sau lần chạy Chrome đã chỉnh khung cabin, chuyển động đảo, phao và hải đăng, bổ sung bộ đếm ở HM01. Hai lần duyệt chạy lại Chrome hết thời gian. Chưa xác minh hình ảnh cuối hoặc điện thoại thật. [Migration 098](supabase/migrations/202612220098_bay_trip.sql) chưa áp dụng từ xa, cần 097 trước. Tiếp theo 69.5 tàu hàng, thủy thủ, điều độ và cẩu container.

## 22/12/2026 · Phase 69.3 · Nghề thuyền trưởng Hải Minh

- Đã triển khai cục bộ [ba tuyến HM01 → HM02](docs/phase-64-72/hai-minh.md#693--nghề-thuyền-trưởng) cho tàu khách, cao tốc và du thuyền. Phân công ba thủy thủ, đón khách hai nhóm, xác nhận điểm dẫn, hỗ trợ bù dòng, neo, trả khách, chấm độ êm, an toàn, đúng giờ và trả tiền một lần. Khôi phục từ điểm gần nhất đã xác nhận. Bàn giao không nhận tiền.
- Build, 1.225/1.225 bài npm test, git diff --check và kết xuất React bằng Vite đạt. Kiểm thử ga và lái liên tục đến hết điểm dẫn từng tuyến, khôi phục điểm cuối rồi thử áp bến có bù dòng. PGlite chạy 097 hai lần, thử cả ba tuyến, kiểm tra sai thứ tự, sai bến, trả trùng và khớp điểm với JS.
- Hai lần duyệt mở Chrome cục bộ cho tests/integration/captain.mjs hết thời gian. Chưa xác minh trực quan trên Chrome và điện thoại thật. [Migration 097](supabase/migrations/202612220097_captain.sql) chưa áp dụng từ xa, cần 096 trước. Tiếp theo 69.4 hành khách Hải Minh ↔ Vịnh Ngọc.

## 22/12/2026 · Phase 69.2 · Tập lái tàu máy nhỏ và tàu khách

- Đã triển khai cục bộ [tập lái tại Cảng Hải Minh](docs/phase-64-72/hai-minh.md#692--tập-lái-tàu-ở-hải-minh). Hai thân tàu và đặc tính động lực khác nhau, ga tiến/lùi, bánh lái, quán tính, lực cản, dòng ngang, sóng, giới hạn vùng tập, va chạm và neo tại HM01/HM02. Có phím, nút cảm ứng, góc bám đuôi, buồng lái và cập bến. Lượt tập không lưu khi rời cảng. Không cần SQL.
- Đạt build, npm test 1.215/1.215, git diff --check và kiểm tra nạp mới Vite, kết xuất bảng điều khiển bằng React phía máy chủ. Mười bài riêng gồm rời và neo lại hai tàu, đảo ga, dòng ép sát đê, sóng, giới hạn va chạm, chuyển trạng thái camera và tạm dừng.
- Hai lần xét duyệt chạy tests/integration/harbor-helm.mjs hết thời gian. Chưa xác minh trực quan camera trên Chrome hoặc điện thoại thật. Tiếp theo 69.3 nghề thuyền trưởng, tuyến khách và đánh giá chuyến.

## 22/12/2026 · Phase 69.1 · Cảng Hải Minh và đường vào bãi container

- Đã triển khai cục bộ [sáu phân khu](docs/phase-64-72/hai-minh.md#691--cảng-hải-minh-và-bãi-container), đi bộ ven cảng, đổi góc nhìn, toàn cảnh và thử luồng tự động. Tàu 72 × 14 m đi qua cửa đê, quay và áp mạn. Đã thu hẹp cầu nổi để giữ khoảng đệm. Ở bản đồ lái xe chính đã nối thêm đường khoảng 72 m vào bãi container, có GPS và va chạm, giữ nguyên điểm giao nhận của hợp đồng. Hai bản đồ còn tách biệt. Không cần SQL mới.
- Đạt build, npm test 1.205/1.205, git diff --check, nạp lại qua Vite mới. Kiểm tra 3.001 vị trí tàu, sáu khu, năm khung hình và đường xe kéo có moóc hai chiều.
- Chrome 159 đã qua hành trình Hải Minh, từ mall tới cổng, vào cảng, quan sát tàu quay rồi ra phố và trở về đô thị. Sau khi chỉnh camera toàn cảnh, lần chạy trong lúc chỉnh sửa bị lệch phiên bản module harborOverview. Nạp mới bằng Vite thành công. Xét duyệt chạy lại Chrome và bài semi.mjs hết thời gian nên chưa xác minh trực quan bản camera cuối và bãi xe. Chưa đo điện thoại thật. Tiếp theo 69.2 điều khiển tàu máy nhỏ và tàu khách.

## 22/12/2026 · Phase 68.5 · Nghề lái phà và tàu hàng sông

- Đã triển khai cục bộ [điều độ tại hai bến phà Hồ Sen](docs/phase-64-72/do-ngang-ho-sen.md#685--ca-lái-phà-và-tàu-hàng-sông). Phà 10 tấn và tàu hàng 18 tấn có cầu nâng, tải 3D, điều khiển ga và chỉnh hướng trong luồng, sóng, mưa, hãm theo tải, neo và dỡ hàng. Từ 19h30 tính chuyến cuối theo đồng hồ game. Tải lại giữ tải và bắt đầu lại lượt dở. Bàn giao chỉ trả tiền lượt đã dỡ.
- Đạt build, 1.200/1.200 bài npm test, git diff --check, career-pg trên PGlite chạy 096 hai lần. Đã thử hai bờ, tải nặng trong mưa, quá tải, va bến, khóa lượt cuối, bàn giao giữa lượt về và chống thanh toán trùng.
- Hai lần xét duyệt chạy tests/integration/deck-duty.mjs hết thời gian, chưa xác minh giao diện và hoạt ảnh trên Chrome hay điện thoại thật. Chưa áp dụng [096](supabase/migrations/202612220096_deck_duty.sql) lên Supabase thật, cần có 095 trước. Tiếp theo 69.1 phân khu cảng biển.

## 22/12/2026 · Phase 68.4 · Buýt sông S01 và ngắm cảnh

- Người dùng xác nhận 15 dòng kiểm tra 080–094 đều true trên Supabase. Đã triển khai cục bộ [tuyến S01](docs/phase-64-72/do-ngang-ho-sen.md#684--buýt-sông-s01) hai chiều, bốn bến có mái vàng, GPS, bản đồ nhỏ, tàu 3D và ba góc nhìn. Vé 2.000 ₫ mỗi chặng hoặc 8.000 ₫ đi vòng. Báo bến bằng chữ và giọng đọc nếu có. Đi tiếp, xuống sớm, khôi phục chặng, nối buýt đến Showroom hoặc gọi taxi tại quầy.
- Build, npm test 1.193/1.193, git diff --check và career-pg trên PGlite đạt. Kiểm tra 12 cặp bến, cả bốn điểm đón taxi, vé vòng và xuống giữa tuyến. Chạy migration 095 hai lần trên PGlite.
- [Migration 095](supabase/migrations/202612220095_river_bus.sql) chưa chạy trên Supabase thật. Hai lần duyệt chạy tests/integration/river-bus.mjs hết thời gian, chưa xác minh giao diện và giọng đọc trên Chrome hoặc điện thoại thật. Tiếp theo là 68.5 nghề lái phà và tàu chở hàng sông.

## 22/12/2026 · Trước Phase 68.4 · Gói SQL 080–094

- Ảnh đối chiếu cho thấy 076–079 có dấu hiệu, 080–094 chưa có. Đã gộp [15 migration theo thứ tự](docs/phase-64-72/supabase-080-094.sql) trong một giao dịch, kiểm tra trước và sau.
- PGlite từ mốc 079 đạt 15/15 sau khi chạy. Thử bỏ 094 đã báo lỗi và hoàn tác về 0/15. Chờ người dùng chạy trên Supabase thật. Phase 68.4 vẫn tạm dừng.

## 22/12/2026 · Trước Phase 68.4 · Đối chiếu SQL

- Tạm dừng 68.4 theo yêu cầu. Thêm [truy vấn chỉ đọc](docs/phase-64-72/kiem-tra-069-094.sql) kiểm tra dấu hiệu của 069–094 trong các hàm. Đã nhận đủ 26 dấu hiệu trên PGlite sau khi chạy bộ career-pg. Chưa xác minh hoặc thay đổi Supabase thật.

## 22/12/2026 · Phase 68.3 · Nghề lái đò Hồ Sen

- Đã triển khai cục bộ chế độ tập lái và ca chở khách hai chiều. Có ga tiến/lùi, chỉnh hướng, hãm, trôi và bù dòng, ba góc nhìn, nút cảm ứng và điều kiện neo theo vị trí, hướng, tốc độ.
- Nhận tối đa 6 khách theo hàng chờ, thu 2.000 ₫ mỗi vé. Neo đúng bến mới ghi quỹ. Chốt ca hoặc bàn giao thanh toán các lượt hoàn tất, lưu thống kê và phục hồi lượt dở ở bến xuất phát. Đã cập nhật [hướng dẫn](docs/phase-64-72/do-ngang-ho-sen.md).
- Đạt build, 1.186/1.186 bài npm test, git diff --check và career-pg trên PGlite với migration 094 chạy hai lần. Hai lượt 6 khách cộng 24.000 ₫ khi chốt ca.
- Chưa xác minh giao diện trên Chrome và điện thoại thật. Sandbox chặn localhost:5615, hai lần duyệt chạy Chrome hết thời gian. Đã thêm tests/integration/skipper.mjs cho lượt đi 6 khách, lượt về 4 khách. Chưa áp dụng migration 094 lên Supabase từ xa, cần chạy sau 093. Tiếp theo là 68.4 buýt sông nhiều bến và chuyến ngắm cảnh.

## 22/12/2026 · Phase 68.2 · Hành khách đi đò Hồ Sen

- Đã triển khai cục bộ [đò ngang đi bộ hai chiều](docs/phase-64-72/do-ngang-ho-sen.md). Vé 2.000 ₫, hoàn trước khi lên tại bờ mua. Hàng chờ hai khách, áo phao, sáu ghế gồm hai ghế NPC, tự rời bến theo giờ, ba góc nhìn, trôi theo dòng và nút lên bờ. Xe cá nhân không lên đò.
- Tải lại giữa chuyến giữ vé, hướng đi và ghế, chạy lại chặng sang sông từ đầu. Giá vé và thời gian 9 giây là thông số thử. Chưa triển khai nghề lái đò.
- Build đạt, 1.183/1.183 kiểm thử đạt. PGlite áp dụng 093 hai lần, kiểm tra vé, hàng chờ, áo phao, ghế và bờ đến. Chrome 159 thử hai chiều, hoàn vé, đi bộ xuống sàn, đổi góc nhìn, tải lại lượt về ở ghế 4, kiểm tra khung 390 × 844. Đặt trước vị trí gần bến Tây và chỉnh giờ xuất phát. Ví 20.000 ₫ còn 16.000 ₫, đủ hai lượt, xe đạp giữ vị trí trong bài thử.
- Chưa áp dụng migration 093 sau 092 lên máy chủ hoặc thử điện thoại thật. Tiếp theo 68.3 về nghề lái đò.

## 22/12/2026 · Phase 68.1 · Khảo sát và dựng hai bến đò Hồ Sen

- Đã triển khai cục bộ [bến đò ngang bờ Tây và bờ Đông](docs/phase-64-72/do-ngang-ho-sen.md) tại z = 499,5, cách tim phà ô tô 19,5 m. Thêm điểm GPS trên đường vòng, lối đi bộ, ghế có mái, dốc, sàn gỗ, lan can và bảng giờ dự kiến hai chiều.
- Khảo sát độ sâu 1,38 m, mô hình dòng 0,61–1,4 m/s giữa hai đầu sàn, xét phạm vi quét của hai tàu cảnh và phà ô tô. Cầu thấp có tĩnh không 3,21 m nhưng đoạn nước dưới cầu còn cách sông 13,5 m đất. Chưa cho tàu chạy qua cầu.
- Chạy tools/survey-68.mjs, kiểm tra 297 điểm đi bộ mỗi bờ, GPS đến hai đầu đường vòng, build đạt, 1.179/1.179 kiểm thử đạt và git diff --check sạch. Chrome đặt giờ và nhân vật ở đầu lối đi mỗi bờ, dùng bàn phím xuống sàn chờ, mở bảng giờ và đi lên, cả hai chiều đi bộ đạt.
- Tiếp theo 68.2 bán vé, xếp hàng, mặc áo phao, lên đò và sang bờ. Chưa áp dụng lực trôi vào đò. Cần xét kích thước thân và độ trôi trước khi vận hành.

## 22/12/2026 · Phase 67.6 · Điều hành trung tâm

- Đã triển khai cục bộ [ca bảo vệ, quản lý, thuê quầy L1 theo ba đơn và hội cuối tuần](docs/phase-64-72/trung-tam-thuong-mai.md#676--điều-hành-trung-tâm) ở bốn trung tâm. Giữ tiến độ theo sảnh, đóng lúc 22h, cho phép lấy xe, hành lý và quyết toán ca hoàn tất. Giờ mở cửa theo đồng hồ game trên trình duyệt.
- Giới hạn sáu khách đầu hàng ở bảng điều hành và tầng G, dùng ba nhóm hình 3D. Chrome 159 trên máy tính thử ở Bắc Thành, đặt vị trí và giờ thứ Bảy, đo 45 khoảng khung hình mỗi lần trước và sau chỉnh giao diện. Bảng điều hành ở 18h mô phỏng 48 khách, đo 60 và 62 FPS, p95 18 ms. Lúc 10h có 18 khách, đo 61 và 47 FPS, p95 18 ms. Cùng 54 phần tử con của hàng chờ. Mẫu ngắn, không đại diện hiệu năng cảnh ngoài phố hoặc điện thoại.
- Build đạt, 1.175/1.175 kiểm thử đạt, PGlite chạy 092 hai lần. Chrome đã thử hội, đóng cửa giữa ca, tiếp tục và nhận lương, thuê quầy, đóng khi đang mua sắm. Ví từ 20.000 ₫ lên 61.000 ₫. Kiểm tra ảnh dọc và rút gọn nhãn tên khách.
- Hệ thống duyệt quyền Chrome hết thời gian hai lần với bài Hải Minh. Đã kiểm tra logic nhận hành lý, về đô thị rồi quay lại làm tiếp tại Bến Ngọc bằng Node. Chưa đo điện thoại thật hoặc áp dụng migration 092 sau 091 lên máy chủ. Tiếp theo 68.1 khảo sát hai bờ sông.

## 22/12/2026 · Phase 67.5 · Mua sắm và giải trí

- Đã mở cục bộ [7 khu với 12 sản phẩm và dịch vụ](docs/phase-64-72/trung-tam-thuong-mai.md#675--mua-sắm-và-giải-trí) qua sảnh và L1 của bốn trung tâm. Có gương thử áo 3D, radio, đồng hồ, sách, bữa ăn thưởng XP, phim ngắn và trò bắt sao.
- Hồ sơ lưu đơn, áo đang mặc và địa chỉ khi mua. Nội thất giao tức thì, lắp vào ô trống ở nhà. Đổi hàng còn nguyên theo chênh lệch hoặc trả để nhận đủ tiền. Đồ ăn và vé không đổi trả.
- Build đạt, 1.171/1.171 kiểm thử đạt. PGlite áp dụng 091 hai lần, kiểm tra giá, địa điểm, trùng đơn, hoàn tiền, đồ đã dùng và lắp nội thất. Chrome 159 thử mua và trả sách ở Vịnh Sao, Hồ Sen Plaza, thử cả bảy khu tại Bắc Thành qua L1, từ 45.000 ₫ sau ca còn 15.000 ₫. Đặt sẵn giờ và vị trí nhân vật trong bài thử. Kiểm tra lại ảnh gương 390 × 844, sửa bố cục tại Hải Minh, chạy lại build và bốn kiểm thử riêng. Chrome đã mua và trả sách ở Bến Ngọc, hoàn tất chuyến khứ hồi có tua giờ chờ xe, nhận xe và kiểm tra số dư.
- Chưa áp dụng migration 091 sau 090 lên máy chủ và chưa đo trên điện thoại thật. Tiếp theo 67.6 về ca bảo vệ, quản lý quầy, thuê mặt bằng và sự kiện cuối tuần.

## 22/12/2026 · Phase 67.4 · Di chuyển trong trung tâm thương mại

- Đã triển khai cục bộ [sơ đồ B1, G và L1](docs/phase-64-72/trung-tam-thuong-mai.md#674--di-chuyển-giữa-các-tầng) cho Vịnh Sao, Hồ Sen Plaza, Bắc Thành Center và Bến Ngọc Mall. Cảnh 3D chỉ dựng chi tiết một tầng tại một thời điểm, dùng nút điều hướng nhân vật tới thang máy, thang cuốn hoặc cầu thang.
- B1 có ô A1–A3, nhận xe bằng vé và nhận kiện để mang lên kho L1 bằng thang máy. Gửi xe mô phỏng trong lượt mở sơ đồ, xe ngoài phố giữ vị trí cũ. Kiện hàng dùng thử tuyến nội bộ, chưa gắn với lương hay kho nghề nghiệp.
- Build đạt, 1.167/1.167 kiểm thử đạt. Chrome 159 thử G–L1 tại Vịnh Sao và Hồ Sen, gửi xe đạp A2, giao kiện, nhận xe, làm ca và đi taxi tại Bắc Thành. Bài nội đô đặt sẵn giờ, vị trí nhân vật và xe đạp. Bài khứ hồi Hải Minh tua giờ chờ xe, thử B1 và về quầy ở Bến Ngọc. Đã chỉnh góc hiển thị xe đạp và chạy lại build, ba kiểm thử riêng.
- Chưa đo trên điện thoại thật. Tiếp theo 67.5 mở rộng cửa hàng và dịch vụ giải trí.

## 22/12/2026 · Phase 67.3 · Bến Ngọc Mall tại Hải Minh

- Đã triển khai cục bộ [Bến Ngọc Mall](docs/phase-64-72/hai-minh.md) trên mặt bằng cũ. Thêm quầy đặc sản, bộ sưu tập quà biển, tủ hành lý mô phỏng, bàn ăn nhìn ra vịnh và chỉ đường đi bộ tới bến xe, khu cảng.
- Build đạt, 1.164/1.164 kiểm thử đạt. PGlite chạy migration 090 hai lần và kiểm tra giá, vị trí, giao dịch trùng, tủ và quà. Chrome 159 hồ sơ khách thử khứ hồi có tua giờ chờ xe, mua bánh và bưu thiếp, gửi và nhận hành lý, gọi bún cá, đi tới khu cảng rồi về nhận xe. Kiểm tra lại ảnh 390 × 844 sau khi chỉnh góc nhìn bàn ăn.
- Chưa áp dụng 090 sau 089 trên máy chủ hay đo trên điện thoại thật. Cảng còn quy hoạch. Tủ không thay đổi số kiện ghi trên vé. Tiếp theo là 67.4 về các tầng và lối di chuyển.

## 22/12/2026 · Phase 67.1–67.2 · Trung tâm thương mại

- Đã triển khai cục bộ. Nâng cấp mặt tiền Vịnh Sao và Hồ Sen Plaza, giữ GPS, quầy cũ và giờ 9–22h. Thêm ca thu ngân dùng chung tiến độ nghề.
- [Khảo sát và cách chơi](docs/phase-64-72/trung-tam-thuong-mai.md). Bắc Thành Center thay một nhà trang trí phía đông khu trọ, có siêu thị, quán nước, thu ngân, bốn ô đỗ miễn phí, điểm taxi và GPS về nhà.
- Đã chạy khảo sát, build, 1.162 kiểm thử, SQL PGlite với migration 089 chạy hai lần và Chrome ở khung 390 × 844. Bài Chrome đặt giờ và vị trí tại các quầy, nhận lương, mua hai món, đi taxi về khu trọ và thanh toán. Ví còn đúng 7.000 ₫.
- Chưa áp dụng 089 sau 088 lên máy chủ. Chưa đi bộ toàn tuyến trên thiết bị thật. Tiếp theo là 67.3 Bến Ngọc Mall tại Hải Minh.

## 22/12/2026 · Phase 66.9 · Từ nghề đến chủ cơ sở

Đã triển khai cục bộ [lộ trình kinh doanh](docs/phase-64-72/viec-lam.md) cho 24 nơi nhận ca và 8 mô hình. Trưởng ca ở một nghề liên quan có thể mở cơ sở khi đủ vốn. Giữ điều kiện XP lái xe cũ như một cách mở khác. Bảng việc dẫn tới từng cơ sở, dùng cơ chế thuê NPC và phân công xe hiện có. Sổ tổng hợp tách lương cá nhân từ 66.9, doanh thu, chi phí, lãi đã nhận và kết quả sau đầu tư.

- `npm test` đạt 1.159/1.159, gồm thử nhận lương và lãi theo hai thứ tự và chặn nhận trùng. `npm run build` thành công, còn cảnh báo gói lớn. `git diff --check` sạch.
- PGlite qua `tests/integration/career-pg.mjs`, chạy migration 088 hai lần, thử mở tám mô hình với 0 XP bằng tay nghề và đối soát ca thuê NPC.
- Chrome qua `enterprise.mjs` và `carrier.mjs`. Dùng hồ sơ mẫu có vốn, tua đồng hồ ca nhà trà, thử thăng bậc, thuê Khánh Linh, nhận lãi, mở chi nhánh và giao tuyến cho Thảo Vy. Kiểm tra giao diện hẹp bằng mô phỏng.
- Chưa triển khai migration 088 lên máy chủ. Lương cũ không được truy tính. Tiếp theo là 67.1.

## 22/12/2026 · Phase 66.7–66.8 · Chuỗi cung ứng và tiếp đón

Đã triển khai cục bộ [tám nghề mới](docs/phase-64-72/viec-lam.md). Làm vườn Đồng Nam, chăn nuôi và đánh cá tạo lô cam, trứng và cá. Người bán chọn hàng và nơi nhận. Ca bếp và thu ngân tiêu thụ hàng địa phương, cộng 5.000 ₫ khi kết ca. Vườn cam liên kết giá thu mua Đồng Nam. Thư viện, trợ giảng, lễ tân bệnh viện và văn phòng có phiếu hư cấu, phân loại, xếp lịch và hướng dẫn khách.

- `npm test` đạt 1.156/1.156. `npm run build` thành công, còn cảnh báo gói lớn. `git diff --check` sạch.
- PGlite qua `tests/integration/career-pg.mjs`, thử migration 087 hai lần, tiếp tục ca cũ, chặn bán thiếu hàng, kiểm tra xin nghỉ, kết ca và phụ cấp.
- Chrome qua `tests/integration/trades.mjs` ở 390 × 844 mô phỏng, giao cam cho Bếp Phố và cá cho siêu thị, dùng hàng trong ca đầu bếp và thu ngân, tải lại giữa ca bán hàng và lễ tân bệnh viện.
- Các ca và giao nhận mô phỏng trên điện thoại. Chưa áp dụng migration 087 lên máy chủ. Tiếp theo là 66.9.

## 22/12/2026 · Phase 66.5–66.6 · Khách sạn, du lịch, kỹ thuật và môi trường

Đã triển khai cục bộ [tám nghề mới](docs/phase-64-72/viec-lam.md), mỗi nghề có hai tình huống, ba ca và tay nghề riêng. Lễ tân xếp phòng, nhân viên buồng phòng chuẩn bị phòng, hướng dẫn viên điểm danh và dẫn tour. Nhiếp ảnh gia chụp hai ảnh theo tỷ lệ khách yêu cầu, duyệt và giao album trong game. Bốn nghề sửa xe, điện nước, vệ sinh và cảnh quan có bước chọn dụng cụ, kiểm tra và nghiệm thu.

- `npm test` đạt 1.153/1.153. `npm run build` thành công, còn cảnh báo gói lớn. `git diff --check` sạch.
- PGlite qua `tests/integration/career-pg.mjs`, thử migration 086 hai lần, tiếp tục ca bếp từ 085, xác nhận tiền lương và bậc nghề cho tám nghề.
- Chrome qua `tests/integration/trades.mjs` trên màn hình mô phỏng 390 × 844. Thử tải lại giữa hai lần chụp, kiểm tra sáu ảnh JPEG trong album, đủ khung 16:9, 1:1 và 4:5. Đã chỉnh góc chụp trên xe đạp và xem lại ảnh đường phố.
- Nhiệm vụ mô phỏng bằng phiếu trên điện thoại, ảnh gốc lưu tại trình duyệt. Chưa áp dụng migration 086 trên máy chủ. Tiếp theo là 66.7.

## 22/12/2026 · Phase 66.3–66.4 · Bán lẻ, kho và bếp

Đã triển khai cục bộ [sáu nghề trên điện thoại](docs/phase-64-72/viec-lam.md). Thu ngân quét mã, tính tiền và trả lại tiền thừa. Bán hàng xử lý đổi trả. Nhân viên kho kiểm đếm, bổ sung kệ và ghi phiếu. Đầu bếp và thợ bánh làm theo công thức, lấy nguyên liệu từ kho và phục vụ cao điểm. Chủ quán đặt giao, xem năm đơn gần nhất và được cộng 5.000 ₫ nếu sở hữu Quán ăn. Mỗi nghề có ba ca và tay nghề riêng.

- `npm test` đạt 1.151/1.151. `npm run build` thành công, còn cảnh báo gói lớn. `git diff --check` sạch.
- PGlite qua `tests/integration/career-pg.mjs`, thử migration 085 hai lần, kiểm tra quy trình, trả lương, chống nhận trùng và giữ điểm pha chế.
- Chrome qua `trades.mjs` và `service-shift.mjs`, gồm màn hình 390 × 844 mô phỏng, tải lại giữa ca kho, ca cao điểm, danh sách giao hàng và các ca pha chế cũ.
- Giao hàng mô phỏng 30 giây trên điện thoại, chưa có tài xế chạy trên bản đồ. Chưa áp dụng migration 085 lên máy chủ. Tiếp theo là 66.5.

## 22/12/2026 · Phase 66.1–66.2 · Bảng việc và pha chế

Đã triển khai cục bộ [bảng việc đa ngành và ca phục vụ](docs/phase-64-72/viec-lam.md). Điện thoại có sáu bộ lọc, học việc miễn phí có lương, chấm công, xin nghỉ, đánh giá và ba bậc tay nghề riêng với XP lái xe. Vòm Lá và Nhà trà có bốn công thức, chọn nguyên liệu, pha, giao bàn, trả tiền thừa và lưu từng bước. Ca làm tại quầy trên điện thoại, chọn ca sáng hoặc chiều tự do.

- `npm test` qua 1.147/1.147. `npm run build` thành công với cảnh báo gói lớn. `git diff --check` sạch.
- PGlite qua `tests/integration/career-pg.mjs`, thử migration 084 hai lần, cấm nhận chuyến khi đang làm, trả lương một lần và đối chiếu công thức Nhà trà với giao diện.
- Chrome qua `tests/integration/service-shift.mjs` với lọc việc, chọn sai, tải lại, nhận lương, thăng bậc và xin nghỉ tại quán thứ hai. Màn hình hẹp 390 × 844 mô phỏng trên Chrome máy tính. Hồ sơ không xe và không tiền đã thử bằng kiểm thử logic.
- Chưa áp dụng migration 084 lên máy chủ. Tiếp theo là 66.3 về thu ngân, bán hàng và kho.

## 22/12/2026 · Phase 65.5–65.6 · Xe đò theo tuyến và hành khách

Đã triển khai và kiểm tra cục bộ. Ca liên tỉnh mới lưu chín bước trên tám tuyến, gồm nhận lệnh, kiểm ba nhóm vé, xếp hành lý, đón khách, dừng trạm theo GPS, trả hành lý và bàn giao. Giữ quy trình của ca đã lưu. Hành khách có xe buýt 01 và trung chuyển, góc nhìn theo ghế hoặc giường, báo trạm bằng chữ và giọng trình duyệt, xuống trạm giữa nội đô hoặc nghỉ ở Bến Gió rồi lên lại.

- `npm test` đạt 1.145/1.145. `npm run build` thành công, còn cảnh báo gói lớn. PGlite `tests/integration/career-pg.mjs` qua migration 083, kiểm tra sai trạm, chặng lái có checkpoint, trả thưởng và vé khứ hồi.
- Chrome `coach-duty.mjs` qua đổi xe buýt sang trung chuyển và bàn giao ca. `hai-minh-city.mjs` qua khứ hồi, mất mạng, tải lại ở trạm nghỉ. Bài thử tua thời gian hành khách và đặt xe tài xế tại các điểm dừng, chưa lái thủ công trọn tuyến hoặc nghe thử giọng Việt trên thiết bị thật.
- Cần áp dụng migration 083 sau 082 cho tài khoản trên máy chủ. Hành lý xử lý theo lô, trạm nghỉ dùng cảnh riêng. Tiếp theo là 66.1.

## 22/12/2026 · Phase 65.2–65.4 · Hành khách đường bộ

- **65.2** Đã nối [taxi và xe ôm](docs/phase-64-72/taxi.md) với đường GPS. Có bước đi đến xe, hoạt ảnh cửa taxi, góc nhìn ghế sau, kéo ngang dọc, yêu cầu dừng và kiểm tra lối xuống bên phải. Riêng Vịnh Sao tìm lề trong 180 m do rào chắn.
- **65.3** Đổi đích và tính lại giá, cảnh báo khi kẹt xe, xử lý xe không đến, thanh toán, lưu hóa đơn cuối và đánh giá 1–5 sao. Đã thử khứ hồi khu nhà trọ ↔ Hồ Sen Plaza bằng kiểm thử logic.
- **65.4** Đã thêm [bến xe hai thành phố](docs/phase-64-72/chuyen-di.md), quầy và bảng giờ, sân A, ghế và giường hai tầng, khoang hành lý theo số kiện, trạm Bến Gió tự động. Chrome 159 đã thử đặt giường, tải lại, nghỉ giữa chặng, về đô thị bằng xe ghế ngồi và lấy lại phương tiện. Bài thử xe khách điều chỉnh đồng hồ để kiểm tra các giai đoạn.
- npm test đạt 1.143/1.143. Chrome 159 đạt cả taxi và xe ôm, gồm kéo camera, đổi điểm đến, yêu cầu dừng, xuống bên phải, thanh toán và đánh giá 4 sao. Đã kiểm tra lại taxi khi mở rộng đoạn tìm lề dừng sớm đến 300 m. git diff --check đạt.
- Kiểm tra SQL bằng PGlite đến migration 082 đạt, gồm thanh toán, chống thu lại cuốc vừa trả, đánh giá, giới hạn loại ghế và lịch xuất bến. npm run build đạt với cảnh báo chunk lớn. Chưa áp dụng migration 082 lên máy chủ, chưa thử tài khoản và điện thoại thật.
- Chưa lưu cuốc taxi dở dang qua tải lại. Lộ trình NPC và cảnh nghỉ là mô phỏng, chưa có thao tác tự xếp hành lý hay đi bộ tại trạm. Tiếp theo 65.5 nâng cấp nghề lái xe đò.

## 22/12/2026 · Phase 65.1 · Vẫy taxi và gọi xe qua điện thoại

- [Hướng dẫn gọi taxi](docs/phase-64-72/taxi.md). Đã thêm vẫy tay, chọn điểm đón và đích, giá dự kiến, tài xế, biển số, thời gian chờ, GPS và hủy miễn phí. Xe 3D giảm tốc khi vào lề và có góc nhìn Xem taxi.
- npm test đạt 1.139/1.139. Chrome 159 thử vẫy ở khu nhà trọ, chờ xe tới, xem xe, hủy rồi chọn đón tại showroom đi Hồ Sen Plaza qua điện thoại và hủy trước khi đến. Kiểm thử logic kiểm tra năm điểm đón, đường bị chắn và va chạm. npm run build đạt với cảnh báo chunk lớn. git diff --check đạt.
- Mô phỏng 22 m cuối đường đón, báo giá theo khoảng cách thẳng, chưa lưu cuốc qua tải lại. Chưa thử điện thoại thật. Lên xe và góc nhìn hành khách thuộc 65.2, thanh toán thuộc 65.3.

## 22/12/2026 · Phase 64.5 · Mở trung tâm ven biển Hải Minh

- [Hướng dẫn Hải Minh](docs/phase-64-72/hai-minh.md). Đã nối ba quầy nội đô với bến xe Hải Minh bằng vé khứ hồi. Cảnh đi bộ 3D có khách sạn Hải Đăng và phòng 302, điểm bán bánh dừa Bến Ngọc, phố biển và hai lô quy hoạch cảng, sân bay.
- Chrome 159 dùng hồ sơ khách để đi và về, ngắt mạng tạm thời rồi nối lại giữa chặng, tải lại khi đang đi và sau thuê phòng, vào phòng, mua quà, tham quan hai lô, đặt chiều về và nhận xe. Dùng đồng hồ thử để rút ngắn chờ xe. Kiểm tra cả khung nhìn 390 × 844.
- npm test đạt 1.136/1.136. PGlite đến migration 081 đạt, gồm chặn đặt sai thành phố, sai nơi về, thu phí trùng và kiểm tra số dư sau khứ hồi. npm run build đạt với cảnh báo chunk lớn. git diff --check đạt.
- Chưa áp dụng migration 081 lên máy chủ, chưa thử tài khoản thật hoặc điện thoại thật. Hải Minh dùng cảnh đi bộ riêng. Cảng và sân bay chưa khai thác. Tiếp theo 65.1 gọi taxi.

## 22/12/2026 · Phase 64.3–64.4 · Hành khách và quầy vé nội đô

- [Hướng dẫn Chuyến đi](docs/phase-64-72/chuyen-di.md). Đã tách vị trí người, xe gửi, điểm quay về, ghế và số kiện hành lý. Có thể đi bộ, đi xe khách rồi nhận lại phương tiện. Hỗ trợ hồ sơ khách không có xe.
- Điện thoại và ba quầy 3D ở khu nhà trọ, showroom và kho công nghiệp dùng chung vé. Có GPS đến điểm đón, mua, hủy, hoàn tiền, tải lại giữa chuyến và đi về. Giữ riêng Đặt xe nhanh.
- npm test đạt 1.135/1.135, npm run build đạt với cảnh báo chunk lớn, git diff --check đạt. PGlite chạy chuỗi migration đến 080, kiểm tra thanh toán lặp, hoàn vé, sai điểm đón, thời gian đến và nhận xe. Chrome 159 đạt cả khứ hồi, tải lại giữa chuyến, nhận xe đạp và đi một chiều bằng hồ sơ khách không sở hữu xe.
- Chưa áp dụng migration 080 lên máy chủ. Chặng đi dùng màn hình hành khách đếm giờ, chưa có mô phỏng xe khách NPC chạy tuyến. Chưa đo điện thoại thật. Tiếp theo 64.5 dựng trung tâm Hải Minh.

## 22/12/2026 · Phase 64.1–64.2 · Khảo sát và mô hình thử Hải Minh

- [Báo cáo](docs/phase-64.1-2/README.md) và [sơ đồ](docs/phase-64.1-2/map.html) đánh dấu 22 mốc. Giữ TX246 và cảng hàng cũ, thử bến phía nam San Hô và dải bay Z = −800.
- 24/24 lượt mô phỏng đến đúng vùng. Đã thử Chrome 159 hai chiều với ba phương tiện và hai chế độ tải. npm test đạt 1.131/1.131, npm run build đạt với cảnh báo kích thước chunk.
- Chưa tích hợp vào game 3D. Còn xử lý hai đường tự sinh, kiểm tra cập bến, tiếp cận sân bay và đo hiệu năng thật. 64.3 tiếp theo quản lý nhân vật, xe gửi, hành lý, ghế và điểm về.

## 22/12/2026 · Phase 64–72 · Đề xuất lộ trình, chưa triển khai gameplay

- [Kiểm kê và nghiên cứu](docs/phase-64-72/README.md) ghi nhận 36 mã việc và 8 mô hình kinh doanh. Đối chiếu tính năng gọi xe, xe liên tỉnh, phà, du thuyền, sân bay và hai địa điểm thương mại đã có.
- [Master plan](Vietnam-Driving-Online-Master-Plan.md) bổ sung 9 phase lớn, 52 mục nhỏ cho hành khách, nghề ngoài lái xe, hai trung tâm thương mại mới, đò ngang, cảng, hàng không, tàu sân bay và du lịch liên tuyến.
- Đã đọc danh mục bằng Node, kiểm tra thứ tự các mục, liên kết nội bộ và git diff --check. Chỉ sửa tài liệu, không thay đổi game, SQL hoặc bản phát hành.
- Bước đề xuất đầu tiên là 64.1–64.2 khảo sát bản đồ và thử hai đầu tuyến. Tên địa điểm, phạm vi và thứ tự còn chờ duyệt. Phase 62.10 vẫn chờ đo trên điện thoại thật.

## 22/12/2026 · Phase 62.10 · Đã tối ưu cục bộ, chờ đo điện thoại thật

- [Kết quả và cách đo](docs/phase-62.10/README.md). Điều chỉnh tần suất dựng hình theo khoảng cách, cập nhật ngay khi đổi góc nhanh, loại nhân vật ngoài khung hình và hang đá bị tường che kín. Giảm dữ liệu gửi tới GPU.
- Chrome trên Mac mini M4 ở 844 × 390, chất lượng thấp. Số tam giác trung bình mỗi khung hình giảm 16,05% qua 7 mẫu sân Ánh Sao và 2,40% trong 10 nhà thờ. FPS sau tối ưu 59,6–60. P95 cao nhất 22 ms tại La Vang trong lúc chạy cả bộ kiểm thử Node.
- Node 1.126/1.126 đạt. Chrome kiểm tra sân, phòng học, ca đoàn, nhà bếp và hang đá ngày đêm. Build đạt có cảnh báo gói lớn, git diff --check sạch.
- Hai lần kiểm tra thiết bị không thấy Android và Xcode chỉ thấy điện thoại ngoại tuyến. Đã thêm đường đo qua USB trong tests/integration/night-performance.mjs, chưa kiểm chứng trên Android thật. Còn đo FPS, pin, nhiệt độ và bộ nhớ trên điện thoại trước khi đóng phase.

## 22/12/2026 · Phase 62.8–62.9 · Đã triển khai cục bộ

- 62.8 · [Sự kiện sân giáo xứ](docs/phase-62.8/README.md) có ba ca gói quà, chăm hoa và dọn sân tại 10 giáo xứ. Theo lịch trực địa phương, có chỉ hướng và phản hồi trong cảnh. Hoàn tất được ghi một lần mỗi ngày trong game vào nhật ký giáo xứ trên máy theo hồ sơ.
- 62.9 · Chào và vẫy tay, hỏi lịch, hỏi đường theo vai trò linh mục, sơ và người phụ trách sân. Khi NPC trả lời bằng chữ, lời chào tự động dừng. Nhận việc, hủy, kiểm tra khoảng cách và quay lại báo hoàn thành.
- Node 1.122/1.122 đạt, gồm lịch, điểm đứng, đổi ngày, đổi hồ sơ và chống ghi trùng. Chrome COURTYARD tại Ánh Sao đạt cả ba sự kiện, hội thoại và nhật ký. Kịch bản đặt nhân vật lần lượt ở các điểm, chưa thử đi bộ liên tục trọn tuyến. Ảnh trong test-results/phase-62.8/. Build đạt với cảnh báo gói lớn của Vite, git diff --check sạch.
- Chưa phát hành và chưa thử điện thoại thật. Tiếp theo là 62.10 tối ưu theo khoảng cách và đo trên thiết bị thật.

## 22/12/2026 · Phase 62.6–62.7 · Đã triển khai cục bộ

- 62.6 · [Âm thanh không gian](docs/phase-62.6/README.md) theo hướng camera, vị trí bục đọc, ca đoàn và độ mở cửa. Đàn tổng hợp Web Audio tại nhà mục vụ giảm âm qua tường và sàn, theo giờ tập.
- 62.7 · [Sinh hoạt giáo xứ](docs/phase-62.7/README.md) tại 160 phòng của 10 giáo xứ. Tập lại năm nốt cùng ca đoàn, hai câu hỏi giáo lý có gợi ý và các bước phụ việc theo phòng. Tiến độ trong lượt tự dừng khi rời phòng hoặc hết giờ, không lưu hồ sơ.
- Node 1.110/1.110 đạt. Chrome PARISH_ACTIVITIES đã thử tại Ánh Sao, kiểm tra nốt đàn, hướng stereo, trả lời sai và đúng, phụ bếp và hết giờ. Ảnh trong test-results/phase-62.7/. Chrome holiday-audio và homilies đạt, gồm kiểm tra thời lượng 24 đoạn và độ vang ba kiểu nhà thờ. Build đạt, Vite cảnh báo gói trên 500 kB. git diff --check sạch.
- Chưa phát hành hoặc thử loa và cảm ứng trên điện thoại thật. Tiếp theo là 62.8 về sự kiện giáo xứ.

## 22/12/2026 · Phase 63.17–63.18 · Đã triển khai cục bộ

- 63.17 · [Đi đôi ở Hồ Sen](docs/winter/README.md#đi-đôi-ở-hồ-sen) từ ga cáp treo trong phòng Đoàn xe. Mời và nhận lời, hai ghế trên cùng cabin hoặc du thuyền, hủy và về ga sau chuyến hoặc khi mất tín hiệu. Chọn tour miễn phí, không ghi thưởng hay thay đổi SQL.
- 63.18 · Kiểm tra khoảng cách hai ghế suốt chuyến, điểm đứng tại ga và va chạm quầy vé, bồn hoa, trụ cổng. Bỏ cập nhật màu không đổi của nhóm vật thể động, tra ca bảo trì theo mã trò. [Hướng dẫn đo](docs/winter/README.md#đo-hiệu-năng-công-viên).
- Node 1.099/1.099 đạt gồm hai máy khách qua kênh giả lập. Build đạt, Vite cảnh báo gói trên 500 kB. git diff --check sạch. Chrome PARK_PAIR đạt kiểm tra camera và vị trí ghế với bạn mô phỏng. PARK_BENCH 10 vòng qua 4 cảnh ở chất lượng thấp, trung vị 16,7 ms, p95 cao nhất 50,1 ms ở quảng trường khi chạy cùng bộ test Node. JS heap sau thu gom 159 → 160 MB, texture 43 → 43, geometry 845 → 878.
- Chưa phát hành, chưa thử hai tài khoản thật qua Supabase. Cần kiểm tra độ lệch đồng hồ hai máy, theo dõi số geometry và giật ở quảng trường khi chơi nhiều giờ trên điện thoại thật. Chưa đo tổng RAM hay VRAM.

## 22/12/2026 · Phase 63.15–63.16 · Chợ đêm và lịch vận hành · Hoàn thành cục bộ

- [Chợ đêm Hồ Sen](docs/winter/README.md#chợ-đêm-hồ-sen) cạnh Phố ẩm thực, mở từ 18h đến trước 5h. Bốn quầy, đèn lồng, người bán, khách, sáu món hồi thể lực và ba quà sưu tập ở Điện thoại → Hồ sơ.
- [Lịch vận hành](docs/winter/README.md#lịch-vận-hành-công-viên) có bốn ca bảo trì cho 24 trò, quy tắc mưa, sương mù, tuyết. Bản đồ và quầy báo tạm đóng. Không thu tiền người còn chờ, giữ lượt đã mua.
- Node 1.093/1.093 đạt, npm run test:db đạt trên PGlite gồm chạy lại SQL 079, giá, vị trí, chống trùng. Chrome NIGHT_MARKET đạt kiểm tra đóng/mở, mua món, nhận quà, bảo trì và mưa lúc xếp hàng. Build đạt với cảnh báo gói lớn, git diff --check sạch. Ảnh cục bộ trong test-results/phase-63.15/.
- Chưa thử điện thoại thật, chưa phát hành hoặc áp dụng [SQL 079](supabase/migrations/202612220079_night_market.sql) lên máy chủ. Giờ và thời tiết theo mô phỏng phía client. Tiếp theo 63.17 đi chơi cùng bạn bè online.

## 22/12/2026 · Phase 63.13–63.14 · Đoàn linh vật và album du lịch · Hoàn thành cục bộ

- [Đại lộ Hồ Sen](docs/winter/README.md#đoàn-linh-vật-hồ-sen) có Thỏ Sen, Gấu Mật, Chim Bông và hai nghệ sĩ tung hứng đi qua năm khu. Bản đồ chỉ quầy gần điểm dừng. Đi bộ tới gần đoàn để chụp ảnh nhóm.
- [Album du lịch](docs/winter/README.md#album-du-lịch-cá-nhân) lưu tối đa 60 ảnh mỗi hồ sơ trên trình duyệt, mở từ máy ảnh điện thoại và chế độ điện ảnh. Khi đi bộ, máy ảnh theo người chơi. Có tải JPG và xác nhận xóa. Không đổi SQL, chưa đồng bộ ảnh giữa các thiết bị.
- Node 1.084/1.084 đạt, build đạt có cảnh báo kích thước gói, git diff --check sạch. Chrome PARADE đạt kiểm tra hai đường lưu ảnh, mở lại album, tách hồ sơ, xóa ảnh thử và tải JPG. Đã xem ảnh đoàn di chuyển, ảnh nhóm, album ở 390 px và màn hình lớn. Chưa kiểm tra điện thoại thật hay triển khai máy chủ.
- Đã ghi lộ trình 63.13–63.18 vào master plan. Tiếp theo 63.15 chợ đêm, đồ ăn đường phố và cửa hàng lưu niệm.

## 22/12/2026 · Phase 62.5 · Nghi thức cộng đoàn · Hoàn thành cục bộ

- [Hướng dẫn và tệp thay đổi](docs/phase-62.5/README.md). Làm dấu đầu lễ, cúi chào bình an và phép lành cuối lễ theo đồng hồ buổi lễ. Cập nhật bảng hướng dẫn, tạm dừng sách hát khi làm dấu, giữ riêng Thứ Sáu Tuần Thánh.
- Node 1.082/1.082 đạt, gồm kiểm tra tại 10 giáo xứ. Chrome thử từ ghế người chơi tại Ánh Sao, kiểm tra ba nhãn và ảnh sau khi sửa tay làm dấu. Build đạt với cảnh báo gói lớn, git diff --check sạch. Chưa thử trên điện thoại thật hoặc triển khai máy chủ. Không đổi SQL.
- Tiếp theo là 62.6 về âm thanh không gian.

## 22/12/2026 · Phase 62.4 · Ngoại hình và sinh hoạt giáo dân · Hoàn thành cục bộ

- Sau 63.12, tiếp tục mục đã duyệt còn mở của Phase 62. [Hướng dẫn và tệp thay đổi](docs/phase-62.4/README.md). Mười giáo xứ có giáo dân tóc bạc, tóc búi, kính, khăn và sách hát. Chào người đón khách, hát theo ca đoàn và dừng khi thực hiện nghi thức.
- Chrome kiểm tra ảnh cận cảnh lúc hát tại Ánh Sao, An Bình, Thiên An. Node 1.081/1.081 đạt, kiểm thử riêng 3/3 đạt với vị trí thực tế của người đón khách. Build đạt với cảnh báo gói lớn, git diff --check sạch. Chưa xem trực tiếp cảnh chào nhau ngoài sân hoặc kiểm tra trên điện thoại thật. Không đổi SQL.
- Mục đã duyệt tiếp theo là 62.5 về nghi thức.

## 22/12/2026 · Phase 63.3 · Hoàn tất tối ưu camera sông lười cục bộ

- Giới hạn tốc độ kéo chéo theo cả hai trục, làm mượt độ cao và góc nhìn khi lặn. Giữ điều khiển trực tiếp ngoài sông lười và khi bật giảm chuyển động.
- Chrome RIVER_LAP=1 RIVER_DRAG=both chạy hai vòng. Vòng cuối 2.437 khung hình, bơi và lặn rồi ngoi sát cả hai bờ. Không phát hiện tâm camera dưới nước vượt thành. Bước dịch lớn nhất khi lặn ở cua ngoài giảm từ 27,6 xuống 19,4 cm. Cua trong khi lặn tăng từ 18,4 lên 20,6 cm, khi ngoi có khung xoay 4,26° gồm thao tác kéo. Khi kết thúc ngoi, camera dịch 10,3 cm ở cua ngoài và 4,5 cm ở cua trong.
- Node aqua, dive-view, camera-views và season-settings đạt 26/26 gồm kéo chéo ở 30/60/120 FPS mô phỏng. Build đạt với cảnh báo gói lớn. git diff --check sạch. Chưa thử trên điện thoại thật.

## 21/12/2026 · Phase 63.3 · Làm mượt camera khi bắt đầu lặn · Hoàn thành cục bộ

- Thu khoảng cách trong 0,4 giây và hạ máy theo thời gian trong 0,86 giây ở sông lười. Giữ tiến độ chuyển góc nếu người bơi ngoi sớm. Thêm kiểm thử cho cả hai trường hợp.
- Chrome RIVER_LAP=1 RIVER_DRAG=both đạt 2.435 khung hình, hai lần lặn và ngoi khi kéo ngang lẫn dọc. Không phát hiện tâm máy dưới nước vượt bờ. Khi lặn, bước dịch lớn nhất mỗi khung ở cua ngoài giảm từ 41,3 xuống 27,6 cm, cua trong từ 22,7 xuống 18,4 cm. Khi kết thúc ngoi là 9,5 và 3,9 cm. Số đo gồm chuyển động do kéo chuột.
- Node aqua và dive-view đạt 18/18, build đạt với cảnh báo gói lớn, git diff --check sạch. Chưa thử trên điện thoại thật.

## 21/12/2026 · Phase 63.3 · Chuyển camera khi kéo xuống thấp lúc ngoi · Hoàn thành cục bộ

- Khi ngoi ở sông lười, nâng camera qua mép bờ trước khi lùi, trả dần góc kéo và hoàn tất chuyển động trước khi xóa trạng thái lặn. Bổ sung kiểm tra khung hình kết thúc ngoi và đảo chiều kéo dọc.
- Chạy Chrome một vòng thử và hai vòng trên bản cuối với RIVER_LAP=1 và RIVER_DRAG=both hoặc reverse. Hai vòng cuối có 2.439 và 2.437 khung hình, không phát hiện tâm camera dưới nước vượt bờ. Khi kéo thấp, bước chuyển về góc mặt nước ở cua trong còn 3,9 cm và 0,19°, cua ngoài 6,2 cm và 0,28°. Không lặp lại cú nhảy gần 2 m. Chuyển động nhanh nhất khi bắt đầu lặn ở cua ngoài vẫn đạt 41,3 cm/khung với thao tác kéo hai trục.
- Node aqua và dive-view đạt 17/17, build đạt với cảnh báo gói lớn, git diff --check sạch. Chưa thử trên điện thoại thật.

## 21/12/2026 · Phase 63.3 · Kéo ngang và dọc khi bơi sông lười · Còn giật sau khi ngoi

- CHROME_CHANNEL=chrome RIVER_LAP=1 RIVER_DRAG=both node tests/integration/snow-park.mjs. Bổ sung kéo hai trục đồng thời và kiểm tra cả hai trục có chuyển động khi lặn và ngoi ở mỗi cua. Chrome hoàn thành 2.438 khung hình, không phát hiện tâm camera dưới nước vượt thành sông.
- Cua ngoài khi ngoi xoay tối đa 5,74°/khung, cua trong khi ngoi dịch tối đa 48,1 cm/khung. Ngay khi kết thúc ngoi ở cua trong, camera nhảy gần 2 m trong một khung ở độ cao y=0,58 m. Cần kiểm tra hệ số lùi camera khi góc kéo thấp và chuyển về góc bơi mặt nước. Lượt này chỉ thay đổi kiểm thử, git diff --check sạch.

## 21/12/2026 · Phase 63.3 · Xoay camera sát bờ trong sông lười · Hoàn thành cục bộ

- Thu dần khoảng cách camera theo hướng nhìn so với tiếp tuyến bờ trong, giữ kiểm tra giao với thành sông. Thêm kiểm thử xoay 360° từng bước 2° tại 96 vị trí, kiểm tra cả đoạn từ người bơi đến camera.
- Chrome RIVER_LAP=1 RIVER_DRAG=1 hoàn tất một vòng 2.438 khung hình, lặn và ngoi ở cả hai cua trong khi kéo ngang. Không ghi nhận tâm camera dưới nước vượt thành. Ở cua trong, mức thay đổi khoảng cách ngang lớn nhất mỗi khung khi lặn/ngoi giảm từ 60,9/40,3 cm xuống 4,5/9,0 cm. Góc xoay sau khi trừ thao tác kéo giảm từ 4,41°/3,78° xuống 1,27°/1,14°.
- Node aqua và dive-view đạt 17/17, build đạt với cảnh báo kích thước gói, git diff --check sạch. Chưa thử kéo dọc trên Chrome hay cảm ứng điện thoại thật.

## 21/12/2026 · Phase 63.3 · Kéo xoay khi lặn và ngoi ở hai cua · Còn giật ở cua trong

- CHROME_CHANNEL=chrome RIVER_LAP=1 RIVER_DRAG=1 node tests/integration/snow-park.mjs. Giữ chuột và mô phỏng pointermove ngang trên canvas, bơi liên tục 360°, hai lần lặn và tự ngoi. Không thấy tâm camera dưới nước vượt thành sông trong 2.437 khung hình. git diff --check sạch.
- Sau khi trừ góc kéo ngang, góc đổi lớn nhất mỗi khung lúc lặn/ngoi ở cua ngoài là 1,27°/1,22°, cua trong 4,41°/3,78°. Ở cua trong ngay trước khi ngoi, camera dịch 66,1 cm, khoảng cách ngang tới người bơi thay đổi 60,9 cm. Khi ngoi, khoảng cách thay đổi tối đa 40,3 cm. Cần làm mượt việc thu và duỗi camera khi xoay sát bờ trong. Lượt này bổ sung phép đo, chưa thay đổi camera hay thử kéo dọc.

## 21/12/2026 · Phase 63.3 · Làm mượt camera khi ngoi ở cua sông lười · Hoàn thành cục bộ

- Giữ độ sâu lúc bắt đầu ngoi để nâng camera theo thời gian, rồi lùi dần khi đã vượt mặt nước. Tinh chỉnh điểm giới hạn camera sát thành bằng tìm kiếm nhị phân.
- Chrome RIVER_LAP chạy hai vòng, mỗi vòng 2.438 khung hình, lặn và ngoi ở hai cua. Không ghi nhận tâm camera dưới nước xuyên bờ. Vòng đo riêng từng lần ngoi ghi 98 khung hình mỗi cua. Cực đại mỗi khung ở cua ngoài 11,2 cm và 1,15°, cua trong 10,0 cm và 1,16°. Bước lớn nhất toàn vòng 29,1 cm ở lúc xuất phát.
- Node aqua và dive-view đạt 16/16. Build đạt, còn cảnh báo kích thước gói. git diff --check sạch. Chưa đo trên điện thoại thật hoặc khi vừa ngoi vừa kéo xoay camera.

## 21/12/2026 · Phase 63.3 · Bơi trọn vòng sông lười trên Chrome · Đã kiểm tra, còn chuyển góc nhanh

- Thêm CHROME_CHANNEL=chrome RIVER_LAP=1 node tests/integration/snow-park.mjs. Tự lái bằng đầu vào bơi, giữ hướng camera cố định, không đặt lại nhân vật giữa vòng. Lặn hai lần và tự ngoi ở hai cua khi độ sâu tương đối giảm xuống 0,752 và 0,760.
- Chrome hoàn tất 360° trong 2.437 khung hình lấy mẫu. Không ghi nhận tâm camera ra ngoài thành sông khi ở dưới nước. Dịch chuyển lớn nhất 0,433 m giữa hai khung tại cua ngoài, góc đổi lớn nhất 6,02° tại cua trong khi ngoi. Có thể thấy khựng khi nâng máy. Chưa phân tách ảnh hưởng của thời gian khung hình và chuyển động camera. Chưa thay đổi camera trong lượt kiểm tra này. git diff --check sạch.

## 21/12/2026 · Phase 63.3 · Góc máy khi ngoi sát bờ sông lười · Hoàn thành cục bộ

- Nâng dần camera theo độ nông và khoảng trống phía sau người bơi. Khi máy vượt mặt nước, chuyển sang cảnh trên mặt sông. Giữ góc lặn khi còn đủ chỗ.
- Chrome RIVER_DIVE kiểm tra 132 mẫu ở hai bờ, thêm kiểm tra thả người bơi theo dòng đến khi ngoi xong. Đã xem ảnh lúc ngoi và sau khi ngoi ở cả hai bờ. Node aqua và dive-view đạt 15/15, build đạt (cảnh báo gói lớn), git diff --check sạch. Chưa thử điện thoại thật.

## 21/12/2026 · Phase 63.3 · Kiểm tra camera sông lười trên Chrome · Đạt

- Thêm RIVER_DIVE vào tests/integration/snow-park.mjs. Lặn bằng Enter giữa dòng, sau đó cố định tư thế ở bờ trong và ngoài cách mép 99 cm và 54 cm để mô phỏng lặn và ngoi ở vùng nông.
- CHROME_CHANNEL=chrome RIVER_DIVE=1 node tests/integration/snow-park.mjs đạt 132 mẫu (32 góc và điểm khép vòng mỗi vị trí). Camera dưới mặt nước, nằm trong hai thành sông. Đã xem bốn ảnh. Chưa thử trên điện thoại thật hoặc bơi tự do toàn vòng.

## 21/12/2026 · Phase 63.3 và 63.6 · Camera lặn và cảnh dưới nước · Hoàn thành cục bộ

- Camera xuống theo người lặn, thu khoảng cách khi xoay sát thành hồ và hai bờ sông lười, trở lên khi ngoi thở. Hồ có đáy lát gạch, hồ sáu làn có vạch và phao.
- Ba đảo có đáy cát, san hô, đàn cá bơi theo tuyến riêng, rùa biển và cá đuối. Tia nắng và vệt sáng chuyển động theo sóng.
- Chrome AQUA và ISLAND đã đạt ở lượt trước, đã xem ảnh hồ và rạn. Node đạt 1.073/1.073. Sau khi chỉnh khoảng cách sát bờ đã chạy riêng dive-view đạt 2/2 với hai vị trí bổ sung, build đạt (cảnh báo gói lớn), git diff --check sạch.
- Đã kiểm tra lại Chrome ở mục trên. Chưa đo FPS trên điện thoại thật hay triển khai máy chủ.

## 21/12/2026 · Mở rộng Phase 63.3 và 63.6 · Bơi lặn · Hoàn thành cục bộ

- [Công viên nước Hồ Sen](docs/winter/README.md#công-viên-nước-hồ-sen) có thao tác nhảy từ mép hồ, lặn và ngoi lên bằng Enter hoặc nút cảm ứng. Tự ngoi sau 6 giây hay khi tới nước nông. Bơi về thành hồ để tự trèo lên. Có kiểm tra vật cản, chuyển tư thế, nước bắn, bóng người và bọt khí.
- Bốn NPC ở hồ sáu làn thực hiện cả chuỗi theo lượt. Tại bãi biển trên đảo có lặn, ngoi thở và bờ thoải. Hồ nuôi và bể cá heo vẫn có rào chắn.
- Build đạt, còn cảnh báo kích thước gói. Node 1.071/1.071 đạt, gồm 12 kiểm thử công viên nước. Chrome AQUA đạt cả chuỗi nhảy, lặn, ngoi thở, trèo bờ, vé và trượt nước. git diff --check đạt.
- Không thêm SQL. Chưa thử trên điện thoại thật, nghe âm thanh trên loa thực hay triển khai máy chủ.

## 21/12/2026 · Phase 63.12 mở rộng · Safari Hồ Sen · Hoàn thành cục bộ

- [Safari sau hồ cá heo](docs/winter/README.md#safari-phía-sau-hồ-cá-heo) thêm 8 loài trên cạn và ven nước, 2 loài biển, 10 sinh cảnh rộng 39 × 25 m. Bổ sung cây, đá, mặt đất riêng cho 8 khu ban đầu. Tìm theo tên loài trên bản đồ để đến quầy 27.
- Lối đi nối khán đài qua hai hồ nuôi đến bể sứa và cá đuôi gai. Hà mã và cá sấu di chuyển giữa bờ và nước, đổi tư thế, tạo gợn và nước bắn. Người chơi quan sát sau rào, bơi tại công viên nước hoặc vùng biển cho phép.
- Build đạt, còn cảnh báo kích thước gói. Node 1.066/1.066 đạt, sau khi hạ nền bờ thêm kiểm thử mặt nước 3D và chạy lại 9/9 bài vườn thú cùng build. Chrome thử đi sát hồ và kiểm tra ảnh 10 khu. git diff --check đạt.
- Không thêm SQL. Chưa đo FPS điện thoại thật hay triển khai máy chủ. Hai liên kết cũ docs/phase-61.9 vẫn thiếu ảnh.

## 21/12/2026 · Mở rộng Phase 63.12 · Hoàn thành cục bộ

- [Vườn thú và thủy cung](docs/winter/README.md#vườn-thú-và-thủy-cung) có 8 máng và 2 máy thả thức ăn. Người chơi dùng Enter hoặc nút cảm ứng, NPC cho ăn định kỳ. Lượt cho ăn kéo dài 7 giây, không tính thêm phí.
- Hai khán đài, mỗi bên bốn hàng. Enter để ngồi hoặc đứng. Hiệu lệnh huấn luyện viên, hai cá heo nhảy vòng và đẩy bóng luân phiên, khán giả vỗ tay kèm âm thanh tổng hợp theo khoảng cách.
- Build đạt, còn cảnh báo kích thước gói. Node đạt 1.063/1.063. Sau chỉnh hình hươu và âm thanh, chạy lại 30/30 kiểm thử liên quan và build đạt. Chrome thử mua vé, cho hươu và cá ăn, ngồi xem cả hai tiết mục rồi đứng dậy. git diff --check đạt.
- Không thêm SQL. Chưa nghe thử âm thanh trên loa thực, chưa thử điện thoại thật hoặc triển khai máy chủ.

## 21/12/2026 · Phase 63.12 · Hoàn thành cục bộ

- [Vườn thú và thủy cung](docs/winter/README.md#vườn-thú-và-thủy-cung) phía tây công viên nước. Quầy 27 có GPS, người chơi và NPC xếp hàng, mua và soát vé. Vé lẻ 10.000 ₫ hoặc dùng vé công viên 300.000 ₫.
- Tám khu động vật, hành lang kính giữa hai bể, khán đài và hai cá heo diễn theo giờ game lúc 9h, 12h, 15h, 18h và 21h. Điều chỉnh camera và giới hạn số mô hình theo khoảng cách.
- Build đạt, còn cảnh báo kích thước gói. Node đạt 1.060/1.060, PGlite kiểm tra thanh toán, vị trí và gửi lại giao dịch. Chrome thử mua vé, đi qua cổng và kiểm tra ảnh ở các điểm tham quan. Sau chỉnh đường NPC qua cổng, chạy lại 27/27 kiểm thử liên quan đạt.
- Chưa triển khai lên máy chủ hoặc đo trên điện thoại thật. Cần chạy [migration 078](supabase/migrations/202612210078_wildlife.sql) sau 077 cho tài khoản online. Kiểm tra tài liệu còn hai liên kết ảnh cũ tới thư mục docs/phase-61.9 bị thiếu.

## 21/12/2026 · Hoàn thành Phase 63.11 · Việt Nam Life và GPS công viên

- Đồng bộ tên Việt Nam Life trên sảnh, tiêu đề, thông tin tìm kiếm và cài đặt, điện thoại trong game, biển hiệu và 16 ảnh chia sẻ. Biển xe mặc định dùng VNL. Giữ khóa lưu, biển số cá nhân, tên miền và lịch sử phát hành. [Migration 077](supabase/migrations/202612210077_viet_nam_life.sql) đổi tên trong thông báo lỗi đăng ký sau 062. Đã thử trên PGlite, chưa chạy trên máy chủ thật hoặc đổi tên ứng dụng bên ngoài.
- [Bản đồ công viên](docs/winter/README.md#bản-đồ-công-viên) từ Esc hoặc M. Bảy khu, 24 trò, ga cáp treo và quầy vé trọn gói. Tìm không dấu, chọn ghim, chỉ đường tới lối vào bằng xe rồi đi bộ đến hàng chờ. Biển số quầy và mũi tên trong cảnh 3D.
- 1.058/1.058 kiểm thử Node đạt, gồm kiểm tra 26 quầy và đường đi tránh công trình, hồ bơi. Chrome thử menu Esc, bản đồ M, tìm Bão tím, chọn cáp treo ở khung 390 × 844, đặt xe ở cổng, xuống xe và đặt nhân vật cạnh quầy 12 để thử xếp hàng. Build đạt với cảnh báo gói lớn, PGlite, git diff --check và kiểm tra liên kết nội bộ đạt. Còn thử trên điện thoại thật và đi hết các tuyến trong game.

## 21/12/2026 · Hoàn thành Phase 63.10 · Hiệu năng đêm hội

- Chia cảnh ven biển thành các vùng, giảm lưới biển và độ chi tiết cáp ở mức thấp. Cập nhật vùng bao của nhóm NPC di động, chỉ gửi dữ liệu các vị trí đang dùng. Giảm xử lý trò chơi ở xa, tính sẵn hướng tia và giảm số hạt pháo ở xa. Giữ 24 khán giả tại điểm xem. Tránh lặp lệnh âm lượng và chừa khoảng cho tiếng sấm khi trùng tiếng pháo.
- [Đo Chrome](docs/winter/README.md#đo-hiệu-năng-đêm-hội) ở cao trào với trang trí Giáng sinh. Bãi San Hô giảm từ 420.436 còn 278.328 tam giác, lệnh vẽ 344 → 349. Quảng trường giảm từ 576.719 còn 416.966 tam giác, lệnh vẽ 271 → 265. Trung vị cả hai vẫn 16,7 ms, P95 từ 16,7 lên 16,8 ms. Đây là giảm tải dựng hình, chưa ghi nhận tăng FPS trên máy đo.
- 1.057/1.057 kiểm thử Node đạt. Chrome kiểm tra cả hai góc nhìn và lệnh âm lượng khi dừng, phát lại và tắt tiếng. Build đạt với cảnh báo gói lớn, git diff --check và liên kết Markdown nội bộ đạt. Không có SQL mới. Còn đo trên điện thoại thật khi chơi lâu và nghe thử loa thiết bị.

## 21/12/2026 · Hoàn thành Phase 63.8 và 63.9 · Đêm hội Hồ Sen

- 63.8 thêm [lễ hội pháo hoa](docs/winter/README.md#lễ-hội-pháo-hoa) từ 19h30 đến 23h. Ba suất lúc 20h, 21h, 22h theo giờ game, 8 điểm bắn, đèn màu, vệt sáng trên biển, tiếng nổ trễ theo khoảng cách. Có điều chỉnh khung hình và chế độ giảm chuyển động.
- 63.9 thêm gia đình chơi bóng và nhóm bạn chụp ảnh từ 8h tại Quảng trường Ánh Sao và ba đảo. Mỗi nơi có tối đa 8 nhóm, 24 khán giả đến xem, giơ điện thoại, vẫy que sáng và tản đi. Không cần SQL mới.
- 1.055/1.055 kiểm thử Node đạt. Chrome dùng hồ sơ khách, đặt giờ và vị trí để xem ảnh ban ngày và pháo hoa từ bãi San Hô, quảng trường, du thuyền và cabin. Build đạt với cảnh báo gói lớn. git diff --check và liên kết Markdown nội bộ đạt. Chưa đo FPS điện thoại thật hoặc nghe thử âm thanh trên thiết bị.
- Tiếp theo 63.10 tối ưu đồ họa, âm thanh và FPS.

## 21/12/2026 · Hoàn thành Phase 63.6 và 63.7 · Du lịch Vịnh Ngọc

- 63.6 thêm đảo San Hô, Hải Âu, Ngọc Trai với cầu gỗ, cảnh quan riêng, bãi tắm, phao giới hạn, du khách đi bộ và bơi. Ba bến du thuyền có NPC xếp hàng, bán vé, soát vé, lên xuống tàu. Tạm đặt 30.000 ₫ mỗi chặng, không dùng vé trọn gói. Online cần [migration 076](supabase/migrations/202612210076_island_yachts.sql) sau 075. Chưa áp dụng lên máy chủ thật.
- 63.7 nối tuyến Hồ Sen với ba ga đảo. [Hướng dẫn xuống ga và đi tàu](docs/winter/README.md#tham-quan-ba-đảo). Vé cáp treo 50.000 ₫ giữ quyền lên lại trong phiên đến khi trở về Hồ Sen. Camera góc nhìn thứ nhất khi ngồi tàu hoặc cabin.
- 1.052/1.052 kiểm thử Node đạt, gồm cả ba tuyến tàu và đường về. PGlite đạt, kiểm tra migration chạy lại, giá vé, sai quầy và từ chối vé trọn gói. Chrome hồ sơ khách đặt nhân vật trên cabin trước ga San Hô, thử xuống ga, đặt gần bờ để đi bộ xuống nước, đặt trước quầy để xếp hàng mua vé, tua thời gian đến Hải Âu và về Hồ Sen. Sau đó chỉnh biển ga và ẩn cụm đảo khi ở xa. Build đạt, còn cảnh báo gói lớn. git diff --check và liên kết Markdown nội bộ đạt. Chưa đo FPS trên điện thoại thật.
- Tiếp theo 63.8 pháo hoa và lễ hội ban đêm.

## 21/12/2026 · Hoàn thành Phase 63.4 và 63.5 · Phố ẩm thực và Sen Retreat

- 63.4 thêm Bếp Sen, Bến Cá, Vườn Trà, 6 món, khách ngồi ăn, đầu bếp, nhân viên đưa món và hồi thể lực. 63.5 thêm sảnh lễ tân, phòng 101, 102 và villa Cọ vàng. Nhận chìa khóa theo phiên, tự mở cửa đúng phòng, ngủ đến 6h sáng kế tiếp và trả phòng. [Hướng dẫn và giá](docs/winter/README.md#phố-ẩm-thực-và-sen-retreat).
- GPS ở Esc và bản đồ M. Vạch sang đường từ Quảng trường Ánh Sao giữ vé trọn gói. Online cần [migration 075](supabase/migrations/202612210075_sen_resort.sql) sau 074. Chưa chạy trên máy chủ thật.
- 1.049/1.049 kiểm thử Node đạt. SQL trên PGlite kiểm tra cả 9 lựa chọn, sai vị trí và gửi lại giao dịch. Chrome dùng hồ sơ khách, đặt nhân vật tại Bếp Sen, quầy lễ tân và trước phòng 101, gọi cơm, thuê phòng, đi bộ qua cửa, ngủ, trả phòng và kiểm tra số dư. Build đạt với cảnh báo gói lớn, liên kết Markdown nội bộ và git diff --check đạt. Chưa thử điện thoại thật.
- Tiếp theo 63.6 đảo du lịch, bãi biển và du thuyền.

## 21/12/2026 · Phase 63.3 · Hoàn thành công viên nước Hồ Sen

- [Hướng dẫn](docs/winter/README.md#công-viên-nước-hồ-sen). Mở khu 52 × 211 m phía nam Quảng trường Ánh Sao. Hồ sáu làn, hồ tạo sóng và sông lười quanh đảo mở tự do. Người chơi tự lội, bơi, lên bờ hoặc thả trôi trên phao. Có hiệu ứng nước, âm thanh, NPC bơi, đi phao, xếp hàng và trượt nước.
- Bốn máng Lốc xanh, Tia nắng, Dải lụa và Bão tím cao 9–15 m dùng vé 10.000 ₫/lượt hoặc vé trọn gói 300.000 ₫ cho 24 trò. Tài khoản online cần [migration 074](supabase/migrations/202612210074_aqua_slides.sql) sau 073. Chỉ chạy thử trên PGlite.
- 1.041/1.041 kiểm thử Node đạt, gồm 8 bài mới về nước, quỹ đạo NPC, cả bốn máng và vé. SQL, build, liên kết Markdown nội bộ và git diff --check đạt. Chrome thử hồ và sông tại các điểm đặt sẵn, xếp hàng mua vé Tia nắng, tua đến đoạn trượt và tiếp nước, bơi bằng W lên bờ. Chưa kiểm tra trên điện thoại thật. Vite còn cảnh báo gói lớn.
- Tiếp theo 63.4 nhà hàng, quán ăn và NPC phục vụ.

## 21/12/2026 · Phase 63.2 · Hoàn thành 10 trò trên Đại lộ Hồ Sen

- [Danh sách và cách chơi](docs/winter/README.md#đại-lộ-hồ-sen). Mỗi khu có hai trò, thay tiểu cảnh tạm bằng mô hình chuyển động, quầy vé, hàng chờ NPC, nhân viên bán vé, soát vé, vận hành và kiểm tra dây. Dùng chung chuyển động ghế với góc nhìn thứ nhất 360°. Vé 10.000 ₫/lượt hoặc 300.000 ₫ cho 20 trò trong lần ghé, cáp treo bán riêng.
- Online cần [migration 073](supabase/migrations/202612210073_lotus_rides.sql) sau 072. Đã thử trên PGlite với cả 10 tọa độ đúng và sai, chưa chạy trên máy chủ thật.
- 1.033/1.033 bài Node và 95/95 bài công viên đạt. SQL, build, liên kết Markdown nội bộ và git diff --check đạt. Build còn cảnh báo gói lớn. Chrome tua từng giai đoạn của 20 trò sau soát vé, thử kéo chuột trên vòng quay và Tháp đền cổ. Thử cả hàng chờ và mua vé khách ở Kỳ lân diệu kỳ. Chưa đo trên điện thoại thật.
- Tiếp theo 63.3 công viên nước và hồ bơi.

## 21/12/2026 · Phase 63.1 · Hoàn thành quy hoạch mở rộng Hồ Sen

- [Đại lộ Hồ Sen](docs/winter/README.md#đại-lộ-hồ-sen) nối phía nam sân tuyết với 5 khu rộng tổng cộng 14.880 m² chưa tính lối nối. Bố trí 10 lô 18 × 24 m, cổng chủ đề, tiểu cảnh, vườn, ghế nghỉ, đèn, NPC và tên khu trên bản đồ M. Giữ cổng chính, GPS, trò cũ, cáp treo và hiệu lực vé trọn gói trong khu mở rộng.
- Kiểm tra 992/992 bài Node đạt. Soát vật cản trên 6 hạt giống. Kiểm thử mặt bằng kiểm tra mỗi mét dọc tuyến và vị trí 10 lô. Chrome AVENUE kiểm tra 6 điểm ban ngày và buổi tối bằng cách đặt nhân vật tại từng điểm với vé giả lập. Build đạt với cảnh báo gói lớn, git diff --check đạt. Chưa đo trên điện thoại thật. Không cần SQL mới.
- Tiếp theo 63.2 thay tiểu cảnh tạm trong 10 lô bằng trò chơi mới, cập nhật vùng va chạm và hàng chờ tương ứng.

## 21/12/2026 · Hồ Sen trước Phase 63.1 · Trải nghiệm 10 trò hiện có và dọn tài liệu

- Đã ghi [lộ trình 63.1–63.10](Vietnam-Driving-Online-Master-Plan.md). Phần này nâng cấp 10 trò đang có. Việc bổ sung 10 trò mới thuộc 63.2.
- [Cách chơi](docs/winter/README.md). Bước lên, chuyển sang góc nhìn thứ nhất, kéo nhìn 360°, nhấp đúp để đặt lại. Nhân viên kiểm tra khóa dây hoặc giày trượt trước khi khởi hành. Thêm 4 giây cuối lượt để dừng, mở khóa và bước xuống. Giữ Enter để rời sớm. Không cần migration mới.
- Dọn 474 ảnh, 6 bản âm thanh nghe thử và 10 tài liệu cũ hoặc trùng nội dung, khoảng 153 MB. Giữ đầu vào thẻ chia sẻ, dữ liệu kiểm thử, SQL, nguồn và giấy phép. Chuyển đầu ra ảnh kiểm thử và mẫu động cơ sang thư mục test-results được Git bỏ qua.
- Kiểm tra 991/991 bài Node, 53/53 bài công viên, SQL, liên kết Markdown nội bộ, git diff --check và build đạt. Vite còn cảnh báo gói lớn. Chrome chế độ SEATS tua qua 10 trò sau soát vé, kiểm tra kéo chuột trên vòng quay. Chưa thử trên điện thoại thật hoặc chơi đủ thời lượng từng lượt.
- Tiếp theo là 63.1 quy hoạch mở rộng công viên.

## 21/12/2026 · Phase cáp treo Vịnh Ngọc · Ngồi trong cabin và cửa tự động

- Camera từ ghế giữa, có hành khách hai bên, cửa kính toàn cảnh và ghế đệm. Kéo chuột trái hoặc vuốt để nhìn quanh 360°, cuộn để thu phóng, nhấp đúp để nhìn thẳng lại. Trở về góc nhìn thứ ba khi xuống cabin.
- Cabin dừng 10 giây tại ga, mở cửa trượt đôi, trả khách trong 5 giây đầu rồi đón khách trong 5 giây tiếp. Nhân vật đi theo dốc lên xuống, cửa đóng trước khi khởi hành. Giữ chuyến cách nhau 24 giây, một vòng 192 giây và giá vé cũ. Không thêm SQL.
- npm test đạt 990/990, trong đó 52 kiểm thử công viên. Build đạt với cảnh báo gói lớn, git diff --check đạt. Chrome kiểm tra mua vé, cửa ga, kéo nhìn ra sau, nhấp đúp, nhìn qua kính và về ga bằng cách tua đồng hồ giữa các chặng. [Cách chơi](docs/winter/README.md). Chưa thử trên điện thoại thật.

## 21/12/2026 · Phase mở rộng Hồ Sen · Cổng chính, 10 trò và cáp treo Vịnh Ngọc

- Thêm vòng quay Ánh Dương, thuyền hải tặc, phi đội tầng mây, tách trà xoay và khinh khí cầu. Cổng chính có quầy trọn gói, nhân viên và hàng chờ. Giá 10.000 ₫/lượt hoặc 300.000 ₫ cho 10 trò trong một lần ghé.
- [Cáp treo Vịnh Ngọc](docs/winter/README.md) có vé riêng, tạm tính 50.000 ₫/vòng. 8 cabin, cách nhau 24 giây. Mỗi vòng 2,35 km trong 3 phút 12 giây, đi qua phố, bến phà, cao tốc, bờ biển, đảo đá, hải đăng và về ga. Vé trọn gói vẫn còn sau khi xuống cabin.
- Online cần [migration 072](supabase/migrations/202612210072_sky_loop.sql) sau 071. Chưa áp dụng lên Supabase thật.
- 989/989 kiểm thử đạt, gồm 51 bài công viên. npm run test:db đạt trên PGlite, build đạt với cảnh báo gói lớn. Chrome đã mua trọn gói tại cổng, mua riêng cáp treo, kiểm tra các chặng bằng cách tua đồng hồ và xác nhận về ga. Kiểm tra vị trí chờ, quầy và điểm lên trò bằng clearForPlayer. git diff --check đạt. Chưa đo FPS trên điện thoại thật hoặc chơi thủ công cả 5 trò mới.

## 21/12/2026 · Phase bổ sung · Xe đi lễ và vé trọn gói Hồ Sen

- Cả 10 nhà thờ đón xe từ hồi chuông trước lễ 18 phút trong game. Ngày thường 18h có 12 giáo dân. Chúa nhật 16h, 18h, 20h có 24 người mỗi lễ, gồm 2 tài xế ô tô và 2 người lái xe máy. Người dự lễ trước ra lấy xe, nhường đường ở sân chung. Giữ lịch phụng vụ đặc biệt.
- Giá mới thay mức 5.000 ₫ bên dưới. Vé lẻ 10.000 ₫ mỗi lượt, trọn gói 300.000 ₫ cho cả 5 trò đến khi ra khỏi công viên hoặc kết thúc phiên. Online cần [migration 071](supabase/migrations/202612210071_park_pass.sql) sau 070. Chưa áp dụng trên Supabase thật.
- npm test đạt 963/963, kiểm tra lại 154 bài nhà thờ và vé sau chỉnh sửa cuối. npm run test:db đạt trên PGlite, Chrome mua vé trọn gói và lên tàu lượn thành công, build đạt với cảnh báo gói lớn, git diff --check đạt. Chưa đo FPS trên điện thoại thật.

## 21/12/2026 · Phase bổ sung · Vé công viên và chuông báo lễ

- Công viên Hồ Sen có hàng chờ chung với NPC. Xác nhận mua vé 5.000 ₫ tại quầy, đưa tiền, nhận vé, qua nhân viên soát vé và lên một lượt. [Cách chơi](docs/winter/README.md). Khách lưu cục bộ, tài khoản online cần chạy [migration 070](supabase/migrations/202612210070_winter_tickets.sql) sau 069. Chưa áp dụng lên Supabase thật.
- 10 nhà thờ dùng [chuông Aldeboarn](public/audio/credits.html) của Hansmuller, CC BY-SA 4.0. Chúa nhật 16h, 18h, 20h. Ngày thường 18h. Giữ lịch đặc biệt 24/12 và Tam Nhật Vượt Qua. Hai lễ đầu Chúa nhật rút gọn theo tốc độ đồng hồ game, giữ tốc độ giọng đọc.
- 952 kiểm thử đạt, npm run test:db đạt trên PGlite, build đạt với cảnh báo gói lớn, git diff --check đạt. Chrome đã kiểm tra luồng mua vé cả 5 trò và góc quay giao dịch tàu lượn. Chrome đã kiểm tra chuông báo lễ và chuông nửa đêm tại Ánh Sao, An Bình và Thiên Ân. Chưa đo trên điện thoại thật.

## 21/12/2026 · Phase bổ sung · Khách và nhân viên công viên tuyết Hồ Sen

- Đã triển khai cục bộ. 70 khách luân phiên qua 5 quầy vé và 5 trò, 5 người trượt băng, 5 nhân viên bán vé và 5 nhân viên vận hành. Khách lên đúng chuyến, chừa ghế người chơi, xuống khi về ga. Không thu phí người chơi.
- [Cách chơi](docs/winter/README.md). Chrome kiểm tra GPS, quầy vé và lên xuống đủ 5 trò. npm test đạt 936/936, build thành công với cảnh báo kích thước gói, git diff --check đạt.
- Khách theo lịch và lối đi định sẵn. Còn đo FPS trên điện thoại thật và kiểm tra tránh người chơi khi chắn lối.

## 21/12/2026 · Phase bổ sung · Gió, tuyết, công viên Hồ Sen và tự lái GPS

- Đã triển khai cục bộ. Tăng chuyển động cây và cỏ theo gió, thêm tán cây và hoa lay động ở công viên. Tuyết trôi theo gió, mật độ theo chất lượng hình ảnh. Chế độ Theo mùa dùng lịch game từ 1/12 đến hết 6/1 khi bật trang trí.
- [Công viên tuyết Hồ Sen](docs/winter/README.md) rộng 74 × 126 m. Có GPS, tàu hỏa, tàu lượn, tháp rơi, đu quay dây văng, trượt tuyết và nhặt sao. Enter để tham gia hoặc rời trò.
- Tự lái GPS theo từng chặng cho xe trong chế độ một người, gồm cả điểm đón và giao đơn. Có thể tiếp quản bằng nút, ga, phanh hoặc đánh lái. Người chơi xác nhận giao dịch.
- npm test đạt 925/925. npm run build đạt với cảnh báo gói lớn. git diff --check đạt. Chrome kiểm tra menu GPS, phanh tiếp quản, tuyết ban ngày và đêm, lên xuống cả 5 trò. Mô phỏng tuyến sân tuyết, ô đón taxi và giao bưu kiện đạt.
- Còn kiểm tra FPS điện thoại thật và thêm tình huống giao thông phức tạp. Tự lái có thể cần người chơi xử lý vật cản hoặc chỉnh vị trí đỗ. Không thay đổi SQL.

## 21/12/2026 · Phase 62.3 · Kiến trúc và ánh sáng tại 10 nhà thờ

- Đã triển khai cục bộ. Thêm gờ cửa, chi tiết mái, vân đá, ngói và gỗ. Chiếu hoa văn kính màu lên ghế và sàn theo giờ và thời tiết.
- 292 kiểm thử đạt. Build đạt với cảnh báo gói lớn. Git diff --check đạt. Chrome chụp 40 ảnh ở 10 giáo xứ.
- Ánh sáng mô phỏng trên nội thất tĩnh, chưa tính bóng che của từng vật thể. Còn đo FPS trên điện thoại thật ở phase 62.10.

## 21/12/2026 · Phase 62.1 và 62.2 · Chỉnh gương mặt Thánh Gia

- Dựng lại gương mặt Đức Maria, Thánh Giuse và Chúa Hài Đồng trong máng cỏ, chỉnh ánh nhìn, tóc, râu, khăn và tư thế cúi đầu. Cập nhật các tượng trong cung thánh và Đức Mẹ Lộ Đức ở 10 giáo xứ. [Ảnh và nguồn tham khảo](docs/phase-62.2/README.md).
- 291 kiểm thử đạt, build đạt với cảnh báo kích thước gói, git diff --check đạt. Chrome đã chụp đủ 10 cung thánh và 10 hang đá ngày và đêm. Hai tiến trình kiểm thử không tự thoát sau khi chụp, đã dừng và kiểm tra cổng 5651, 5653 được giải phóng. Chưa đo hiệu năng trên điện thoại thật.

## 21/12/2026 · Phase 62.2 · Hang đá Đức Mẹ tại 10 giáo xứ

- Đã triển khai cục bộ. Núi đá có vân, rêu, dây leo, lá, thác nhỏ và gợn nước. Tạo dáng riêng theo giáo xứ, giữ lối thắp nến và quỳ. Ban đêm có ánh xanh và vàng trên đá, đèn rủ theo cài đặt Giáng sinh. Chế độ giảm chuyển động giữ nước và độ sáng đèn dây đứng yên.
- Cảnh Giáng sinh dưới chân tượng Đức Mẹ có Chúa Hài Đồng trên máng rơm, Thánh Giuse, Đức Maria, bò, lừa và hai con chiên. Hiện khi bật trang trí Giáng sinh.
- 288 kiểm thử đạt. Chrome cấu hình thấp kiểm tra 10 cảnh ngày và đêm, thời gian hoạt ảnh nước, chuyển chế độ đèn và lỗi WebGL. Build đạt với cảnh báo kích thước gói, git diff --check đạt. [Ảnh và hướng dẫn](docs/phase-62.2/README.md).
- Chưa đo trên điện thoại thật. Tiếp theo là 62.3 về vật liệu kiến trúc.

## 21/12/2026 · Phase 62.1 · Tượng tại 10 giáo xứ

- Đã triển khai cục bộ. Chỉnh hình thể và chi tiết tượng Chúa Giêsu chịu đóng đinh, dựng Đức Mẹ Lộ Đức với chuỗi Mân Côi ở hang đá. Thêm Thánh Giuse và Thánh Phêrô hai bên cung thánh, dịch cây thông để tránh che tượng. [Ảnh và nguồn tham khảo](docs/phase-62.1/README.md).
- 278 kiểm thử đạt, build đạt với cảnh báo kích thước gói, git diff --check đạt. Chrome kiểm tra 10 cung thánh và cận cảnh bốn tượng tại Ánh Sao. Chưa đo lại FPS trên điện thoại thật.
- Tiếp theo là 62.2 về hang đá và cảnh quan.

## 21/12/2026 · Phase 61.10 · Tối ưu cảnh đêm và hang đá ở 10 giáo xứ

- Đã triển khai cục bộ. Giảm chi tiết hình học, số nguồn sáng động, tần suất cập nhật hoạt ảnh từ xa và mật độ tia nước ở cấu hình thấp. Giữ lịch lễ và số giáo dân. Dựng núi đá hai tầng, tượng Đức Mẹ trên cao, chữ Ave Maria, máng cỏ, cây quấn đèn và hàng rào theo ảnh tham khảo.
- 275 kiểm thử đạt, build đạt với cảnh báo kích thước gói, git diff --check đạt. Chrome kiểm tra 10 hang đá và đo lễ Giáng sinh 844 × 390 trên Mac. Giảm 18.1% số tam giác trung bình mỗi khung hình. FPS sau tối ưu từ 59.2 đến 60, trước tối ưu khoảng 60. Số lượt vẽ tăng 3 mỗi khung hình. [Bảng đo và ảnh](docs/phase-61.10/README.md).
- Còn đo FPS, RAM, nhiệt độ và tải tài nguyên trên điện thoại thật khi có thiết bị kết nối.

## 21/12/2026 · Phase 61.9 · Kỷ vật, nhật ký và hang đá Đức Mẹ

- Đã triển khai cục bộ cho 10 giáo xứ. Kệ trong nhà đi bộ và phòng khách 3D tự bày tối đa 40 món đã mua. Điện thoại → Túi đồ → Nhật ký giáo xứ lưu 200 sự kiện gần nhất mỗi nơi theo tài khoản trên trình duyệt, ghi khi nến sáng và một lần mỗi buổi tham dự. Nghi thức Thương Khó ghi riêng.
- Hang đá tại sân sau, biển chỉ đường, 8 giáo dân theo lượt thắp nến, đi bộ và quỳ. [Kịch bản kiểm tra hang đá](tests/integration/grotto.mjs).
- 260 kiểm thử đạt, Chrome kiểm tra 10 hang đá và kệ đủ quà với camera cố định, build đạt có cảnh báo kích thước gói, git diff --check đạt. Chưa đo trên điện thoại thật. Nhật ký chưa đồng bộ giữa thiết bị. Không cần SQL mới.

## 21/12/2026 · Phase 61.8 · Sân vườn 10 giáo xứ

- Enter để ngồi và đứng dậy trên 240 ghế đá, giữ vị trí đứng và tách biệt ghế dự lễ. Cải tạo bồn hoa, thêm gợn nước, thác tầng và đèn hồ, lá rơi, tán cây đung đưa, bồ câu kiếm ăn và bay tránh người. [Ảnh và hướng dẫn](docs/phase-61.8/README.md).
- Âm thanh tổng hợp theo khoảng cách, hướng hồ, giờ game và gió. Dùng kênh âm lượng môi trường hiện có. Giảm chi tiết ở mức đồ họa tiết kiệm.
- Đạt 256 kiểm thử thuộc 17 tệp liên quan. Chrome thử Enter ở cả 10 giáo xứ, chụp cảnh và kiểm tra tín hiệu Web Audio ngoại tuyến. npm run build đạt với cảnh báo kích thước gói. git diff --check sạch. Chưa thử điện thoại thật hoặc đánh giá âm thanh qua loa thực. Không cần SQL mới.

## 21/12/2026 · Phase 61.7 · Đưa đón trẻ tại 10 trường mầm non

- Hai ô tô và hai xe máy theo giờ học từ thứ Hai đến thứ Sáu. Xe vào ô, mở cửa ô tô, lên xuống xe, dắt con qua cổng, gặp cô trong lớp Mầm, Chồi, Lá và về bãi. Hai chiều có hành trình riêng, xe nhường người đi bộ và rời bãi lệch giờ. [Lịch và hình ảnh](docs/phase-61.7/README.md).
- Đạt 246 kiểm thử trong 16 tệp liên quan, gồm hai ca ở 10 trường, kiểm tra vị trí xe, tránh va chạm, chờ và đi tiếp. Chrome kiểm tra hình ảnh tại 10 trường. npm run build đạt với cảnh báo kích thước gói. git diff --check sạch. Không cần SQL mới.
- Phạm vi từ đường nội bộ trước trường tới lớp. Nếu bị chặn hết ca, mô phỏng chuyển theo lịch trường. Chưa thử điện thoại thật.

## 21/12/2026 · Phase 61.6 · Lịch phụng vụ ở 10 giáo xứ

- Thêm lịch theo giờ Việt Nam, chu kỳ Chúa nhật A/B/C, lễ vọng, các mùa, Tam nhật Vượt Qua, các lễ lớn và ngoại lệ Lễ Tro 2026. Hiện giờ tại cửa nhà thờ, thay màu lễ phục, vòng nến và nến Phục sinh. Thứ Sáu Tuần Thánh không có truyền phép.
- 21 đoạn tiếng Việt phỏng theo chủ đề, dùng chung theo mùa. [Ảnh, nguồn tham khảo và giới hạn](docs/phase-61.6/README.md). Chưa có bài đọc riêng từng ngày, toàn bộ nghi thức Tam nhật và mọi ngoại lệ địa phương.
- 235 kiểm thử thuộc 16 tệp đạt. Chrome chụp 10 giáo xứ, kiểm tra bảng lịch và giải mã 21 WAV. npm run build đạt với cảnh báo kích thước gói. git diff --check sạch. Chưa thử điện thoại thật. Không cần SQL mới.

## 21/12/2026 · Phase 61.5 · Sinh hoạt nhà mục vụ và nhà xứ ở 10 giáo xứ

- Bố trí nhân viên tiếp nhận, khách, giáo lý viên, học viên và các nhóm theo lịch tại 160 phòng trong 20 tòa nhà. Thêm động tác giơ tay, đọc sách, chơi đàn, làm bếp, ăn, cầu nguyện và dọn phòng. Giờ trực theo độ trễ từng giáo xứ. [Ảnh và lịch chi tiết](docs/phase-61.5/README.md).
- Đạt 221 kiểm thử thuộc 15 tệp liên quan. Chrome đi bộ lên cầu thang ở Ánh Sao, chụp lớp học tại 10 giáo xứ và các phòng mẫu. npm run build đạt với cảnh báo kích thước gói. git diff --check sạch. Không cần SQL mới.
- Lời thoại mới hiển thị bằng chữ. Nhân vật xuất hiện theo ca, chưa mô phỏng hành trình đến phòng, chưa có bản thu riêng và chưa thử trên điện thoại thật.

## 21/12/2026 · Phase 61.4 · Nhân vật tại 10 giáo xứ

- Mỗi nơi có linh mục, nữ tu và giáo dân trực sân với tên hư cấu, ngoại hình, trang phục và lịch theo giờ game. Thêm cử chỉ chào, cầu nguyện, tưới hoa và quét sân. Giữ lịch lễ và lối giữa.
- [Lịch và ảnh kiểm tra](docs/phase-61.4/README.md). 15 câu chào MP3 dùng hai giọng tổng hợp Nam Minh và Hoài My, âm lượng và hướng theo vị trí, khẩu hình theo tín hiệu tiếng nói. Dùng cài đặt giọng và phụ đề hiện có.
- Đạt 201 kiểm thử liên quan. Chrome chụp 10 giáo xứ và giải mã 15 MP3. npm run build đạt với cảnh báo kích thước gói. Không cần SQL mới.
- Chưa thử trên điện thoại thật. Lịch được mô phỏng trong vùng gần giáo xứ. Hoạt động theo từng phòng nhà mục vụ và nhà xứ thuộc Phase 61.5.

## 21/12/2026 · Phase 61.3 · Nghi thức Thánh lễ ở 10 giáo xứ · Bản rút gọn

- Thêm đoàn rước vào và ra, hai người giúp lễ, người đọc sách, đáp ca, Tin Mừng, dâng lễ, nâng bánh và chén riêng, ban phép lành. Giữ tương tác Hiệp lễ bằng Enter. Điều chỉnh vị trí hoa và đường đi quanh bàn thờ.
- Thêm ba đoạn giọng tổng hợp tiếng Việt với phụ đề và độ vang theo nhà thờ. Rút gọn số đoạn bài giảng để dành thời gian cho các nghi thức. [Ảnh và nguồn tham khảo](docs/phase-61.3/README.md).
- 190 kiểm thử liên quan đạt, kiểm tra Chrome với camera cố định ở 10 cung thánh, npm run build đạt với cảnh báo kích thước gói. Không cần SQL mới.
- Các lễ dùng chung ba đoạn phỏng theo lễ đêm Giáng sinh. Đáp ca dùng giọng đọc, chưa có bản hát riêng. Chưa kiểm tra trên điện thoại thật.

## 21/12/2026 · Phase 61.2 · Giáo dân đi xe dự lễ và tinh chỉnh tượng 61.1

- Cả 10 giáo xứ có hai ô tô và hai xe máy theo lịch lễ, còn hai ô cho người chơi. Giáo dân xuống xe, đi bộ vào ghế, quay lại xe sau lễ, lần lượt lùi ra và về đường nối. Xe dừng khi người chơi chắn đường.
- Chỉnh tượng Chúa Giêsu chịu đóng đinh ở 10 cung thánh, gồm nét mặt, mão gai, tay, vai và khăn. [Nguồn tham khảo và ảnh trong game](docs/phase-61.2/README.md).
- Đã đạt 179 kiểm thử thuộc 12 tệp liên quan, chạy Chrome chụp 10 cung thánh và kiểm tra xe ở Ánh Sao, npm run build đạt với cảnh báo kích thước gói, git diff --check sạch.
- Chưa mô phỏng đoạn từ nhà riêng đến đường nối. Chưa thử trên điện thoại thật. Không cần SQL mới cho lượt này.

## 21/12/2026 · Phase 61.1 · Tượng Chúa Giêsu chịu đóng đinh và nội thất 10 nhà thờ · Đã kiểm tra cục bộ

- Ghi lộ trình 61.1–61.10 vào Vietnam-Driving-Online-Master-Plan.md. Thay thánh giá vàng đơn giản sau bàn thờ bằng thánh giá gỗ với tượng Chúa Giêsu 3D, bảng INRI, khăn và hào quang. Dùng chung mẫu tượng, thay kích thước theo trần và tạo 10 nền riêng.
- Điều chỉnh bàn thờ, trần vòm, kính màu, hoa và thảm. Thêm 14 tranh minh họa tĩnh có số La Mã và chú thích tiếng Việt ở hai bên. [Ảnh chụp Chrome](docs/phase-61.1/README.md).
- 168/168 kiểm thử liên quan đạt. Chrome kiểm tra 10 cung thánh và góc cận cảnh tại Ánh Sao. Build và git diff --check đạt, còn cảnh báo gói lớn. Chưa đo lại FPS trên điện thoại thật. Không thêm SQL. Tiếp theo là 61.2 về giao thông và gửi xe khi dự lễ.

## 21/12/2026 · Phase 60.10 · Hiệu năng, camera, âm thanh và hoạt ảnh tại 10 giáo xứ · Đã kiểm tra cục bộ

- Ẩn ngoại cảnh và xe khi cả camera lẫn nhân vật ở trong nhà thờ đóng cửa. Giảm tải hoạt ảnh phụ, làm mượt camera, bước chân và hướng quay, điều chỉnh nhịp thở và cử chỉ. Tải trước đúng đoạn giảng, chuyển âm nhẹ và đồng bộ khẩu hình.
- [Số đo và ảnh](docs/phase-60.10/README.md). Chrome máy tính 844 × 390 cấu hình thấp, cảnh nghe giảng tại Ánh Sao giữ 60 FPS trong 8 giây, giảm 338 xuống 56 lượt vẽ và 461.847 xuống 101.184 tam giác/khung hình. Đo 2,5 giây mỗi giáo xứ đạt 59,2–60 FPS.
- 157/157 kiểm thử liên quan đạt, Chrome kiểm tra dự lễ, rước lễ và phát giọng giảng, ca đoàn ở ba kiểu âm học. Build và git diff --check đạt, còn cảnh báo gói lớn. Chưa đo trên điện thoại thật hoặc nghe qua loa điện thoại. Không có SQL mới.

## 21/12/2026 · Phase 60.9 · Tham dự thánh lễ tại 10 giáo xứ · Đã kiểm tra cục bộ

- Nhấn Enter hoặc chạm nút cạnh ghế. Nhân vật tự đứng, ngồi và quỳ theo giáo dân. Khi có lời mời, có thể chọn lên rước lễ một lần trong buổi lễ hoặc ở lại ghế.
- Mô phỏng rút gọn theo đồng hồ game, chọn các đoạn giảng trọn vẹn, giữ riêng ca đoàn lúc 19h ngày 24/12. Hai giáo dân hàng đầu lên trước, linh mục trao lễ, người chơi tự đi theo lối giữa và về đúng ghế. Không thêm SQL.
- 102/102 kiểm thử liên quan đạt. Chrome thử Enter tại Ánh Sao, điều chỉnh giờ kiểm thử để kiểm tra các phần lễ, xác nhận trở về ghế và rời ghế. Build và git diff --check đạt, còn cảnh báo kích thước gói. Chưa thử trên điện thoại thật.

## 21/12/2026 · Phase 60.8 · Thắp nến và quỳ cầu nguyện · Đã kiểm tra cục bộ

- Cả 10 giáo xứ có hai nến dành cho người chơi và ba vị trí quỳ. Đến gần giá hoặc đệm rồi nhấn Enter hoặc chạm nút tương ứng. Nhân vật tự hướng về đài, đưa tay châm nến hoặc quỳ, chắp tay và cúi đầu. Nhấn Enter lần nữa để đứng lên.
- Thắp nến miễn phí, độc lập với quỳ và vật phẩm ở cửa hàng. Nến sáng đến khi tạo lại lượt chơi, không thêm SQL. Tách vị trí quỳ của giáo dân khỏi người chơi, giữ góc nhìn thứ ba.
- 63/63 bài kiểm thử liên quan đạt, bao gồm hai giá và ba vị trí quỳ tại cả 10 giáo xứ. Chrome tại Ánh Sao đã thử giá phải, giá trái, quỳ và đứng dậy bằng bàn phím hoặc nút màn hình. Build và git diff --check đạt, còn cảnh báo gói lớn. Chưa thử trên điện thoại thật.

## 21/12/2026 · Phase 60.7 · Cửa hàng lưu niệm tại 10 giáo xứ · Đã kiểm tra cục bộ

- Thêm [10 cửa hàng](docs/phase-60.7/README.md) bên trái sân chính, trước nhà mục vụ. Mái, biển, màu và tên nhân viên riêng, cùng sơ đồ bốn kệ. Đi bộ vào cửa, chọn bằng Enter hoặc cảm ứng, đổi hoặc bỏ chọn, thanh toán tại quầy NPC và nhận gói quà ngay trong cảnh.
- Nến thơm, thánh giá gỗ, tràng hạt và tranh giáo xứ mua một lần mỗi loại tại mỗi nơi. Lưu 40 kỷ vật trong hồ sơ, hiển thị ở Túi đồ và lịch sử Ví. SQL 069 kiểm tra vị trí, mã món, số dư và trùng lặp trong giao dịch nghề nghiệp.
- npm test đạt 754/754, npm run test:db đạt trên PGlite. Chrome chụp 10 mặt tiền, thử đi qua cửa, chọn và thanh toán nến ở Chúa Kitô Vua. Sau chỉnh động tác trao quà và va chạm, chạy lại Chrome, 46/46 bài liên quan, build và git diff --check đạt. Build còn cảnh báo gói lớn.
- Chưa áp dụng migration 069 lên Supabase thật, chưa kiểm thử trên điện thoại thật.

## 21/12/2026 · Phase 60.6 · Vườn cầu nguyện Đức Mẹ · Đã kiểm tra cục bộ

- Dựng tượng Đức Mẹ và 10 kiểu đài trong vườn sau thánh đường. Mỗi nơi có hoa, đèn, giá nến, đệm quỳ và lối đi giữa. Dùng chung mẫu tượng và mặt bằng.
- Hai giáo dân đi theo chu kỳ lệch nhau, thắp nến, quỳ chắp tay, cúi đầu và rời đi. Chế độ giảm chuyển động giữ cảnh tĩnh. Chưa có thao tác thắp nến cho nhân vật người chơi.
- 80/80 kiểm thử liên quan đạt. Chrome kiểm tra 10 khu vườn và cảnh đêm Chúa Kitô Vua, kiểm tra lại sau khi chỉnh ánh nến. Build đạt với cảnh báo kích thước gói, git diff --check đạt. Chưa đo hiệu năng trên điện thoại thật.

## 21/12/2026 · Phase 60.5 · Trường mầm non tại 10 giáo xứ · Đã kiểm tra cục bộ

- Thêm 10 trường sau nhà xứ với mái, màu và họa tiết riêng. Đi bộ vào 30 lớp Mầm, Chồi, Lá bằng camera góc thứ ba. Sân có cầu trượt, xích đu, bập bênh và hố cát.
- Giáo viên, nữ tu và trẻ sinh hoạt theo giờ game từ thứ Hai đến thứ Sáu. Bốn gia đình lần lượt đưa trẻ đến lúc 6h30–8h và đón về lúc 16h–17h30.
- Kiểm tra toàn bộ 730 bài đạt trước lần chỉnh cuối. Sau khi bổ sung kiểm tra chỗ đỗ và chỉnh nữ tu, 68 bài liên quan đạt, build thành công với cảnh báo gói lớn. Chrome đã chụp [10 trường và hoạt động](docs/phase-60.5/README.md), thử phím W vào lớp Chồi tại Chúa Kitô Vua.
- Xe phụ huynh hiện tại chỗ đỗ còn trống, chưa mô phỏng hành trình xe và mở cửa xe. Chưa đo FPS trên điện thoại thật.

## 21/12/2026 · Phase 60.4 · Nhà mục vụ và nhà xứ · Đã kiểm tra cục bộ

- Mỗi giáo xứ có hai tòa hai tầng, cầu thang 24 bậc, hành lang, ban công, biển tên và tám phòng mỗi tòa. Mười phong cách ngoại thất theo thánh đường, chung mặt bằng. Nội thất chi tiết chỉ tải gần người chơi. Nhân vật và camera lên xuống theo độ cao của thang.
- 719 kiểm thử đạt, gồm lộ trình đi vào 160 phòng ở 20 tòa, ban công và quay về sân. Chrome chụp một mặt tiền mỗi giáo xứ, đi lên tầng hai tại Ánh Sao và chụp lớp giáo lý. Sau khi chỉnh mái La Vang, build và 21 kiểm thử nhà mục vụ, nhà xứ đạt. Lượt Chrome riêng sau chỉnh mái bị quá thời gian chờ xuống xe, đã bổ sung khoảng chờ tải khu vực và chạy lại thành công. Vite cảnh báo gói trên 500 kB. git diff --check đạt.
- Chưa đo FPS trên điện thoại. Cửa để mở, nội thất chưa có tương tác riêng. Phase 60.5 dành cho khu mầm non.

## 21/12/2026 · Phase 60.3 · Sân và khuôn viên 10 giáo xứ · Đã kiểm tra cục bộ

- Lùi nhà thờ 39 m trong từng lô, giữ nguyên GPS. Thay sân rào nhỏ bằng đường dạo vòng, ba cổng, hàng rào, sân đá, vườn hoa, đài nước chuyển động, đèn, ghế, bảng lịch và khu vệ sinh. Giữ hai cánh đất cho các công trình sau. Mỗi giáo xứ có bố cục vườn riêng.
- Đạt 698 kiểm thử toàn bộ. Sau khi dời cây, chạy lại 63 kiểm thử nhà thờ, build và kiểm tra ba sân đã chỉnh. Chụp cả 10 sân bằng Chrome. Kiểm tra đường xe, cổng phụ, đường dạo, lối qua hồ sen và git diff --check. Vite còn cảnh báo gói lớn trên 500 kB.
- Chưa đo FPS trên điện thoại thật. Ghế ngoài sân và khu vệ sinh mới có mô hình, chưa có thao tác riêng. Phase 60.4 sẽ dựng nhà mục vụ và nhà xứ.

## 21/12/2026 · Phase 60.2 · Kiến trúc 10 nhà thờ · Đã kiểm tra cục bộ

- Dựng mái, tháp, cổng, kính màu và hoa văn theo từng nhà thờ. Thêm vật liệu có vân và độ nổi, đồng hồ theo giờ game, chuông chuyển động theo lịch lễ và tùy chọn giảm chuyển động. Cập nhật va chạm và vị trí dây đèn.
- Đạt 697 kiểm thử, npm run build, git diff --check và chụp cả 10 nhà thờ trên Chrome bằng tests/integration/church-architecture.mjs. Vite còn cảnh báo gói lớn trên 500 kB. Chưa đo FPS trên điện thoại thật.
- Giữ ba bố cục gian lễ và sân hiện có. Tiếp theo là Phase 60.3 mở rộng sân, lối đi và cảnh quan.

## 21/12/2026 · Phase 60.1 · Quy hoạch 10 giáo xứ · Đã kiểm tra cục bộ

- [Sơ đồ đường và ranh đất](docs/phase-60.1/plan.svg). Chuyển Ánh Sao, An Bình, Thiên Ân và thêm 7 điểm. Mỗi lô 170 × 130 m, tổng 22,1 ha. Ưu tiên đất bằng trống thay cho vị trí đồi và ven biển dự kiến. Không xóa công trình. Mở lan can tại nút nối, thêm đường rộng 9 m và biển hai chiều. Nhấn M → Nhà thờ để chọn GPS trước cổng.
- Kiểm tra ranh lô với từng đoạn đường, địa hình, mặt nước, công trình, các điểm dịch vụ sinh lại, GPS và lối vào cả 10 nơi. Đạt 696 kiểm thử, npm run build và git diff --check. Chrome chạy tests/integration/churches.mjs tại 3 nhà thờ đầu. Vite còn cảnh báo gói lớn trên 500 kB.
- Phase 60.2 sẽ thiết kế kiến trúc riêng. Bảy điểm mới đang dùng lại ba mẫu hiện có cùng nội thất và bài giảng. Phần đất mở rộng dành cho các công trình phụ ở các phase sau.

## 21/12/2026 · Phase 59.8 · Bổ sung bản thu Giáng sinh · Đã kiểm tra cục bộ

- Cả ba nhà thờ dùng Silent Night và chuông thu thực địa. Ghép 12 tiếng lúc nửa đêm. Jingle Bells phát 24 giây lúc 19h ngày 24/12 và phát trọn bài ở Hồ Sen buổi tối khi bật trang trí. [Nguồn và giấy phép](public/audio/credits.html).
- Đạt 660 kiểm thử, build, git diff --check và Chrome holiday-audio.mjs (phát, tạm dừng ở Hồ Sen, đổi hai đoạn 24 giây tại Ánh Sao). Vite cảnh báo gói lớn hơn 500 kB. Còn nghe thử trên loa điện thoại để đánh giá độ cân bằng.

## 21/12/2026 · Phase 59.8 · Hiệu năng, camera, âm thanh và trang trí · Đã kiểm tra cục bộ

- [Ảnh cài đặt và kết quả đo](docs/phase-59.8/README.md). Công tắc Trang trí Giáng sinh trong Hiển thị và âm thanh lưu theo trình duyệt. Giữ nhà thờ, chuông, lịch lễ và bài giảng khi tắt.
- Lọc đèn theo ô, giảm dữ liệu gửi GPU, giảm quầng sáng, tuyết và tải gương khi cần. Hỗ trợ vuốt xoay camera, kiểm tra vật cản theo góc xoay và làm dịu chuyển động lùi. Trì hoãn tạo vang, dùng lại âm thanh khi đóng menu.
- npm test đạt 660/660, npm run build và git diff --check đạt. Chrome chạy season-performance, homilies và church-interior. Tại Hồ Sen, cả hai khung nhìn đạt khoảng 60 FPS, phân vị 95 là 18 ms. Cảnh đứng yên trước thay đổi cũng đạt 60 FPS.
- Chưa đo trên điện thoại thật, chưa đánh giá bằng tai trên loa thật hoặc phát hành. Cần đo thêm khi chơi lâu trên thiết bị di động.

## 21/12/2026 · Phase 59.7 · Giáng sinh toàn thành phố · Đã kiểm tra cục bộ

- Cây thông 17 m trên đảo đài phun nước, tám vòm sao, giai điệu riêng tại Hồ Sen. Đèn cột đường, cây công viên và mái nhà theo giờ, gom trong một bộ đệm giới hạn 5.000 điểm ở cấu hình thấp và 15.000 ở cấu hình cao hơn.
- Showroom có cây thông, vòng lá, quà và ánh sáng ấm. Nhà dân có dây đèn và sao. Một số nhóm NPC đội mũ, quàng khăn, giữ nguyên ngoại hình người chơi.
- npm test đạt 656/656, npm run build và git diff --check đạt. Chrome chạy city-christmas, xem ảnh ngày đêm và kiểm tra lại christmas với VIGIL=1 tại ba nhà thờ.
- Chưa đo hiệu năng trên điện thoại, chưa nghe thử trên loa thật, chưa phát hành. Phase 59.8 sẽ bổ sung tùy chọn tắt trang trí theo mùa và kiểm tra hiệu năng.

## 21/12/2026 · Phase 59.6 · Giờ lễ và đêm Giáng sinh · Đã kiểm tra cục bộ

- [Lịch lễ, chuông và ảnh ba nhà thờ](docs/phase-59.6/README.md). Lễ thường 05:00, 11:30 và 18:00. Ngày 24/12 thay buổi chiều bằng ca đoàn 19:00 và lễ 21:00, có bài giảng xuyên nửa đêm và ca kết lễ.
- Chuông tổng hợp theo hướng và khoảng cách, tối đa 650 m. Mười hai tiếng lúc 00:00 ngày 25/12. Từ 18:00 đến 04:00 thêm vòm sao, đèn sân và nến dọc ghế.
- npm test đạt 651/651, npm run build và git diff --check đạt. Chrome chạy christmas với VIGIL=1, parish và church-interior ở cả ba nơi. Xác nhận phát chuông ở 310 m, hồi nửa đêm, phụ đề, ngồi và đứng. Đã xem ảnh sân và gian chính.
- Chưa nghe trực tiếp trên thiết bị thật hoặc phát hành. Tiếp theo là 59.7 · Giáng sinh toàn thành phố.

## 21/12/2026 · Phase 59.5 · Bài giảng tiếng Việt · Đã kiểm tra cục bộ

- [Bản thảo và nghe thử](docs/phase-59.5/README.md). Ánh Sao 3 phút 44 giây, An Bình 3 phút 48 giây, Thiên Ân 3 phút 37 giây. Giọng nam tổng hợp Microsoft Nam Minh lưu sẵn trong 24 đoạn MP3. Khẩu hình theo cường độ giọng, 139 câu phụ đề khi ngồi. Có thể tắt riêng giọng và phụ đề.
- Âm trực tiếp từ bục giảng, độ vang stereo theo gian nhà thờ, giảm âm ngoài cửa. Ca đoàn mở đầu 24 giây. Giáo dân ở lại đến hết bài.
- npm test đạt 645/645, npm run build và git diff --check đạt. Chrome chạy parish, church-interior và homilies, kiểm tra cảnh ngồi, phụ đề, giải mã đủ đoạn và đo đuôi vang ba mẫu mở đầu.
- Chưa đánh giá độ tự nhiên bằng tai trên loa hoặc tai nghe thật, chưa phát hành. Kế tiếp là 59.6 · Lịch lễ và chuông.

## 21/12/2026 · Phase 59.4 · Linh mục, giáo dân và ca đoàn · Đã kiểm tra cục bộ

- Linh mục nhìn xuống sách, lật trang, hướng mắt về giáo dân và cử động tay khi giảng. 12 giáo dân mỗi nơi có thể tìm ghế, đứng, ngồi, ra về và tránh xe đỗ ở sân.
- Năm ca viên và một nhạc công organ. Vòng thử gồm 24 giây hòa âm tổng hợp không lời và 32 giây giảng mẫu. Hiện lời khi ngồi, đọc khi có giọng tiếng Việt cục bộ và bật âm thanh tương ứng.
- npm test đạt 641/641, npm run build và git diff --check đạt. Chrome chạy parish và church-interior ở cả ba nơi, kiểm tra phát hòa âm, giáo dân ngồi và người chơi đứng lên, ngồi xuống.
- Chưa nghe thử giọng đọc tiếng Việt trên thiết bị thật, chưa phát hành. Bài giảng dài ở 59.5 và lịch lễ ở 59.6.

## 21/12/2026 · Phase 59.3 · Trang trí Giáng sinh · Đã kiểm tra cục bộ

- [Ảnh ba nhà thờ](docs/phase-59.3/README.md). Ánh Sao viền đèn vàng hai tháp, An Bình phối đỏ và xanh lá, Thiên Ân có đèn xanh bạc và tuyết nhẹ ngoài sân. Mỗi nơi có cây thông, quà, hang đá, máng cỏ, tượng nhỏ, ngôi sao, vòng lá và trang trí gian chính.
- Dây đèn sáng dần theo giờ trong game, có quầng sáng và nhấp nháy nhẹ. Giảm chuyển động giữ đèn tĩnh và tắt tuyết cục bộ. Trang trí đang bật mặc định. Tùy chọn tắt theo mùa thuộc 59.8.
- npm test đạt 637/637, npm run build và git diff --check đạt. Chrome kiểm tra christmas, churches và church-interior, gồm chụp cảnh đêm, vào cửa, ngồi và đứng dậy. Vite còn cảnh báo kích thước gói.
- Chưa đo trên điện thoại thật hoặc phát hành. Kế tiếp là 59.4 · Linh mục và giáo dân.

## 21/12/2026 · Phase 59.2 · Nội thất ba nhà thờ · Đã kiểm tra cục bộ

- Ánh Sao có vòm xanh điểm sao và thảm đỏ, An Bình có vòm kem và thảm xanh lam, Thiên Ân có trần gỗ và thảm xanh thông. Bổ sung kính màu, đèn chùm, nến, hoa, bàn thờ, bục giảng và 14 băng ghế mỗi nơi.
- Enter hoặc nút ngữ cảnh để ngồi cạnh ghế và đứng lại ở lối đi cũ. Máy quay thứ ba hướng về bàn thờ. Giữ lối giữa thông thoáng và chặn đi xuyên ghế.
- Kiểm tra cả 42 băng ghế trong mô phỏng. Chrome chạy church-interior cho cả ba nhà thờ, vào và ra bằng bàn phím, thử Enter và nút trên màn hình. npm test đạt 635/635, npm run build và git diff --check đạt. Vite còn cảnh báo kích thước gói.
- Chưa thử điện thoại thật hoặc phát hành. Tiếp theo là 59.3 trang trí Giáng sinh. NPC và bài giảng thuộc 59.4–59.5.

## 21/12/2026 · Phase 59.1 · Ba nhà thờ · Đã kiểm tra cục bộ

- [Ảnh và hướng dẫn](docs/phase-59.1/README.md) cho Ánh Sao gần gara cá nhân, An Bình ở ngoại ô và Thiên Ân trên đèo Hải Vân. Chọn nhóm Nhà thờ bằng M. Mỗi sân có lối đi, hàng rào, cổng, 6 chỗ đỗ và cửa gỗ tự mở khi đi bộ tới gần.
- Ánh Sao có hai tháp chuông, mái chóp, đồng hồ, kính hoa hồng và chiếu sáng mặt tiền theo giờ. Điều chỉnh góc nhìn thứ ba khi tiến vào sân. Gộp phần kiến trúc tĩnh và kính thành hai lưới riêng.
- npm test đạt 632/632, npm run build và git diff --check đạt. Chrome chạy tests/integration/churches.mjs cho cả ba nơi, thử GPS, xuống xe, đi qua cửa và quay ra. Dùng vị trí đặt sẵn khi thử. Vite còn cảnh báo kích thước gói.
- Chưa phát hành hoặc thử trên điện thoại thật. Tiếp theo là Phase 59.2 về nội thất và ghế ngồi. Trang trí Giáng sinh ở Phase 59.3, NPC và bài giảng ở Phase 59.4–59.5.

## 19/12/2026 · Phase 58 · Đã đo cục bộ, chờ điện thoại thật

- [So sánh trên Hải Vân](docs/phase-58/README.md) tại 4 vị trí với Xforce nguyên vẹn và xe có hai vết va chạm. Gom 120 đèn thành 5 cụm. Trong hầm, xe nguyên vẹn giảm từ 431 xuống 399 lệnh vẽ mỗi khung, vẫn khoảng 60 FPS trên Chrome máy tính mô phỏng màn hình cảm ứng.
- Thêm npm run bench:route đo FPS, P95, thời gian GPU, lệnh vẽ, tam giác và heap JS. Có chế độ Android qua ADB để lấy PSS, pin, trạng thái sạc và nhiệt độ pin. Đã chuyển phép đo Đèo Mây sang Hành trình của tôi.
- npm test đạt 626/626, npm run build và git diff --check đạt. Chrome chạy test:pass, hai-van và bench:route. Vite còn cảnh báo dung lượng gói.
- ADB không thấy điện thoại. Còn đo trên Android thật và thử chạy dài để đánh giá nhiệt, pin và RAM. So sánh theo tính năng trong cùng mã nguồn ở các điểm đứng yên. Chưa phát hành.

## 19/12/2026 · Phase 56 và 57 · Đã kiểm tra cục bộ

- Phase 56 · Máy ảnh thêm 5 góc dựng sẵn, cuộn chuột chỉnh khoảng cách, nghiêng máy và cắt JPG theo khung gốc, 2.39:1, 16:9, 1:1, 4:5 hoặc 9:16. Giữ chu kỳ X khi lái.
- Phase 57 · Hư hỏng ước lượng điểm tiếp xúc trên thân xe theo hướng và cạnh vật cản. Giữ tối đa 8 vùng trong lượt lái, cộng dồn cú va gần nhau, xóa vết khi sửa. Áp dụng cho mẫu có lưới body-shell. Hồ sơ chỉ lưu mức hỏng chung.
- npm test đạt 624/624, npm run build và git diff --check đạt. Chrome photo-damage thử hai vết mô phỏng trên Xforce, đổi góc, đổi tỷ lệ, tải JPG, đặt lại và thoát bằng Esc. Vite còn cảnh báo dung lượng gói.
- Chưa kiểm tra từng mẫu xe hoặc điện thoại thật, chưa phát hành. Tiếp theo là Phase 58 · Hiệu năng.

## 19/12/2026 · Gara cá nhân và Phase 55.4–55.5 · Đã kiểm tra cục bộ

- Cửa cuốn mở khi xe hoặc người đến gần, đóng khi lối vào trống. Thêm đèn báo, trụ phản quang, chỉ hướng và ánh sáng từng khoang. Đi bộ đến sát xe rồi nhấn Enter để lên chiếc gần nhất. Bỏ nút Lấy xe, giữ giới hạn và phí mở rộng.
- [Phase 55.4 · Đèo Hải Vân](docs/phase-55.4/README.md) có tuyến ven biển thu nhỏ, đài ngắm biển và GPS nối hai chân đèo. [Phase 55.5 · Hầm Hải Vân](docs/phase-55.5/README.md) có nhánh xuyên núi, đèn, quạt, hốc dừng, chuyển sáng và âm vang.
- npm test đạt 622/622. Sau khi chỉnh trụ gara, chạy lại 6/6 bài gara và Hải Vân cùng npm run build. Chrome cục bộ đạt garage-lot và hai-van, gồm đổi xe bằng Enter, xe đạp ở 390 px, GPS và sáu góc máy. git diff --check đạt. Vite còn cảnh báo kích thước gói.
- Chưa phát hành, chưa thử tài khoản máy chủ hoặc điện thoại thật và chưa nghe thử âm vang. Tiếp theo là Phase 56 · Máy ảnh.

## 19/12/2026 · Bổ sung sau Phase 55.3 · Giao diện lái xe, hoạt động và giải đua

- Thanh điều khiển đã bỏ nút X và Xuống xe trong Hành trình. Giữ phím X và Enter. Trên giao diện cảm ứng, mở Menu để đổi góc nhìn hoặc xuống xe.
- Hoạt động khác chỉ còn Chơi cùng bạn và Bảng xếp hạng. Đã gỡ trò bowling, bi-a, gắp thú, các lối mở và bài kiểm thử riêng. Giữ dữ liệu quà cũ trên kệ và lịch sử migration SQL.
- Giải đua có hình minh họa riêng cho ba mẫu xe, thời gian mục tiêu, thành tích từng mùa và bố cục điện thoại. Đã thử Chrome với world-menu và sprint ở 1366, 844 và 390 px, kiểm tra xuống xe bằng cảm ứng, bắt đầu đua, lập kỷ lục và đua với xe bóng ma bằng dữ liệu chạy mô phỏng.
- Gỡ 4 bài kiểm thử của khu vui chơi. Đạt 618/618 bài npm test, npm run build và git diff --check. Vite còn cảnh báo dung lượng gói. Chưa phát hành hoặc kiểm tra thiết bị cảm ứng thật.

## 19/12/2026 · Bổ sung sau Phase 55.3 · Gara cá nhân trên lô đất riêng

- Thay lối xem gara từ xa bằng GPS đến gara, có trong Esc, bảng việc, điện thoại, cài đặt nhà và bản đồ M. Đặt lối vào giữa hai biển P trên đường nối Bến Suối và Nhà mái ngói. Mọi nơi ở dùng chung lô đất này, kể cả phòng trọ.
- Đỗ ở làn giữa và đi bộ tới các xe sở hữu, chọn Lấy xe rồi lái ra ngay từ ô trên cùng cảnh 3D. Tự xếp xe theo sức chứa 3, 6, 9 chỗ, ưu tiên ô đã chọn trong Sân xe, loại xe đang dùng và xe đang chạy ca. Không thay phí mở rộng. Khi dựng xe hai bánh, nhân vật bước sang bên trống.
- Chrome cục bộ đã thử garage-lot, world-menu và auction. Dùng tài khoản thử, đặt xe trên đường trước gara, lái vào, xuống xe, đi bộ đến VF 3, đổi xe và lái ra đường. Thử thêm phòng trọ và xe đạp ở 390 px. Kiểm tra va chạm, sức chứa và ô ưu tiên bằng tests/garage-lot.test.js. Chưa thử với tài khoản máy chủ thật. Phase kế tiếp vẫn là 55.4.

## 19/12/2026 · Bổ sung sau Phase 55.3 · Lối vào gara và lịch sử chuyến

- Đổi tên mục quản lý xe trong menu Esc thành Gara của tôi. Thêm nút Vào gara 3D cho nhà đang ở, kể cả phòng trọ, khi không chạy nhiệm vụ. Dùng lại sân xe và mức phí hiện có.
- Nút gara trên bảng việc có nền vàng và chữ xanh đậm. Lịch sử chuyến chia từng dòng, đánh giá riêng và căn phải tiền thưởng.
- Đạt 12 bài kiểm thử gara, kế hoạch mua xe và đi bộ trong nhà, npm run build và git diff --check. Chrome world-menu đạt với nhà mái ngói và phòng trọ trên màn hình 390 px. Chưa phát hành. Lối vào gara 3D dùng menu, chưa có cửa gara trên đường phố.

## 19/12/2026 · Bổ sung sau Phase 55.3 · Nhận xe ngay trong showroom

- Đã thay cảnh trao chìa khóa riêng bằng hoạt ảnh trên cùng màn chơi. Xuống xe hoặc dựng xe hai bánh, đi qua cửa bên trái, gặp Minh, xác nhận giá và nhận chìa khóa. Nhân vật vẫn ở quầy, tự đi ra xe rồi nhấn Enter để lái. Xe cũ vẫn thuộc sở hữu người chơi.
- Đạt 620/620 bài npm test, npm run build và git diff --check. Chrome cục bộ đạt world-menu và auction với dữ liệu thử. Bài world-menu đặt xe cũ trước showroom, dùng phím đi vào, hủy rồi mua VF 3, kiểm tra cùng canvas và vị trí sau giao dịch, đi ra, lên xe và tăng tốc. Đã kiểm tra ảnh hai tay trao chìa và camera theo người ra xe.
- Chưa phát hành hoặc thử trên tài khoản thật. Ứng dụng yêu cầu đứng tại quầy, máy chủ vẫn kiểm tra phạm vi showroom theo migration 067. Giữ yêu cầu triển khai 067 và 068. Vite vẫn cảnh báo dung lượng gói. Phase tiếp theo là 55.4.

## 19/12/2026 · Bổ sung sau Phase 55.3 · Một màn chơi và bàn giao chìa khóa

- Đã thay sảnh khởi động và các trang chế độ bằng một màn chơi ở đường dẫn gốc. Đường dẫn game cũ dùng chung index.html, giữ thông số xác thực. Bỏ iframe và tab chuyển trang. Mở Xe của tôi, công việc và nhà trong bảng phủ trên cảnh đang tạm dừng. Menu Esc có tài khoản, cài đặt và hoạt động khác.
- Xe mới dùng giao dịch mua chọn xe ngay. Xe cũ trên chợ dùng migration 068 để chuyển chủ và chọn xe trong cùng giao dịch. Sau khi xác nhận, nhân viên trao chìa khóa, người chơi đứng cạnh xe và nhấn Enter để lên xe. GPS về nhà hoặc phòng trọ. Giữ quyền sở hữu xe cũ. Đấu giá vẫn nhận xe theo kết quả phiên.
- Đạt 619/619 bài npm test, npm run test:db, npm run build và git diff --check. Chrome cục bộ đã kiểm tra world-menu, walk-home và decor. Bài thử world-menu đặt xe ở showroom, hủy lần đầu, mua VF 3, kiểm tra ví, xe cũ, lên xe, vào số D, nhả phanh tay, tăng tốc và truy cập lại /gara. Kiểm tra giao dịch xe cũ bằng SQL cục bộ.
- Chưa phát hành. Cần áp dụng migration 067 và 068 theo thứ tự khi phát hành. Chưa thử giao dịch tài khoản thật, thiết bị di động thật hay toàn bộ bộ kiểm tra trình duyệt cũ. Vite cảnh báo gói career khoảng 1,49 MB trước nén. Cảnh riêng ở phiên bản này đã được thay thế trong bản cập nhật phía trên. Phase tiếp theo vẫn là 55.4.

## 19/12/2026 · Bổ sung sau Phase 55.3 · Hành trình toàn màn hình

- Giữ giao diện sảnh. Vào thế giới mở thẳng hành trình phủ cửa sổ. Dùng Menu hoặc Esc để mở và đóng, vào Gara cá nhân, công việc, nhà, kinh doanh, tài khoản và cài đặt. Esc từ gara hoặc bảng việc trở về menu. Đã bỏ hàng tab điều hướng trong hành trình.
- Đi bộ ở góc thứ ba cả trong nhà. Góc trong nhà · Menu · Di động.
- Dùng GPS đến showroom. Dừng xe gặp nhân viên để đặt xe về gara, mua lại xe hoặc đấu giá. Thêm xác nhận bằng nhân vật 3D vẫy tay và bắt tay cho các giao dịch như nội thất, đất, xây nhà, mở rộng gara, đồ ăn và nhiên liệu. Migration 067 kiểm tra vị trí và tốc độ gửi lên khi mua xe hoặc đặt giá, giữ khả năng gửi lại yêu cầu đã xử lý.
- Đã chạy npm test 616/616, npm run test:db, npm run build, git diff --check. Chrome cục bộ đạt world-menu, walk-home, decor, arcade, fuel và auction. Bài thử showroom đặt xe tại tọa độ điểm S, đấu giá dùng tài khoản mô phỏng.
- Chưa phát hành hoặc áp dụng migration 067 lên máy chủ. Khám phá, Cộng đồng, Đoàn xe, Hướng dẫn và Trường lái dùng màn hình nhúng, vẫn giữ liên kết cũ. NPC xác nhận trong hộp thoại, chưa có trao vật phẩm trực tiếp cho mọi giao dịch. Chưa kiểm thử đăng nhập thật và thiết bị di động thật. Phase kế tiếp theo kế hoạch vẫn là 55.4.

## 18/12/2026 · Bổ sung sau Phase 55.3 · Đi bộ vào nhà và cài đặt nhà

- Đã triển khai cục bộ trong Hành trình của tôi. Xuống xe, đi qua cửa trượt phía trước hoặc bên sân, nhìn ở tầm mắt và đi ra ngoài. Tường và đồ đạc chặn người đi bộ. Xe vẫn bị chặn ở ngoài.
- Gom trang trí, sắp xếp nội thất, nâng cấp gara và các mục quản lý vào một nút Cài đặt nhà. Giữ phí mở rộng và trần 9 chỗ. Đóng quản lý để tiếp tục đi bộ tại chỗ.
- Đã qua 615 kiểm thử npm test, npm run test:db, npm run build, git diff --check và Chrome với walk-home, decor, arcade. Cửa nhà · Bên trong · Menu di động.
- Giới hạn hiện tại là đi bộ liền mạch ở tầng trệt. Đồ đạc dùng vị trí cố định để chừa lối đi, chưa đồng bộ từng ô trong trình sắp xếp. Các phòng khác vẫn xem riêng trong Xem nhà 3D.

## 18/12/2026 · Bổ sung sau Phase 55.3 · Xoay camera bằng chuột

- Giữ chuột trái kéo ngang để xoay 360° quanh xe, kéo dọc để đổi góc cao thấp. Trong khoang lái xoay tại chỗ. Thả chuột giữ hướng, nhấp đúp đặt lại hướng nhìn. Giữ zoom cuộn chuột. Không ghi đè camera lùi, toàn cảnh hỗ trợ đỗ, máy ảnh và cảnh làm việc tự động. Cập nhật sổ tay.
- Đạt 10/10 bài camera và hiệu ứng lái, npm run build và git diff --check. Chrome tests/integration/wheel-zoom.mjs thử kéo ngang và dọc, nhấp đúp, zoom, đổi góc trên Corsa 6S ở Khám phá và Xforce ở sân tập.
- Chưa phát hành. Thao tác kéo dành cho chuột, chưa thêm vuốt cảm ứng.

## 18/12/2026 · Bổ sung sau Phase 55.3 · Zoom camera khi lái

- Cuộn trong cảnh 3D để thu phóng 0,65×–2,5×. Đổi góc nhìn đặt lại 1×. Giữ zoom bản đồ riêng và thông số máy ảnh khi chụp. Bổ sung sổ tay.
- Chrome tests/integration/wheel-zoom.mjs đạt trên Khám phá Corsa 6S và sân tập Xforce, gồm kiểm tra bản đồ ở Khám phá. Đạt 9/9 bài camera và hiệu ứng lái, npm run build và git diff --check.
- Chưa phát hành. Chưa thử chuột và bàn di cảm ứng trên thiết bị thật.

## 18/12/2026 · Phase 55.3 · Đã kiểm tra cục bộ

- [Ảnh theo giờ và điều kiện thời tiết](docs/phase-55.3/README.md). Thêm bóng cây gần xe đồng bộ gió, mây theo hướng nắng, màu chân trời và sương sớm theo địa hình. Điều chỉnh thời tiết tự động theo vùng và khí hậu đỉnh Đèo Mây. Cập nhật master plan và sổ tay.
- Đạt npm test 612/612, npm run build, git diff --check. Chrome tests/integration/lighting.mjs qua năm cảnh trên ba mức đồ họa, không ghi nhận lỗi WebGL.
- Chưa phát hành, chưa đo dài hạn trên điện thoại thật. Tiếp theo là Phase 55.4, Đèo Hải Vân.

## 18/12/2026 · Phase 55.2 · Đã kiểm tra cục bộ

- [Ảnh và số đo](docs/phase-55.2/README.md). Cập nhật master plan. Rừng vùng cao có tán thông phân tầng, cây lá rộng, tre, bụi thấp và cỏ. Thêm sắc độ nền, đá và cỏ bám vách Đèo Mây. Rút gọn cây xa và ẩn chi tiết gần khi tiết kiệm pin.
- Đạt npm test 609/609, npm run build, git diff --check. Chrome tools/pass-profile.mjs đo bốn điểm ở mức Cao và Thấp. Đoạn rừng mức Cao tăng 16,7% tam giác, đo riêng đạt 60,8 FPS. Không mất ngữ cảnh WebGL.
- Chưa phát hành. Còn thử điện thoại thật và lái dài qua ranh giới các ô rừng. Tiếp theo là Phase 55.3, ánh sáng.

## 18/12/2026 · Phase 55.1 · Đã kiểm tra cục bộ

- [Ảnh và số đo mặt đường](docs/phase-55.1/README.md). Cập nhật master plan. Hạt nhựa, độ nhám, vệt bánh theo làn, nước đọng theo độ ướt và độ dốc. Dùng lại ảnh phản chiếu Phase 53 trên Cao và Ultra khi có. Giữ nguyên vật lý lái.
- Đạt npm test 606/606, npm run build, git diff --check và Chrome tests/integration/asphalt.mjs ở Cao, Trung bình và Thấp. Đối chiếu khô, mưa, sau mưa, thử chuyển tuyết ở Cao và kiểm tra ngắt lấy mẫu khi camera ghi ảnh.
- Chưa phát hành. Còn thử điện thoại thật và chạy dài trên dốc. Tiếp theo là Phase 55.2, rừng và địa hình.

## 18/12/2026 · Phase 54 · Đã kiểm tra cục bộ

- [Ảnh nội thất năm mẫu xe](docs/phase-54/README.md). Ba khoang lái Strada riêng, đồng hồ tốc độ, vòng tua, số, nhiên liệu và đèn báo. Chỉnh vị trí vô lăng và thêm vòng tua BMW 330i, Mercedes GLC. Ba gương trực tiếp trong góc Khoang lái cho năm xe. Cập nhật master plan và sổ tay.
- Đạt npm test 604/604, npm run build, git diff --check và Chrome tests/integration/cockpit.mjs. Thử ba góc nhìn trên năm xe, kiểm tra khởi động, vào D và tăng tốc trên ba xe Strada.
- Chưa phát hành. Còn thử góc nhìn hẹp và hiệu năng ba gương trên điện thoại thật. Tiếp theo là Phase 55.1, mặt đường.

## 18/12/2026 · Phase 53 · Đã kiểm tra cục bộ

- [Ảnh và số đo](docs/phase-53/README.md). Phản chiếu cảnh thật từng mặt trên xe người lái ở Cao và Ultra trong Khám phá. Tạm ngừng khi vào khoang lái hoặc giảm chi tiết. Nâng cấp lớp sơn, kính và đèn Strada. Cập nhật master plan.
- Đạt npm test 603/603, npm run build và Chrome tests/integration/strada-assets.mjs với Corsa 6S ở Cao, Thấp và Xforce ở Ultra. Kiểm tra ẩn xe, thứ tự sáu mặt, giải phóng tài nguyên, phục hồi trạng thái khi lỗi và git diff --check.
- Chưa phát hành. Còn kiểm tra độ trễ phản chiếu khi chạy nhanh và hiệu năng trên điện thoại thật. Lượt đo ngắn có khung hình dài lúc mở cảnh. Tiếp theo là Phase 54, nội thất.

## 18/12/2026 · Phase 52 · Đã kiểm tra cục bộ

- [Ảnh và số đo](docs/phase-52/README.md). Cập nhật master plan, chia sẻ tài nguyên Strada, thêm bản xe nhẹ, vật liệu xe và bề mặt đá, thân cây Đèo Mây.
- Ba trạm xăng và sạc, GPS dự tính tiêu hao theo dốc, cảnh báo dưới 15%, tiếp ứng khi cạn bình trong Khám phá một mình. Thêm hướng dẫn trong sổ tay.
- Đạt 600/600 bài npm test, npm run build, git diff --check và Chrome tests/integration/strada-assets.mjs ở hai mức đồ họa. Sửa bài thử Khám phá để kiểm tra bảng tự đóng và lượng xăng tăng đúng 5 lít.
- Chưa phát hành. Còn đo VRAM, kiểm tra khung hình dài khi mở cảnh và lái thử các lối vào trạm trên điện thoại thật.

## 18/12/2026 · Phase 51 · Đã kiểm tra cục bộ

- Ghi Phase 51–58 vào master plan. [Ảnh chụp, mẫu âm thanh và giá xe](docs/phase-51/README.md). Đưa ba xe thể thao Strada vào Showroom, Khám phá và gara Nghề nghiệp. Tích hợp AudioWorklet cho ba xe này cùng BMW 330i và Mercedes GLC. Giữ giấy phép MIT, hỗ trợ nghe thử và âm thanh nhẹ dự phòng.
- Đạt 597 bài `npm test`, `npm run test:db` qua 066 gồm thử áp dụng hai lần và kiểm tra giá, XP, bán lại. Build 14.0.0.mxss9zzr. Đạt kiểm thử Chrome sports.mjs trên Vite dev và bản build, đo năm nguồn âm, khởi động Falco R và tăng ga. Đã chạy tools/sports-audio.mjs và `git diff --check`.
- Chưa phát hành. Cần áp dụng 065, 066 theo thứ tự trên hệ thống đích rồi phát hành web. Còn thử điện thoại thật và nội thất riêng ở Phase 54.

## 18/12/2026 · Nghiên cứu sau Phase 50 · Strada

- [Đối chiếu đồ họa, âm thanh và kế hoạch thử](docs/nghien-cuu-strada.md). Đã đọc mã hai dự án, kiểm tra phiên bản, kích thước tệp xe, số tam giác và giấy phép. Chỉ bổ sung tài liệu.
- Chưa thử nghe đối chứng hoặc đo hiệu năng thực tế. Đề xuất thử trên BMW 330i trước. Không thay đổi bản game.

## 18/12/2026 · Bổ sung sau Phase 50 · Đã kiểm tra cục bộ

- [Trạm xăng và bản đồ](docs/tram-xang/README.md). Cuộn trong bản đồ 0,5×–4×. Sân trạm 3D, hai trụ, chọn số lít hoặc đổ đầy, 18.000 đồng/lít trong Nghề nghiệp. Hiện dung tích xe, giữ cơ chế pin và dữ liệu cũ. Cập nhật hướng dẫn trong game.
- 11 trang game và 5 trang sổ tay có tiêu đề, mô tả, ảnh Open Graph và Twitter riêng. Kiểm tra HTML và 16 JPEG 1200 × 630.
- Đạt `npm run release:check` với 594 bài, PGlite qua 065, build và Chrome. Sau khi bổ sung hiển thị xe máy, hướng dẫn và kiểm thử xe tay ga, đạt `npm test` 595 bài, `npm run build` (14.0.0.mxsrr4ou), `tests/integration/fuel.mjs` và `git diff --check`. Chrome thử hai mức giới hạn cuộn, nhập quá dung tích, hủy, bơm 5 lít và đối chiếu ví.
- Chưa phát hành. Cần áp dụng 065 sau 064 trên Supabase đích, phát hành đồng bộ web và kiểm tra ảnh khi chia sẻ liên kết thật. Chưa thử trên điện thoại thật.

## 18/12/2026 · Phase 50 · Đã kiểm tra cục bộ, chờ máy thật và phát hành

- [Bản 14.0.0.mxsqkufs và số đo](docs/phase-50/README.md). Lưới địa hình xa giữ biên khớp ô gần. Cây xa dùng tán đơn giản, giảm khoảng 35% tam giác trên đoạn rừng. Chạy WebGL tự động 30 phút trên đèo và mô phỏng 60 phút trong Node. Không mất ngữ cảnh WebGL.
- Phím X và nút cảm ứng chuyển tuần tự sáu góc. Giảm 20% phản hồi ban đầu khi đánh lái, đổi hướng qua vị trí thẳng, giữ nguyên góc lái tối đa lúc đỗ. Thử tám lần nhấn trái phải ở năm tốc độ. Đã chỉnh vị trí nút X tránh đồng hồ màn hình hẹp.
- Đạt npm run release:check gồm 592 bài, PGlite qua migration 064, build, Chrome ngoại tuyến, cảm ứng hai chế độ và đoàn xe. Đạt camera-cycle.mjs, npm run test:soak, bài pass-profile.mjs 30 phút và git diff --check. Bổ sung kiểm tra quyền, giao dịch của tài khoản còn tồn tại và danh sách tài xế. Cập nhật thử nghiệm cho 17 ứng dụng trong điện thoại và thời điểm khôi phục mạng.
- Chưa có điện thoại thật kết nối để đo nhiệt, pin và kiểm tra điều khiển. Chưa xác nhận migration trên hệ thống đích hoặc triển khai Supabase và Vercel. Bản build nằm trong dist.

## 18/12/2026 · Phase 49 · Đã triển khai cục bộ

- [Hướng dẫn và ảnh thực tế](docs/phase-49/README.md). Công ty trong phòng tối đa bốn người, mời thuê có xác nhận, nghỉ việc và chia thưởng theo chuyến. Hợp đồng vận tải, cứu hộ hai xe và thi công hai máy. Đồng bộ trạng thái thiết bị của 23 mẫu chuyên dụng. Gộp hình học hiện trường, cập nhật theo lượt do máy chủ xác nhận.
- Đạt npm test 586/586, npm run build, git diff --check và career-pg.mjs trên PGlite. Kiểm tra hai phiên Chrome bằng beta-convoy.mjs với --company, --site và chế độ cũ. Hai tài xế nhận mỗi người 277.200 ₫ đúng một lần trong từng ca có thưởng. Thử nghiệm giả lập đường đi đến đích, dùng BroadcastChannel và PostgreSQL cục bộ.
- Chưa áp dụng migration 064 lên Supabase, chưa phát hành hoặc thử qua Internet và thiết bị thật. Công ty kết thúc khi trưởng đoàn rời phòng. Tiếp theo là Phase 50 về tối ưu và phát hành.

## 18/12/2026 · Phase 48 · Đã triển khai cục bộ

- [Năm ảnh trong game và kết quả đo](docs/phase-48/README.md). Thêm sắc trời sáng và chiều, bóng đuôi xe giản lược khi đường ướt, bụi mềm, vệt lốp bám dốc, gió trên tán thông và vật liệu sơn, kính, kim loại.
- Chrome trên Đèo Mây với Xforce và xe kéo cứu hộ, thử thêm mức thấp tiết kiệm pin với Xforce. Ở điểm xuất phát mức Cao giữ 295 lượt vẽ và 172.232 tam giác mỗi khung. Khi có vệt bánh thêm tối đa một lượt vẽ. Giảm từ 80 xuống 2 tam giác mỗi hạt bụi.
- Đạt npm test 585/585, npm run build và git diff --check. Chưa phát hành hoặc đo FPS trên điện thoại thật. Tiếp theo là Phase 49 về chơi nhiều người.

## 18/12/2026 · Phase 47 · Đã triển khai cục bộ

- [Hướng dẫn và tám ảnh 3D](docs/phase-47/README.md). Xe kéo móc cáp và tời tại chỗ. Xe sàn trượt hạ sàn, tời xe và khóa bánh. Xe cứu thương có cáng và nhân viên y tế. Chỉnh camera chữa cháy, thêm giỏ xe thang đưa người từ ban công xuống. Xe môi trường nâng thùng, ép rác, quét và tưới rửa ở hai điểm GPS.
- Gộp hình học xe hỏng và tòa nhà, vẽ các giọt nước và rác bằng instancing. Bước trung gian giữ trong phiên, chỉ ghi khi xong điểm hoặc giao việc. Giữ giá, tiền thưởng và XP. Chưa mô phỏng kéo xe liên tục đến gara.
- Đạt npm test 582/582, npm run build và git diff --check. Chrome 844 × 390 qua bảy mẫu chuyên dụng trong tests/integration/rescue.mjs, cả hai ca dispatch.mjs và xe tải C1 municipal.mjs. Cập nhật kiểm thử cũ để xác nhận bước quét chưa ghi giao dịch trước khi tưới rửa. Bài thử đặt xe tại từng điểm GPS.
- Chưa phát hành, chưa kiểm tra trên điện thoại thật hoặc tài khoản máy chủ. Tiếp theo là Phase 48 về đồ họa 3D.

## 18/12/2026 · Phase 46 · Đã triển khai cục bộ

- [Công trình và nông nghiệp](docs/phase-46/README.md) gồm xúc, quay cần, trút vào ben, đổ đá, lu nền, nạp và xả bê tông, gạt phẳng, gặt lúa và cày gốc rạ. Thêm góc camera tác nghiệp, thanh tiến độ, bãi thi công riêng, xe hỗ trợ và diện mạo năm trạng thái xây dựng. Gộp hình học nền, công trình, lúa và dùng instancing cho dòng vật liệu.
- Từng bước do người chơi bấm, máy chạy theo quỹ đạo định sẵn. Chỉ gửi work_site sau thao tác cuối của mỗi điểm. Bước trung gian chưa lưu qua tải lại. Giữ điều kiện, giá và phần thưởng cũ, không thêm migration.
- Đạt npm test 580/580, npm run build và git diff --check. Chrome 844 × 390 đặt xe vào từng điểm, thử từ nhận đến kết ca với xe ben, máy xúc, xe lu, xe trộn, máy gặt. Kiểm tra không ghi thêm giao dịch giữa các bước. Lưu bảy ảnh trong tài liệu.
- Chưa phát hành, chưa thử trọn tuyến bằng điện thoại thật hoặc xác nhận hồ sơ online trên máy chủ. Tiếp theo là Phase 47 về cứu hộ và dịch vụ công cộng.

## 18/12/2026 · Phase 45 · Đã triển khai cục bộ

- [Đèo Mây, hướng dẫn và tám ảnh](docs/ngoai-thanh/README.md) có 13 điểm GPS, ruộng bậc thang, làng, chợ, vườn cam, quán, cầu treo, thác, bãi quay đầu, chòi ngắm cảnh, sương theo cao độ, đá sạt tĩnh và xe ngược chiều nhường đường. Đồng bộ độ rộng đường với bãi tránh. Sửa lỗi mất mặt đường khi mốc tải cảnh giữ tham chiếu xe đang dừng.
- Ba hợp đồng Khám phá gồm chè, cam và gạo. Có GPS, tải, lưu chuyến và chấm sao theo hư hại. Chưa nối phần thưởng với Nghề nghiệp.
- Gộp đạo cụ tại từng điểm, giới hạn vùng dựng, dùng hai mẫu xe ít đa giác ở mức thấp. Chrome 1000 × 600 tại điểm xuất phát tăng từ 185 lên 190 lượt vẽ mỗi khung so với trước Phase 45, giảm từ 211 của bản thử đầu.
- Đạt npm test 578/578, npm run build, git diff --check. Chrome kiểm tra cảnh bằng cách chuyển xe tới từng điểm, nhận và giao chè 3 sao, thử ngang 844 × 390. Chưa chạy trọn tuyến trên thiết bị thật, chưa đo FPS di động hoặc phát hành. Tiếp theo là Phase 46 về công trình và nông nghiệp.

## 18/12/2026 · Phase 44 và camera số R · Đã triển khai cục bộ

- Vào R giữ góc nhìn như lúc tiến ở sân tập và lái đường, kể cả hồ sơ cũ bật tự chuyển. Tùy chọn tự mở camera sau mặc định tắt. Vẫn có thể bật lại trong cài đặt.
- Ghi Phase 44–50 vào [Master Plan](Vietnam-Driving-Online-Master-Plan.md). Nối 24 xe với Showroom, gara, điện thoại và 36 việc. Thêm giá, XP, kiểm tra sở hữu, tải, âm thanh, nghiêng thân, phanh, bảng thiết bị cabin xe tải và bật thiết bị theo bước nhiệm vụ. Xe máy giao hàng dùng thùng có sẵn.
- Đạt 573 bài npm test và 2 bài Phase 44 bổ sung, npm run test:db, npm run build, git diff --check. Chrome thử mua xe trộn và nhận việc, giao hàng bằng hai xe hai bánh và VF 3. Kiểm tra riêng số R trên VF 3 ở 390 × 844, 844 × 390 và 1280 × 800.
- Chưa phát hành hoặc áp dụng migration 063 lên máy chủ. Còn đo hiệu năng trên điện thoại thật và thử trực quan từng chuyến. Tương tác thiết bị chuyên sâu thuộc Phase 46–47.

## 18/12/2026 · Phase xe chuyên dụng · Đã triển khai Showroom và Khám phá cục bộ

- [24 xe 3D](docs/ngoai-thanh/README.md#xe-3d) gồm 23 ô tô và máy chuyên dụng có nút thiết bị hoặc phím U, cùng một xe máy giao hàng. Hỗ trợ đổi màu xem thử, lái và lưu chuyến. Tách danh mục khỏi xe DAT và thị trường Nghề nghiệp.
- Gộp 21 thân xe và thiết bị thành 2–3 cụm mỗi mẫu, 2.700–6.096 tam giác chưa tính bánh, đèn và biển số. Dùng lại khung buýt, VF 5 và xe tay ga. Showroom chỉ vẽ liên tục khi cần. Thêm tốc độ riêng cho các máy và thu thiết bị tĩnh khi đạp ga.
- Đạt npm test 573/573, npm run build và git diff --check. Kiểm thử tăng tốc, lưu chuyến 24 mẫu, số cụm, hình học và giới hạn tốc độ. Chrome mở 24 mẫu, thử 23 nút, kiểm tra thang nâng, xe buýt ở 390 px, lái xe trộn và mở xe máy ở Đèo Mây. Đã lưu ảnh Showroom trong MD.
- Chưa phát hành. Còn thử FPS trên điện thoại thật, tích hợp quyền sở hữu và tương tác thiết bị với nhiệm vụ nghề nghiệp. Thiết bị đang mô phỏng bằng hoạt ảnh.

## 18/12/2026 · Phase ngoại thành · Đã triển khai bản đồ cục bộ

- [Ngoại thành · Đèo Mây](docs/ngoai-thanh/README.md) trong Khám phá. Thế giới riêng nối trục phía bắc tại x = 640 m, né sân bay. Vòng chân đồi, đèo 3,30 km, đường ven suối và cầu, sáu điểm GPS, vị trí xuất phát và đường vòng riêng cho C1 và đầu kéo. Không sửa tuyến DAT đăng ký.
- Địa hình và xe dùng chung độ cao đường. Chia cảnh đèo theo đoạn 100 m quanh người chơi, gộp cọc, cây, đá và mặt đường, giảm chi tiết ở cấu hình thấp. Thêm lớp núi xa theo thời tiết.
- Đạt npm test 569/569, npm run build, git diff --check. Chrome kiểm tra 1152 × 850, 390 × 844 và 844 × 390, nổ máy, chạy 5 m và phanh, mở sáu mục GPS, tải lại vị trí trước cầu. Khoảng 60 lần gọi requestAnimationFrame/giây trong mẫu 2,2 giây trên máy tính. Chưa đo FPS toàn tuyến hoặc bộ nhớ sau ba vòng trên điện thoại thật.
- Chưa phát hành. Còn thử lái hai chiều toàn tuyến, hoàn thiện ruộng và bãi quay xe.

## 18/12/2026 · Phase thiết kế ngoại thành và xe chuyên dụng · Đã chuyển sang triển khai bản đồ

Đã xuất ba ảnh PNG rộng 2.000 px để xem trong chat và Markdown, kiểm tra kích thước bằng file và giữ bản SVG gốc.

Đã thêm [sơ đồ ba tuyến và 24 mẫu xe](docs/ngoai-thanh/README.md) cùng hướng tối ưu cảnh 3D. Đã xem bố cục SVG trong Chrome, kiểm tra XML, liên kết và git diff --check. Chưa triển khai vào game. Còn khảo sát điểm nối gara, dựng đường, thử xe và đo FPS.

## 18/12/2026 · Bản 55 · Giải trí trên xe · Phase 43.1–43.5

- Đã triển khai cục bộ [Nhạc trên xe](docs/update-55.md) với ảnh bìa và thông tin ID3, danh sách MP3 trong chuyến, ngẫu nhiên, lặp bài, chỉnh âm lượng, phím P và [ ], nút thu gọn và ứng dụng trên điện thoại trong game.
- Giữ sáu kênh tổng hợp. Thêm hai kênh nhạc gốc theo giờ và cấu hình đài HTTPS tùy chọn. Lưu yêu thích và tùy chọn tự đổi đài. Lọc âm theo chuyển động cửa và khoảng cách, giảm nhạc khi gần chỗ rẽ hoặc có cuộc gọi chưa xem.
- Đạt npm test (565/565), npm run build và git diff --check. Chrome Playwright qua car-music.mjs và traffic-audio.mjs với MP3 thật, thẻ ID3 thử nghiệm, đài HTTPS mô phỏng, mất kết nối, chuyển nguồn, kiểm tra bộ lọc và âm lượng mô phỏng, giao diện 320, 390, 844 và 1280 px.
- Chưa phát hành. Không cần SQL mới. Còn thử trên điện thoại thật, với GPS và cuộc gọi trong chuyến, và nguồn đài trực tiếp khi có quyền phát. Phase 15 tiếp tục ở backlog.

## 18/12/2026 · Bản 54 · Tối ưu kỹ thuật · 42.6–42.10

- Đã triển khai cục bộ khôi phục WebGL, lập chỉ mục giao thông bằng Web Worker, giảm dữ liệu vị trí đoàn xe và đo thời gian khung hình.
- Phase 42.6 và 34.8 đã [đo 30 phút trên Apple M4](docs/update-54.md) với Chrome, xe đứng yên, đồ họa thấp và tiết kiệm pin. Đạt 55.755 khung, trung bình 31 FPS. Bộ nhớ GPU đo toàn máy trong 15 phút cuối.
- Đã qua npm test (562/562), npm run build, git diff --check, chạy lại 3 kiểm thử performance54 và hai bài Chrome khôi phục WebGL. Cả hai giữ phiên lái và tiếp tục vẽ, kể cả khi dựng lại sau 8 giây.
- Chưa phát hành. Không cần SQL mới. Còn thử lái qua nhiều vùng trên điện thoại thật và đo lưu lượng phòng nhiều người thực tế. Bản tiếp theo là 55. Phase 15 vẫn ở backlog.

## 18/12/2026 · Bản 53 · Phase 42.5.1 · Đăng nhập Facebook · Pending

Tạm dừng theo yêu cầu. Đã tạo ứng dụng Meta Thế Giới Tài Xế. Quyền `email` và `public_profile` sẵn sàng thử nghiệm. Dừng ở màn hình Thông tin cơ bản. Khi cần, tiếp tục theo [ghi chú Bản 53](docs/update-53.md). Chỉ cập nhật tài liệu, đã kiểm tra bằng `git diff --check`. Không thay đổi cấu hình dịch vụ.

## 18/12/2026 · Bản 53 · Điều khiển và tài khoản · 42.1–42.5.1

- Đã triển khai cục bộ cấu hình tay cầm, vô lăng qua Gamepad API, điều chỉnh trục, vùng chết, độ nhạy và nghiêng điện thoại. Lưu thông số theo thiết bị trong trình duyệt. Hỗ trợ lực bóp cò trong thế giới mở và giữ đủ lực phanh tự động.
- Thêm đăng nhập, liên kết và hủy liên kết Facebook qua Supabase Auth. Giữ hồ sơ theo UID, kiểm tra đăng ký trùng email với tài khoản mật khẩu và thiếu email. Mặc định tắt Facebook.
- Đã qua npm test (559/559), npm run build, npm run test:db với SQL 062 trên PGlite, git diff --check. Chrome với dữ liệu mô phỏng đã thử chọn trục lái, đảo chiều, nghiêng và cân tâm, hủy đăng nhập, liên kết và giới hạn hủy liên kết Facebook.
- Chưa triển khai production. Còn chạy [SQL 062](supabase/migrations/202612180062_facebook.sql), [kiểm tra 062](docs/sql/check-062.sql), cấu hình Meta, Supabase và Vercel theo [hướng dẫn](docs/update-53.md), thử OAuth và thiết bị thật. Phase 15 vẫn ở backlog.

## 18/12/2026 · Bản 52 · Đấu giá xe · 41.1–41.5

- Đã triển khai cục bộ mục Đấu giá xe thanh lý trong gara online. Mỗi phiên kéo dài 10 phút, luân phiên 6 mẫu xe. Có thông tin hư hỏng, năng lượng, phí phục chế, giá bán lại và lãi/lỗ dự kiến.
- Supabase giữ tiền của người dẫn giá, hoàn khi bị vượt giá hoặc đã sở hữu cùng mẫu lúc nhận xe, chặn nhận hai lần. Ghi số đời chủ và lịch sử giao dịch cá nhân. Đồng bộ giá bán lại sau phục chế giữa gara và điện thoại.
- Đã qua npm test (554/554), npm run build, npm run test:db trên PGlite với hai tài khoản và kiểm thử giao diện Chrome bằng dữ liệu mô phỏng ở chiều rộng 320, 375, 844 và 1280 px.
- Chưa triển khai lên máy chủ. Sau 060, chạy [SQL 061](supabase/migrations/202612180061_auctions.sql) rồi [kiểm tra 061](docs/sql/check-061.sql), mong đợi `061 | true`. Còn kiểm tra hai tài khoản thật sau khi triển khai. Không cần thêm biến môi trường hay lịch cron. Phase 15 vẫn ở backlog.

## 18/12/2026 · Bản 51 · Công ty vận tải · 40.6–40.10

- Thêm tên, bốn logo, báo cáo thu chi đội xe và ba chi nhánh mở bằng vốn sau 3/6/10 ca đã nhận lãi. Giữ bốn tài xế NPC và cơ chế tuyển, phân xe, chọn tuyến hiện có. Lương và chi phí xe tách riêng từ lần nhận lãi sau cập nhật.
- SQL 060 và chế độ khách giới hạn 12 giờ ca mới/tài xế/ngày theo giờ Việt Nam, tính doanh thu chi nhánh lúc giao tuyến và bảo toàn lãi ca cũ. Tài khoản online dùng dữ liệu business hiện có.
- Đã chạy npm run build, npm test (552/552), npm run test:db (PGlite, chạy lại 060, thử mở trùng, khóa lãi và giới hạn giờ), git diff --check và Chrome Playwright tests/integration/carrier.mjs (375 × 812, 320 × 640 và 844 × 390).
- Còn chạy [SQL 060](supabase/migrations/202612180060_carrier.sql) sau 059 trên Supabase, [kiểm tra 060](docs/sql/check-060.sql) và triển khai. Chưa kiểm thử trên điện thoại thật. Bản 52 là Đấu giá xe. Phase 15 vẫn ở backlog.

## 18/12/2026 · Bản 50 · Quan hệ NPC · 40.1–40.5

- Thêm tám hồ sơ khách quen taxi và xe ôm, cuộc gọi đặt xe ở Bảng việc và điện thoại, hai lựa chọn hội thoại, điểm thân thiết và hợp đồng riêng. Tên và ngoại hình thống nhất cả lúc lên và xuống xe.
- SQL 059 lưu lượt đi, đánh giá, câu trả lời và tiến độ theo khách trong driver_life.regulars. Máy chủ kiểm tra điều kiện nhận, tuyến và thưởng 120.000 ₫ mỗi ba chuyến hợp đồng đạt ít nhất 4 sao. Chế độ khách lưu thử riêng trên máy.
- Đã chạy npm run build, npm test (550/550), npm run test:db (PGlite, chạy lại migration, từ chối khách lạ và hợp đồng chưa mở, trả thưởng), git diff --check và Chrome Playwright tests/integration/regulars.mjs. Thử giao diện dọc và ngang, dùng hồ sơ mẫu và đặt xe tại từng điểm GPS.
- Còn chạy [SQL 059](supabase/migrations/202612180059_regulars.sql) sau 058, [kiểm tra](docs/sql/check-059.sql) trên Supabase, phát hành và thử trọn tuyến trên điện thoại thật. Bản 51 là Công ty vận tải. Phase 15 vẫn ở backlog.

## 18/12/2026 · Bản 49 · Cứu thương và cứu hỏa · 39.6–39.10

- Thêm Tổng đài khẩn cấp trong Nghề nghiệp, có thông tin cuộc gọi, tuyến, mục tiêu thời gian, tiền công và điều kiện nhận ca. Xe cấp cứu và xe chữa cháy dùng thân xe, thiết bị riêng theo ca, giữ thông số lái của xe đang chọn.
- Cấp cứu có cảnh nâng bệnh nhân lên cáng, mở cửa sau, gập chân cáng khi lên xe và bàn giao. Cứu hỏa có cụm bơm, vòi nối xe, người phun và ngọn lửa giảm dần. Chỉnh góc quay để tránh bàn đạp trên điện thoại ngang.
- Kết quả sau ca hiển thị số giây thực tế so với mục tiêu và hư hỏng phát sinh. Dùng luồng thanh toán dịch vụ cũ, không thêm SQL hay biến môi trường.
- Kiểm tra cục bộ bằng npm run build, npm test (549/549), npm run test:db (PGlite), git diff --check và tests/integration/dispatch.mjs trên Chrome ngang 844 × 390. Thử nhận cả hai ca từ tổng đài, đặt xe tại từng điểm GPS, xem hoạt cảnh và kết quả. Còn triển khai và lái trọn tuyến trên thiết bị thật.
- Bản 50 tiếp theo là Quan hệ NPC. Phase 15 vẫn ở backlog.

## 18/12/2026 · Bản 48 · Nông nghiệp · 39.1–39.5

- Thêm nông trại Đồng Nam, ruộng lúa, vườn cam và chợ trên bản đồ nghề nghiệp. Hai ca tải C1 kích hoạt máy gặt hoặc máy kéo chạy tự động, có chuyển động thu hoạch, lên hàng, bán và thay đổi tải trọng.
- Giá từng lô chốt khi nhận ca, cước tính riêng. Nguồn cung theo hồ sơ đổi sau khi kết ca, giới hạn ba bậc mỗi chiều. SQL 058 kiểm tra xe, XP, thứ tự điểm và trả công.
- Đã chạy npm run build, npm test (547/547), npm run test:db (PGlite, gồm chạy lại migration), git diff --check và Chrome Playwright tests/integration/agriculture.mjs cho lúa và cam (--citrus). Kiểm thử Chrome giả lập 844 × 390 và đặt xe vào từng điểm GPS.
- Còn chạy [SQL 058](supabase/migrations/202612180058_agriculture.sql) sau 057 trên Supabase, [kiểm tra 058](docs/sql/check-058.sql), triển khai và lái thử toàn tuyến trên thiết bị thật. Bản 49 là cứu thương và cứu hỏa. Phase 15 vẫn ở backlog.

## 18/12/2026 · Bản 47 · Xây dựng · 38.6–38.10

- Đã triển khai cục bộ hai ca Kho công nghiệp → Công trường Bến Cảng → Bến cảng. Xe ben hoặc tải C1 chở đất đá, tải C1 gắn bồn trộn bê tông theo ca. Máy xúc có ba thao tác, thùng ben nâng và mở cửa, bồn quay và xả. Tải trọng thay đổi theo chặng.
- Hiện trước mốc công trình sau khi đổ hàng. Kết ca mới lưu tiến độ, tối đa 4/4. SQL 057 kiểm tra xe, XP, điểm dừng và thứ tự, ghi tiến độ cùng giao dịch trả công.
- Đã chạy npm run build, npm test (545/545), npm run test:db (PGlite, chạy lại migration và kiểm tra lưu tiến độ), Chrome Playwright tests/integration/construction.mjs cho cả xe ben và xe trộn (--mixer), git diff --check. Chrome mô phỏng màn hình ngang 844 × 390, đặt xe tại từng điểm GPS.
- Còn chạy [SQL 057](supabase/migrations/202612180057_construction.sql) sau 056 trên Supabase, [kiểm tra](docs/sql/check-057.sql), triển khai và lái thử trọn tuyến trên điện thoại thật. Bản tiếp theo là 48 · Nông nghiệp. Phase 15 vẫn ở backlog.

## 18/12/2026 · Bản 46 · Sân bay Bắc Thành · 38.1–38.5

- Đã triển khai cục bộ đường nối, nhà ga, tháp điều khiển, sân đỗ B2, kho, đường băng và máy bay TX246. Thêm điểm GPS, vùng va chạm và hoạt cảnh khách, vali, kiện hàng.
- Thêm bốn nghề đón khách theo lịch bay, vận chuyển hành lý, xe buýt sân đỗ và vận tải hàng không. SQL 056 kiểm tra xe, XP, lịch bay, thứ tự điểm dừng và trả công.
- Đã chạy npm run build, npm test (544/544), npm run test:db (PGlite, gồm chạy lại 056), Chrome Playwright tests/integration/airport.mjs (844 × 390, đặt xe tại từng điểm của ca hành lý) và git diff --check.
- Còn chạy [056](supabase/migrations/202612180056_airport.sql) trên Supabase sau 055, [kiểm tra kết quả](docs/sql/check-056.sql), triển khai và lái thử trọn tuyến trên điện thoại thật. Phase 15 tiếp tục ở backlog.

## 18/12/2026 · Bổ sung sau Bản 45 · Đồ họa và lối tắt tài xế

- Thay các dải mái ngói chồng mặt bằng một khối liền, chỉnh bóng đổ, lọc cạnh trong bước xử lý hình ảnh, giảm nhiễu mặt đường ướt theo kích thước điểm ảnh và tách độ sâu vạch sơn. Bổ sung chi tiết tường bên và sau nhà.
- Nghề nghiệp và Gara dùng lưới nút cùng kích thước có biểu tượng. Rút tên nút xuống “Hành trình của tôi”. Tách trạng thái điểm xuất phát khỏi nút vào nhà.
- Đạt npm run build, npm test (542/542), git diff --check. Chrome chạy journey-visuals (320, 390, 844, 1260 px, cảnh nhà và bật mưa), delivery-plan, bike-reverse và passenger-service. Đã xem ảnh trên Chrome mô phỏng mobile. Còn kiểm tra nhấp nháy khi lái lâu trên điện thoại thật và các GPU khác.
- Không cần SQL. Giữ nguyên kế hoạch Bản 46 và backlog Phase 15.

## 18/12/2026 · Bản 45 · Phase 37.1–37.5 · Đã triển khai cục bộ

- Cầu nâng chờ tàu, hầm chuyển sáng, đường thi công luân phiên, biển điện tử, đường hạn chế xe trên 3,5 t theo giờ. Thêm điểm tiếp cận trên bản đồ, GPS tránh đường cấm và barie cho người chơi cùng tín hiệu dừng cho NPC trục chính.
- Đạt npm run build, npm test (542/542 gồm 6 bài mới), git diff --check. Chrome chạy tests/integration/infrastructure.mjs ở 844×390, đưa xe tới bốn loại công trình và kiểm tra lỗi thực thi.
- Chưa thử trên điện thoại thật, chưa đồng bộ chu kỳ công trình giữa máy trong Đoàn xe. Tải trọng dùng khối lượng mô phỏng của mẫu xe. Không thêm SQL. Bản 46 tiếp theo là sân bay. Phase 15 vẫn ở backlog.

## 18/12/2026 · Bản 44 · Phase 36.6–36.10 · Đã triển khai cục bộ

- Nhận diện hàng xe chậm theo làn, bật xi nhan trước khi vượt, tránh tại chỗ khi xe hai bánh ngã, nhắc còi khi người chơi chắn đường và nhường xe cấp cứu. Chưa định tuyến NPC qua phố khác khi hiện trường chặn kín đường.
- Đạt npm run build, npm test (536/536, gồm 24 bài traffic-ai), git diff --check. Chrome chạy tests/integration/traffic-audio.mjs qua OfflineAudioContext xác nhận cả hai còi nhỏ dần theo khoảng cách và im khi tắt âm lượng xe lưu thông. Còn thử nghe trên thiết bị thật.
- Không thêm SQL. Bản 45 tiếp theo. Phase 15 vẫn ở backlog.

## 18/12/2026 · Bản 43 · Phase 36.1–36.5 · Đã triển khai cục bộ

- Thêm độ sâu vùng ngập theo mưa, lực cản theo gầm xe, nước bắn theo tốc độ, gió ngang khi xe chạy, sạt lở và cây đổ chắn hai làn. GPS tránh đường đóng và báo khi không có lối vòng.
- Đạt npm test (532/532), npm run build, 10 kiểm thử vùng và thời tiết, git diff --check. Chrome qua tests/integration/storm.mjs mô phỏng 844×390, chọn mưa và đưa xe tới ba sự kiện dựng sẵn.
- Chướng ngại thời tiết chỉ ở chế độ chơi đơn. Còn thử cảm giác lái trên điện thoại thật. Không thêm SQL. Tiếp theo là Bản 44. Phase 15 vẫn ở backlog.

## 17/12/2026 · Kế hoạch Bản 43–55

- Ghi 13 bản và 66 phase nhỏ vào [kế hoạch tổng thể](Vietnam-Driving-Online-Master-Plan.md), gồm Facebook ở 42.5.1 và giải trí trên xe ở 43.1–43.5. Phase 15 vẫn ở backlog.
- Đối chiếu số phase, kiểm tra phím J đang dùng cho gạt mưa và chạy `git diff --check`. Chỉ cập nhật tài liệu. Các bản này chưa triển khai.

## 17/12/2026 · Bản 41–42 · Phase 34.1–34.8

- Bản 41 đã triển khai cục bộ. Nghề nghiệp → Giải đua cá nhân, tuyến 900 m chia ba đoạn. VF 3, Xforce và BMW 330i có mục tiêu riêng. Lưu tối đa sáu tháng theo hồ sơ trên trình duyệt, giữ đường chạy tốt nhất của tháng hiện tại cho xe bóng ma.
- Bản 42 đã triển khai dùng chung hình học người và bánh xe, ưu tiên cảnh phía trước theo hướng tiến/lùi, giảm đổi ô liên tục ở ranh giới và thêm dần ô cảnh theo khung hình.
- Build đạt, npm test đạt 529/529, Chrome tests/integration/sprint.mjs đạt với tiến độ lái mô phỏng qua các cổng, lưu kỷ lục và đua lại. node --expose-gc tools/soak-world.mjs chạy 60 phút mô phỏng với 1.693 lần chuyển ô. Heap Node sau thu gom từ 54,69 MiB ở phút 10 lên 54,80 MiB ở phút 60.
- Còn đo FPS và bộ nhớ GPU trong phiên WebGL 30–60 phút trên thiết bị thật. Không cần SQL mới. Phase 15 vẫn ở backlog.

## 17/12/2026 · Bản 40 · Phase 33.4–33.7 · Đã triển khai cục bộ

- **33.4–33.5** Mở Khu vui chơi từ Nghề nghiệp, Hồ Sen Plaza khi mở cửa hoặc bàn lật ô ở công viên. Hai trò 2D nhìn từ trên xuống hỗ trợ chạm để ngắm và chỉnh góc, lực. Bowling hạ 10 ky trong 2 lượt nhận cúp. Bi-a đưa 3 bi màu vào lỗ trong 10 lượt nhận bi số 8.
- **33.6** Máy gắp thú có 3 lượt mỗi ván, thưởng gấu mật ong, dâu hoặc bạc hà theo vị trí gắp. Các trò miễn phí, mỗi mẫu giữ một món, không cộng tiền hoặc XP.
- **33.7** Nhà và phòng trọ có Tủ trưng bày với 5 mẫu, điều kiện nhận và kệ trong phòng khách 3D. Giữ 9 kỷ vật cũ. Chơi khách lưu trên trình duyệt, tài khoản đồng bộ theo cơ chế kỷ vật. Máy chủ chỉ kiểm tra mã quà và giá trị hợp lệ, không xác minh kết quả chơi.
- **Kiểm tra** Build, kiểm thử vật lý, tính điểm, tách tài khoản và test:db trên PGlite. Đã chạy 055 hai lần, kiểm tra gộp kỷ vật, chặn mã quà trong dấu khám phá và giá trị sai. Chrome giả lập cảm ứng dọc và ngang đã thử ngắm, chơi cả ba trò, tải lại, xem cúp trong tủ và phòng khách 3D.
- **Còn lại** Sau 054 chạy [SQL 055](supabase/migrations/202612170055_arcade.sql) và [kiểm tra 055](docs/sql/check-055.sql) trên Supabase trước khi triển khai. Cần thấy arcade bằng true. Chưa triển khai Vercel hoặc thử đồng bộ tài khoản thật trên hai thiết bị. Phase 15 vẫn ở backlog.

## 17/12/2026 · Bản 39 · Phase 33.1–33.3 · Đã triển khai cục bộ

- **33.1** Nghề nghiệp → Kinh doanh → Cho thuê xe. Chọn một hoặc nhiều xe dự phòng, mỗi xe một hợp đồng. Loại xe khởi đầu, xe đang lái, đang chạy ca, hết năng lượng hoặc hỏng hoàn toàn. Xe cho thuê được khóa đến khi chủ xe nhận lại. Dùng chung cơ chế giữ xe với đội vận tải và gỡ tin rao bán.
- **33.2** Khách NPC được thể hiện qua hợp đồng 2, 6 hoặc 12 giờ thực. Hiển thị giờ trả theo giờ Việt Nam, thời gian còn lại và số xe chờ nhận. Không tự gia hạn.
- **33.3** Cọc bằng 4 giờ tiền thuê, giữ riêng và hoàn đủ cho khách khi tất toán. Khấu hao 20% tính vào chi phí, không trừ thêm độ bền. Thu lãi một lần, xem sổ theo xe và giao dịch trong ví. Supabase kiểm tra quyền sở hữu, thời hạn và số tiền cho tài khoản online. Chơi khách vẫn dựa vào đồng hồ và dữ liệu trình duyệt.
- **Kiểm tra** Build, kiểm thử hợp đồng và test:db trên PGlite gồm chạy migration hai lần, khóa chọn và bán xe, từ chối nhận sớm, chống trả tiền lặp. Chrome 375 × 812 giả lập cảm ứng đã thử thuê VF 3, giả lập hết hạn trong phiên khách, nhận xe và kiểm tra số dư, bố cục không tràn ngang.
- **Còn lại** Sau 053 chạy [SQL 054](supabase/migrations/202612170054_rentals.sql) rồi [kiểm tra 054](docs/sql/check-054.sql) trên Supabase. Cần thấy rentals bằng true. Chưa triển khai Vercel hoặc thử trên tài khoản thật. Phase 15 vẫn ở backlog.

## 17/12/2026 · Bản 37 và 38 · Đã triển khai cục bộ

- **32.1–32.4** Chọn xe tải C1 trong Nghề nghiệp, nhận ca xe ép rác khu dân cư (150 XP), quét rửa đường khu thương mại (200 XP) hoặc bảo trì đèn tuyến cảng (250 XP). Thùng ép, chổi và vòi phun, cần nâng hoạt động khi dừng trong 7 m, kéo phanh tay rồi bấm nút tác nghiệp. GPS lần lượt chỉ 2 điểm, sau đó về đích kết ca. Đơn giao rác phân loại cũ vẫn riêng. Tài khoản lưu số điểm hoàn thành trên máy chủ, khách lưu trên trình duyệt.
- **SQL Bản 37** Sau 052 chạy [SQL 053](supabase/migrations/202612170053_municipal.sql) rồi [kiểm tra 053](docs/sql/check-053.sql). Cần thấy municipal bằng true trước khi triển khai. RPC kiểm tra ca, thứ tự, vị trí, tốc độ và điều kiện kết ca. Phanh tay và hoạt cảnh được kiểm tra phía game.
- **32.5–32.7** Cài đặt mô phỏng → Tiện ích xe → Sự cố xe trên đường, mặc định tắt. Hỗ trợ ô tô chơi đơn trong Khám phá và Nghề nghiệp, trừ xe buýt mượn theo ca, lái thử và hướng dẫn. Sau 3 km hoặc thử khi dừng, xe có thể thủng lốp trước phải, hết ắc quy 12 V hoặc quá nhiệt (trừ xe điện). Xuống xe, đến vòng vàng, kiểm tra và thay lốp hoặc mở ca-pô, kiểm tra rồi kích bình hay làm mát. Có thể xuống sửa khi chưa lấy vé hoặc chưa đỗ tại điểm giao. Tùy chọn lưu trên trình duyệt, sự cố chỉ trong phiên và không thay đổi độ bền hay số dư. Bản 38 không cần SQL.
- **Kiểm tra** Build, 520/520 kiểm thử, test:db trên PGlite gồm chạy 053 hai lần, từ chối sai vị trí, sai thứ tự, kết ca sớm và kiểm tra gửi lại. Chrome giả lập cảm ứng 844 × 390 đã thử ca quét đường qua cả hai điểm và kích bình tại bãi Hồ Sen chưa lấy vé. Kịch bản đặt xe và nhân vật tại điểm kiểm tra. Còn thử toàn tuyến trên điện thoại thật, chạy SQL trên Supabase và triển khai Vercel. Phase 15 vẫn ở backlog.

## 17/12/2026 · Bản 35 và 36 · Đã triển khai cục bộ

- **31.1–31.4** Đơn Container kho – cảng dùng đầu kéo cải biến từ xe tải C1. Lùi vào chốt ở ô vàng, kéo phanh tay và ghép. Moóc 3.200 kg có trục bánh riêng, cắt góc khi cua, giảm gia tốc và chặn gập quá mức. Có thể tháo tạm, xuống kiểm tra chốt trong 3 m, tìm và ghép lại. Góc nhìn lùi trên cao cho thấy toàn bộ xe. Giao khi căn thẳng trong ô và kéo phanh tay.
- **31.5–31.7** Đơn Chở vật liệu có cửa kho ở điểm lấy hàng. Dừng trong 10 m, xuống xe, đến cửa trong 3 m và vào kho. Trong kho 2D nhìn từ trên xuống, đi sang phải, Enter lên xe nâng, WASD hoặc phím mũi tên di chuyển, Space nâng hạ. Có nút cảm ứng. Xếp A và C đúng ô, đủ 2.600 kg, ra kho và lên xe tải xác nhận. Có thể trả pallet nhầm về kệ.
- **Lưu trữ** Không có SQL mới. Dùng đơn, tải và tiền thưởng hiện có. Trạng thái kiểm tra chốt, tháo tạm và xếp từng pallet chỉ trong phiên. Máy chủ vẫn xác thực giao dịch nhận và giao hàng hiện có, chưa kiểm chứng từng thao tác mô phỏng. Tiếp tục đơn container đã nhận sẽ ghép lại moóc ở đầu tuyến.
- **Kiểm tra** Build thành công, 515/515 kiểm thử đạt, gồm vật lý, va chạm, ghép tháo, quá tải và trả pallet. Chrome 844 × 390 giả lập cảm ứng đã thử ghép, tháo tạm, ghép lại, giao container và vào kho, xếp hàng rồi lên xe xác nhận. Kịch bản đặt xe tại các điểm kiểm tra. Đã kiểm tra hai chiều khởi tạo kho và cảng. Còn lái trọn tuyến trên điện thoại thật và thử tài khoản Supabase. Chưa triển khai Vercel. Phase 15 vẫn ở backlog.

## 17/12/2026 · Bản 34 · Phase 30.5–30.7 · Đã triển khai cục bộ

- **30.5** Trong Hành trình của tôi, đỗ gọn ở Hồ Sen rồi lấy vé trước khi xuống xe trong ô. Phút thực đầu 1.000 ₫, mỗi phút tiếp theo 500 ₫, tối đa 5.000 ₫. Trả vé tại ô hoặc trong GPS, Chìa khóa. Vé vẫn tính giờ đến khi thanh toán kể cả khi thoát game. Khám phá miễn phí.
- **30.6** P1 và P2 mỗi tầng 22 ô, đèn xanh khi trống và đỏ khi xe chiếm chỗ. Bảng và GPS đếm theo xe của người chơi trong phiên, chưa đồng bộ chỗ đỗ giữa người chơi.
- **30.7** Ghi nhớ điểm xuống xe trong phiên. T → GPS → Tìm xe của tôi hiển thị hướng và khoảng cách, tìm lối đi bộ gần xe trong phạm vi 24 m.
- Kiểm tra đạt build, 510/510 kiểm thử, test:db gồm chạy migration hai lần, từ chối sai vị trí và chống trừ tiền lặp. Chrome 844 × 390 giả lập cảm ứng kiểm tra lấy vé, xuống xe, trả vé qua GPS và tìm xe.
- Còn chạy [SQL 052](supabase/migrations/202612170052_parking.sql) sau 051 trên Supabase và [kiểm tra](docs/sql/check-052.sql) để xác nhận parking bằng true. Chưa triển khai Vercel. Phase 15 vẫn ở backlog.

## 17/12/2026 · Bản 33 · Phase 30.1–30.4 · Đã triển khai cục bộ

- **30.1** Tuyến cao tốc phía nam Hồ Sen có trạm Tây, Đông và Nam. Dùng M → Cao tốc Hồ Sen để chọn trạm. Ô tô đi làn ETC phía trong hoặc dừng ở làn thủ công phía ngoài để nhận thẻ và xác nhận ra.
- **30.2** Điểm vào được ghi khi xe qua trạm trong phiên lái. Nghề nghiệp tính 10 ₫/m theo chiều dài tim đường giữa các trạm. Tây–Đông 564 m, Tây–Nam 352 m, Đông–Nam 362 m. Quay ra cùng trạm và chơi Khám phá được miễn phí. Máy chủ kiểm tra cặp trạm, tọa độ ra do game gửi, số dư và mã giao dịch. Chưa xác thực độc lập hành trình vào trạm trên máy chủ.
- **30.3** Trạm nghỉ có đường dẫn, bãi đỗ, nhà dịch vụ và ghế ngồi cho nhân vật đi bộ. Chưa có nội thất nhà dịch vụ.
- **30.4** Làn khẩn cấp có vạch vàng và nhắc nhở. Xe CSGT chạy vòng trên tuyến khi bật giao thông NPC và tham gia kiểm tra vi phạm. Giới hạn trong game là 90 km/h trên tuyến và 40 km/h gần trạm.
- Chạy [SQL 051](supabase/migrations/202612170051_expressway.sql) sau 050 và [kiểm tra](docs/sql/check-051.sql) trước khi triển khai. Kết quả mong đợi là 051 và expressway bằng true.
- Kiểm tra cục bộ với `npm test`, `npm run build`, `npm run test:db`, `git diff --check`, Chrome `tests/integration/expressway.mjs` trên màn hình ngang 844×390. Kiểm tra nhận thẻ, trạm nghỉ, ETC và một lần trừ tiền khách bằng cách đặt xe ở từng vị trí. PGlite kiểm tra giao dịch lặp và sai cửa ra. Chưa chạy trên Supabase thật, điện thoại thật hoặc Vercel. Phase 15 vẫn trong backlog.

## 17/12/2026 · Bản 32 · Phase 29.5–29.7 · Đã triển khai cục bộ

- **29.5** Bến Tây và Đông tại Hồ Sen trong Nghề nghiệp và Khám phá có vùng Đô thị. Có đường dẫn, vòng quay đầu, quầy vé, ký hiệu trên bản đồ nhỏ và điểm GPS trên bản đồ M.
- **29.6** Dừng tại quầy để mua vé 5.000 ₫ trong Nghề nghiệp hoặc lấy vé miễn phí ở Khám phá. Lái ô tô hoặc xe hai bánh vào ô vàng và dừng hẳn theo hướng qua sông. Phà tự chạy 14 giây rồi cho lái lên bờ. Không cộng quãng đường lái khi phà di chuyển. Khám phá khôi phục ở bờ an toàn khi đóng giữa chuyến. Chưa đồng bộ phà trong Đoàn xe.
- **29.7** Có thuyền đánh cá, tàu hàng, gợn nước và góc nhìn rộng khi qua sông ở chế độ sau xe.
- Trước khi deploy, chạy [migration 050](supabase/migrations/202612170050_ferry.sql) sau 049 rồi [kiểm tra](docs/sql/check-050.sql). Mong đợi phiên bản 050 và ferry bằng true. Dùng cơ chế khóa hồ sơ và sổ giao dịch hiện có để trừ vé một lần.
- Kiểm tra cục bộ với `npm test`, `npm run build`, `npm run test:db`, `git diff --check` và Chrome `tests/integration/ferry.mjs` ở 844×390, tiết kiệm pin. Đã thử mua vé khách, lái lên, dừng và cập bến. PGlite kiểm tra mua lặp, sai bờ và xe chưa dừng. Chưa chạy trên Supabase thật, điện thoại thật hoặc Vercel. Phase 15 vẫn trong backlog.

## 17/12/2026 · Bản 31 · Phase 29.1–29.4 · Đã triển khai cục bộ

- **29.1** Đặt đường ray, sân ga và nhà ga trên đoạn đường phù hợp trong Nghề nghiệp và Khám phá. Mở bản đồ bằng M, chọn Đường sắt rồi chọn Ga Liên Vùng để đặt GPS tới điểm trước vạch dừng.
- **29.2** Tàu ba toa qua đường ngang vào giờ chẵn trong game, khoảng 80 giây mô phỏng mỗi lượt. Có còi, tiếng bánh ray, rung camera nhẹ ở gần. Tôn trọng âm lượng môi trường và tùy chọn giảm chuyển động.
- **29.3** Đèn đỏ luân phiên và chuông báo trước khi barie hạ. Xe, xe hai bánh và người đi bộ có kiểm tra va chạm. Barie nâng khi đuôi tàu đã qua.
- **29.4** NPC hai chiều dùng cùng lịch tàu để chờ sau vạch rồi tiếp tục chạy. Giữ quy tắc phòng online hiện có về xe NPC.
- Đã qua 499/499 kiểm thử với `npm test`. Đã chạy `node --test tests/railway.test.js`, `npm run build`, `git diff --check` và Chrome `tests/integration/railway.mjs` trên hồ sơ khách, màn hình ngang 844×390, tiết kiệm pin. Đã kiểm tra chọn ga, cảnh tàu và tín hiệu Web Audio. Còn kiểm tra trực tiếp âm lượng trên điện thoại thật và chơi cùng đoàn. Chưa deploy, không cần SQL. Phase 15 vẫn trong backlog.

## 17/12/2026 · Phase 35.1 và 35.2 · Đã triển khai cục bộ

- **35.1** Xe hai bánh giao hàng và tài xế ô tô giao tận tay dùng cảnh 3D có động tác lấy hàng khi có giỏ hoặc thùng, đưa hàng, nhận và gật đầu. Đợi cảnh kết thúc rồi xác nhận giao dịch bằng mã đơn hiện có. Giữ cảnh trong lúc xác nhận, sau đó mở biên nhận cho người chơi chọn tiếp. Giữ cảnh cốp xe và các nhiệm vụ chuyên dụng riêng.
- **35.2** Sơ đồ nhìn từ trên xuống đi cùng camera lùi ở số R. Hai vệt dự báo góc trước trong 2,5 m lùi theo góc lái và kích thước xe. Đỏ khi gần vật cản. Chạm để phóng to, thu gọn hoặc mở lại. Dùng chung cho Nghề nghiệp, Khám phá và Trường lái.
- Đã chạy 494 kiểm thử với `npm test`, `npm run build` và `git diff --check`. Chrome cục bộ với `tests/integration/delivery-reverse.mjs` kiểm tra giao trà sữa trên xe đạp điện, xe tay ga và VF3, biên nhận và lịch sử khách. `tests/integration/reverse-mobile.mjs` kiểm tra Khám phá và sân tập với tiết kiệm pin, các cỡ 390×844, 844×390 và 568×320.
- Còn kiểm tra trên điện thoại thật, đơn ghép online, mất mạng và thử lại với Supabase. Chưa triển khai Vercel. Không đổi SQL. Giữ Phase 15 trong backlog.

## 17/12/2026 · Sửa bổ sung Bản 19 · Rẽ phải xe đạp điện

- Khi giữ hai hướng cùng lúc trên xe hai bánh, ưu tiên hướng vừa nhấn. Hiện nút được nhận trên màn hình. Xe đạp và xe đạp điện có thể đi chậm qua cạnh vật cản nếu còn lối trống, vẫn dừng khi bị chắn phía trước.
- Thử vùng chạm trên Vercel bằng hồ sơ khách riêng. Cục bộ đã tái hiện kẹt sát lan can và hai hướng triệt tiêu nhau. Chưa thấy riêng xi nhan Z rồi X khóa phím trên đường trống.
- Đã qua npm test (488), npm run build, git diff --check và Chrome tests/integration/ebike-turn.mjs với ↑, Z, X, →, chuyển hướng khi còn giữ ← và cảm ứng đa điểm. Chưa xác nhận trên đúng đoạn đường của người chơi. Chưa deploy, không cần SQL.

## 17/12/2026 · Kế hoạch Bản 31–42 · Mốc lập kế hoạch

- Đã ghi 4 đợt và 43 phase nhỏ vào [kế hoạch tổng thể](Vietnam-Driving-Online-Master-Plan.md). Đã kiểm tra thứ tự và tính đầy đủ của mã phase từ 29.1 đến 34.8.
- Đã triển khai cục bộ Bản 31–42. Phase 15 chuyển tên miền vẫn ở backlog. Chỉ cập nhật tài liệu.

## 17/12/2026 · Bản 30 · Phase 28.4–28.6 · Đã kiểm tra cục bộ

- Khám phá lưu khi tab chuyển sang nền. Kiểm thử khôi phục ngoại tuyến xác nhận cùng thế giới, vị trí, hướng xe, phương tiện, năng lượng, hư hỏng và thời tiết. Đoàn xe thử cả mất kết nối ngắn và ghế hết hạn sau 36 giây mô phỏng.
- Build `13.0.0.mxraamxa`, Chrome cục bộ 390 × 844, ngoại tuyến sau tải tài nguyên, đồ họa thấp, mục tiêu 24 FPS, mã thế giới `release-30`. Hai lần từ bấm mở đến hết màn hình tải mất 1.304 và 1.212 ms cho chuyến mới, 1.059 và 1.007 ms cho lái tiếp. Sa hình trên Vite dev đo riêng từ lúc dựng mô phỏng tới khung hình đầu, Xforce 206 và 332 ms, xe số sàn 356 ms.
- Đã qua npm test (486), npm run test:db (PGlite xác nhận gửi lại mua xe, sửa xe, bố trí nhà không ghi trùng), npm run build, npm run test:browser, chạy lại beta-pages có mô phỏng ẩn tab và git diff --check.
- Không thêm SQL. Chưa deploy hoặc thử Supabase và mạng di động thật. Còn đo nhiệt, pin và chuyển ứng dụng trên máy thật. Phase 15 vẫn ở backlog.

## 17/12/2026 · Bản 29 · Phase 28.1–28.3 · Đã triển khai cục bộ

- Cho đổi chỗ ga và phanh, chuyển cụm đi bộ và xe hai bánh sang phải, tăng tương phản và giảm rung. Bổ sung tiết kiệm pin mục tiêu 24 FPS với tỉ lệ điểm ảnh tối đa 0,85×. Sửa chồng chỉ số FPS lên nút di chuyển ở màn hình ngang 568 × 260.
- Đã qua npm test (486), npm run build, git diff --check và tests/integration/beta-mobile.mjs với SAVER=0 và SAVER=1 trên Chrome cảm ứng mô phỏng. Đã thử giữ phanh chân khi đổi phanh tay ở 7 kích thước, gồm cả sa hình số sàn với chế độ tiết kiệm.
- Chưa deploy. Không cần SQL mới. Chưa đo nhiệt và thời lượng pin trên máy thật. Phase 15 giữ trong backlog.

## 17/12/2026 · Bản 28 · Phase 27.4–27.6 · Đã triển khai cục bộ

- Trưởng đoàn chia sẻ tối đa 5 điểm từ bản đồ. Bảng đoàn hiển thị từng chặng và những xe đang chờ, chỉ chuyển chặng khi cả đoàn dừng trong 12 m. Nối lại theo phiên cũ hoặc thử vào lại phòng sau khi phiên hết hạn.
- Đã qua npm test (484), npm run build, npm run test:db (SQL 049 chạy hai lần, quyền trưởng đoàn, chờ xe, chống chuyển lặp), git diff --check và tests/integration/beta-convoy.mjs với hai phiên Chrome, PGlite và gián đoạn RPC mô phỏng. Đã xác nhận giữ mã ghế và tuyến khi nối lại.
- Chưa deploy, chưa thử mạng di động hoặc Supabase thật. Chạy 202612170049_shared_route.sql sau 048 rồi kiểm tra docs/sql/check-049.sql. Phase 15 vẫn trong backlog.

## 17/12/2026 · Bản 27 · Phase 27.1–27.3 · Đã triển khai cục bộ

- Nhà ở có mục Trang trí để xem trước, đổi chỗ, áp dụng và lưu ba mẫu mỗi nhà. Xem nhà 3D có bốn chế độ đèn theo phòng, gồm cả tầng trên. Mẫu và đèn lưu riêng trên máy theo hồ sơ.
- Đã qua npm test (483), npm run test:db (SQL 048 chạy hai lần, kiểm tra quyền sở hữu, số dư, trùng ô và sai danh sách đồ), npm run build, git diff --check và Chrome mô phỏng 390 × 844 trong tests/integration/decor.mjs (lưu, mở, áp dụng mẫu và tách đèn bếp với phòng khách).
- Chưa deploy hoặc chạy trên Supabase thật. Chạy 202612170048_decor.sql sau 047 rồi kiểm tra docs/sql/check-048.sql. Cần xem ánh sáng trên điện thoại thật. Phase 15 giữ trong backlog.

## 17/12/2026 · Bản 26 · Phase 26.4–26.6 · Đã triển khai cục bộ

- Điều chỉnh lịch NPC cuối tuần, bổ sung trò lật ô ở sân chơi và chợ phiên tại Chợ Hoa Nắng. Bản đồ hiển thị hoạt động và giờ phiên.
- Đã qua npm test (480), npm run build, git diff --check và tests/integration/neighborhood.mjs trên Chrome mô phỏng 320 × 640 và 640 × 320. Đã kiểm tra thao tác lật ô, chiều rộng hộp thoại và bốn lựa chọn chợ phiên.
- Chưa kiểm tra cảnh 3D trên điện thoại thật, chưa deploy. Không cần SQL mới. Phase 15 vẫn trong backlog.

## 17/12/2026 · Bản 25 · Phase 26.1–26.3 · Đã triển khai cục bộ

- Gara có bảng so sánh hai xe và chế độ lái thử xe nguyên bản tách khỏi hồ sơ. Lịch sử hiển thị 20 dịch vụ gần nhất cho xe đang chọn, lưu trên máy với khách và đọc từ sổ giao dịch với tài khoản.
- Đã qua npm test (476), npm run test:db (chạy SQL 047 hai lần, tách tài khoản, đối chiếu phí), npm run build, npm run test:browser, Chrome mô phỏng 390 × 844 trong tests/integration/garage-tools.mjs và git diff --check.
- Chưa triển khai lên Vercel hoặc Supabase. Chạy 202612170047_maintenance.sql sau 046 rồi kiểm tra docs/sql/check-047.sql. Giao dịch cũ thiếu mã xe được bỏ qua. Chưa thử trên điện thoại thật. Phase 15 giữ trong backlog.

## 17/12/2026 · Bản 24 · Phase 25.4–25.6 · Đã triển khai cục bộ

- Điện thoại có taxi và xe ôm hẹn sau 1 hoặc 3 phút. Supabase xác nhận thời điểm đón của tài khoản. Mô phỏng kiểm tra ô bên phải và xe chắn đường lên xe. Biên nhận và lịch sử chuyến mới giải thích sao theo vị trí trả khách, thời gian và hư hỏng.
- Đạt 473 bài logic, build, git diff --check và SQL PGlite gồm chạy 046 hai lần, kiểm tra hai mức hẹn, chặn đón sớm và lưu đánh giá. Chrome đạt desktop, ngoại tuyến, hai cấu hình mobile dọc/ngang, đoàn xe. Đã thử hồ sơ khách tải lại trang và mô phỏng đến giờ đón. Kiểm tra vị trí Xforce tại 8 trạm.
- Cần chạy [046](supabase/migrations/202612170046_passenger.sql) sau 045 trên Supabase rồi [kiểm tra](docs/sql/check-046.sql). Không thêm biến môi trường. Chưa triển khai Vercel, chạy trên Supabase thật hoặc thử điện thoại thật. Phase 15 giữ trong backlog.

## 17/12/2026 · Bản 23 · Phase 25.1–25.3 · Đã triển khai cục bộ

- Chọn tuyến ghép trên bảng việc và điện thoại, xem quầy 3D khi nhận bánh mì, đồ ăn, trà sữa và xem lãi ước tính từng chặng. Cố định tên bưu kiện theo tuyến. Giữ giao dịch hiện có.
- Đạt 469 bài logic gồm mô phỏng giao đủ ba chặng, build, Chrome desktop, ngoại tuyến, mobile dọc/ngang hai cấu hình và đoàn xe. Sau chỉnh bố cục quầy ngang, chạy lại build và bài Chrome delivery-plan với hồ sơ khách, xác nhận chọn tuyến trên điện thoại, quay lại từ quầy và nhận ba đơn. Đạt git diff --check.
- Không cần thêm SQL hoặc biến môi trường. Chưa thử trên điện thoại thật, Supabase thật hoặc triển khai Vercel. Phase 15 vẫn ở backlog.

## 17/12/2026 · Bản 22 · Phase 24.4–24.6 · Đã triển khai cục bộ

- GPS gợi ý làn theo hướng rẽ trên trục hai làn ô tô mỗi chiều. Nhắc bên đỗ, cảnh báo đi quá hoặc ngược chiều và thêm mũi tên ô giao hàng.
- Khi giao tận tay, phóng gần bản đồ nhỏ, đánh dấu vòng 3 m và tìm đường đi bộ tránh vật cản trong phạm vi 24 m. Giữ nguyên điều kiện bàn giao.
- Đạt 465 bài logic, build, Chrome desktop, ngoại tuyến, hai cấu hình mobile dọc/ngang, đoàn xe và git diff --check. Chrome kiểm tra giao trà sữa khi xuống xe trong vòng 3 m. Lối đi vòng quanh xe được kiểm tra bằng mô phỏng.
- Không cần SQL hoặc biến môi trường mới. Chưa thử điện thoại thật hay triển khai Vercel. Phase 15 vẫn ở backlog.

## 17/12/2026 · Bản 21 · Phase 24.1–24.3 · Đã triển khai cục bộ

- Xe đường nhánh dự đoán xe người chơi cắt ngang khi tiến hoặc lùi. Xe đổi làn tính phần nhô của xe dài và tăng thời gian báo rẽ khi mặt đường ướt hoặc tầm nhìn kém. Xe phía sau chừa khoảng trống trong lúc xe trước nhập làn.
- Người đi bộ kiểm tra toàn bộ dải qua đường và hướng di chuyển của xe hai bánh trước khi bước xuống vạch.
- Đạt 461 bài logic gồm 20 bài AI giao thông, build, Chrome desktop, ngoại tuyến, mobile dọc/ngang hai cấu hình, đoàn xe và git diff --check.
- Không cần SQL hoặc biến môi trường mới. Chưa kiểm tra điện thoại thật hoặc triển khai Vercel. Phase 15 vẫn ở backlog.

## 17/12/2026 · Bản 20 · Phase 23.5–23.7 · Đã triển khai cục bộ

- Làm mượt đoạn nối địa hình, nghiêng bó vỉa và tấm lát theo độ dốc, đồng bộ chân người đi bộ. San mặt bãi, nối lối vào với mặt đường và đánh dấu ô trống ở giữa. Giữ độ cao cầu Hồ Sen khi tải khu vực kế cận.
- Đạt 456 bài logic, build, Chrome desktop, ngoại tuyến, hai cấu hình mobile dọc/ngang, đoàn xe và git diff --check. Đo hai vệt bánh vào 41 bãi ở bốn vùng với mã roads512, không thấy vỉa cao chắn vệt bánh.
- Không thêm SQL hoặc biến môi trường. Chưa thử trên điện thoại thật hay triển khai Vercel. Phase 15 vẫn ở backlog.

## 17/12/2026 · Bản 19 · Phase 23.1–23.4 · Đã triển khai cục bộ

- Ghi kế hoạch 19–30 trong Master Plan. Bản 20–30 là đề xuất. Phase 15 tên miền vẫn ở backlog.
- Xe số và tay ga có thể chống chân lùi kể cả hết xăng. Tải làm giảm tốc độ lùi. Khi góc lái vướng rào, thử từng bước thẳng có kiểm tra va chạm. HUD báo lùi, bỏ số 0 thừa. Khám phá lưu riêng quãng đường và chuyển động mỗi bánh, đọc được bản lưu cũ.
- Đạt 451 bài logic, PGlite và build. Do sandbox chặn cổng, chạy riêng test:browser thành công trên Chrome desktop, ngoại tuyến, mobile hai cấu hình và đoàn xe. Sau chỉnh HUD, build và tests/integration/bike-reverse.mjs đạt với phím ↓ dọc và cảm ứng ngang. Đạt git diff --check.
- Không thêm SQL sau 045 hay biến môi trường. Chưa thử điện thoại thật, chạy SQL trên Supabase hay triển khai Vercel.

## 17/12/2026 · Bổ sung sau Bản 18 · Phase 22.9.1 · Xe đạp

- Mở mua xe đạp thể thao cho hồ sơ Xforce cũ với 300.000 đ và 100 XP. Giữ nguyên xe khởi đầu và giá của từng nhóm hồ sơ.
- Xe đạp thường và điện đánh lái dần theo bánh trước, xoay ghi-đông và tay. Giữ ↓ trên bàn phím hoặc màn hình để phanh rồi ngoái đầu, chống chân lùi. Dắt được khi hết pin.
- Đạt 448 bài kiểm thử, gồm mô phỏng ngõ cụt. SQL PGlite đạt cả khi chạy migration hai lần và gửi lại giao dịch. Sau chỉnh sửa dắt xe hết pin và khôi phục bánh trước, chạy lại 19 bài xe đạp và âm thanh, build và git diff --check đều đạt.
- Cần chạy [045](supabase/migrations/202612170045_bicycle.sql) sau 044 rồi [kiểm tra](docs/sql/check-045.sql). Chưa chạy trên Supabase thật, triển khai Vercel hoặc xem trực tiếp hoạt ảnh trên thiết bị.

## 17/12/2026 · Bản 18 · Phase 22.6–22.9 · Đã triển khai cục bộ

- Tự chọn đồ họa và tiết kiệm pin theo thông tin thiết bị. Thêm chỉ số WebGL và FPS trong Cài đặt mô phỏng. Tải trước sảnh, Khám phá và Showroom trong Cài đặt sảnh trên bản phát hành. Giãn đồng bộ khi mạng lỗi và thông báo hồ sơ thay đổi.
- Đạt 444 bài kiểm thử và SQL PGlite, gồm thử cấp nhầm quyền ghi và làm lệch số dư trong giao dịch đã hoàn tác. Sau khi sửa tra cứu tệp tĩnh ngoại tuyến, build và npm run test:browser đạt Chrome desktop, Khám phá và Showroom mất mạng, hai chế độ mobile dọc/ngang, đoàn xe. Đạt git diff --check.
- Không thêm migration hoặc biến môi trường. [Kiểm tra sau SQL 044](docs/sql/check-release-18.sql) chỉ đọc. Chưa kiểm tra Supabase thật, mức tiêu thụ pin, cài đặt trên điện thoại thật hoặc triển khai Vercel. Phase 15 tên miền vẫn ở backlog.

## 17/12/2026 · Bản 17 · Phase 22.1–22.5 · Đã triển khai cục bộ

- Sảnh có chế độ ngày, đêm, tự động, đèn lồng theo mùa và phản chiếu vật liệu. Thêm dấu lễ hội theo quý, tìm và ghim ứng dụng, tìm địa điểm không dấu, lưu tối đa 6 tuyến mỗi thế giới với 5 điểm mỗi tuyến, HUD gọn và nút thu bản đồ.
- Đạt npm run release:check gồm 441 bài, SQL cục bộ, build, Chrome desktop, mobile hai chế độ và đoàn xe. Đã sửa tìm trạm xăng theo tên gọi khác. Thử thêm ba chế độ ánh sáng, mô phỏng GPS chuyển chặng 2/2 và khôi phục tuyến khi tải lại cùng thế giới trên Chrome 390 px. Đạt git diff --check.
- Ghim, tuyến và dấu mùa lưu trên trình duyệt. Không thêm SQL hoặc biến môi trường. Chưa thử trên điện thoại vật lý hoặc triển khai Vercel.

## 17/12/2026 · Bản 16 · Trực tuyến · 21.1–21.8 cục bộ, 21.9 thử tải cục bộ

- Thêm chat xe gần 50 m, tối đa ba khách mỗi xe, so giá và ví khi mua xe từ bạn, đồng hồ và hạng đua, thưởng chuyến thứ sáu và xếp hạng giao hàng trong bang hội.
- Đạt 437 bài kiểm thử, SQL PGlite gồm chạy 044 hai lần, build, git diff --check. Lượt Chrome đầu treo sau desktop. Chạy lại npm run test:browser đạt desktop, hai chế độ mobile, đoàn xe và chat gần hai người.
- Đã thử 4/8/12 chỗ tạm trong PGlite và ghi số đo vào kế hoạch. Giữ phòng thật ở 4 người, còn đo chi phí Supabase, mạng và FPS thực tế trước khi tăng.
- Chưa triển khai. Chạy [SQL 044](supabase/migrations/202612170044_online.sql) sau 043, [kiểm tra](docs/sql/check-044.sql) rồi cập nhật Vercel. Không thêm biến môi trường.

## 17/12/2026 · Bản 15 · Phase 20.1–20.8 · Đã triển khai cục bộ

- Thêm ứng dụng Giao thông, điểm bằng lái theo lỗi chưa nộp, ảnh vi phạm theo phiên, hướng dẫn tấp lề kèm đếm ngược, kiểm tra tải hàng và tốc độ, dự toán bảo hiểm.
- Đạt 437 bài kiểm thử, SQL cục bộ và build. Sau khi sửa kỳ vọng số ứng dụng từ 15 lên 16, chạy lại npm run test:browser đạt desktop, mobile hai chế độ và đoàn xe. Đã thử nộp phạt từ 8 lên 12 điểm, kiểm tra ảnh WebGL mẫu trên Chrome và git diff --check.
- Ảnh chỉ lưu trong tab. Chưa thử Supabase thật hoặc triển khai Vercel. Không thêm SQL, biến môi trường. Phase 15 tên miền vẫn ở backlog.

## 17/12/2026 · Bản 14 · Phase 19.1–19.6, 19.9 · Đã triển khai cục bộ

- Showroom đi bộ ba phòng với bảy xe lái thử. Thêm đường về showroom từ sân. Gara có ba gói phối xe, dự toán nâng cấp và xem trước sau rửa. Chợ xe có lọc, sắp xếp, so giá xe mới. Tủ đồ có ba bộ kèm phụ kiện.
- Đạt `npm run release:check` gồm 433 bài kiểm thử, SQL cục bộ, build, Chrome desktop, hai chế độ mobile và đoàn xe. Thử thêm trên Chrome rộng 390 px từ showroom đến sân VF 5, phối Xforce và xem sau rửa giữ nguyên bụi 84%. Đạt `git diff --check`.
- Chưa thử mua bán giữa hai tài khoản trên Supabase thật. Chưa triển khai Vercel. Không thêm SQL hoặc biến môi trường.

## 17/12/2026 · Bản 13 · Phase 18.1–18.9 · Đã triển khai cục bộ

- Taxi chốt giá theo giờ và khu vực, ghép ba đơn, container trên C1, vé xe buýt theo nhóm và thưởng chất lượng cho container, buýt, VIP và cứu hộ.
- Thêm tài xế Thu Lan, ca sân bay và container đường dài, ước tính lãi theo giờ và thời gian hoàn vốn.
- Đạt `npm run release:check` gồm 430 bài kiểm thử, SQL cục bộ, build và Chrome trên desktop, mobile hai chế độ và đoàn xe. Đạt `git diff --check`.
- Còn chạy [043](supabase/migrations/202612170043_transport.sql) sau 042 trên Supabase, [kiểm tra](docs/sql/check-043.sql) ba cột transport, triple, fleet đều true rồi triển khai Vercel.

## 17/12/2026 · Bản 12 · Phase 19.7–19.8, 19.10–19.17 · Đã triển khai cục bộ

- Nhà cấp 4, nhà phố, biệt thự, căn hộ. Thêm lựa chọn xây căn hộ trên đất, đổi màu nhà, phòng ngủ, bếp, sân vườn, ban công, hồ bơi theo loại nhà. Mở cửa chuyển cảnh, bước theo từng bậc, ngồi sofa, bật bếp và đi sang gara. Giữ đồ phòng khách. Phòng phụ dùng nội thất mẫu, chưa có bơi.
- Bán lại 70% giá gốc nhà hoặc đất và xây dựng, không hoàn phí nội thất và gara. Mời bạn đã kết bạn thăm nhà 3D độc lập. SQL 042 kiểm tra quyền, tính giá, cập nhật sổ giao dịch và thu hồi quyền khi bán.
- Đạt npm run release:check (426 bài kiểm thử, PGlite, build, Chrome desktop, mobile bật và tắt tiết kiệm, phòng đoàn xe) và git diff --check. Đã chạy SQL 042 hai lần trên PGlite, kiểm thử mời và thu hồi với hai tài khoản. Chrome kiểm tra đổi màu, chuyển phòng, bếp, sofa, hồ bơi, gara và bán biệt thự trên hồ sơ khách tạm. Không tràn ngang ở 360 × 720 và 710 × 340.
- Cần áp dụng [SQL 042](supabase/migrations/202612170042_housing.sql) sau 041 và [kiểm tra 042](docs/sql/check-042.sql) trên Supabase thật. Không thêm biến môi trường. Chưa kiểm tra điện thoại thật, chưa push hay phát hành. Tiếp theo là Bản 13 · Kinh tế.

## 17/12/2026 · Bản 11 · Phase 17.10–17.16, 17.18 · Đã triển khai cục bộ

- Vào Hồ Sen Plaza, Karaoke Hồ Sen và Sen Bar theo giờ từ đường phố. Cửa trượt, quầy dịch vụ 3D, khách ngồi, nhân viên, hiệu ứng thanh toán và phục vụ. Gọi thử miễn phí trong Khám phá. Giữ nguyên giao dịch Nghề nghiệp. Quầy tải khi mở, có góc gần, ánh sáng và âm thanh riêng.
- Nhà riêng có lối đi, cầu thang, thang máy và phòng đọc tầng 2. Phòng trọ vẫn một tầng. Tầng dưới dùng dữ liệu nội thất đã lưu. Bản 12 tiếp tục trang trí và phân loại nhà.
- Đạt npm run release:check (424 bài, PGlite, build, Chrome desktop, mobile bật và tắt tiết kiệm, phòng đoàn xe) và git diff --check. Chrome đã kiểm tra vào quán từ xe, gọi thử, ra phố, di chuyển bằng thang máy, đổi góc nhìn quầy ở 360 × 730, 390 × 760 và 660 × 310. Kiểm thử logic đi lên và xuống khi phòng bày kín hàng trước.
- Chưa thử trên điện thoại thật. Chưa push hay triển khai Vercel. Không cần SQL hoặc biến môi trường mới.

## 17/12/2026 · Bản 10 · Phase 17.5–17.7, 17.9, 17.17 · Đã triển khai cục bộ

- Thêm người chạy bộ, tập thể dục, đi làm, đón khách và mua sắm tại Hồ Sen. Đổi dáng người, tóc, trang phục, phụ kiện và động tác. Lịch sinh hoạt, lượng khách ngoài cửa và vị trí trú mưa theo giờ, thời tiết và mức giao thông.
- Bổ sung hai vòng xe, làn ưu tiên trên cầu, giảm tốc khi xe cứu thương nhập làn, còi theo khoảng cách. Âm thanh công viên, đám đông và nhạc theo giờ ở karaoke và Sen Bar.
- Đạt npm run release:check (421 bài kiểm thử, PGlite, build, Chrome desktop, mobile bật và tắt tiết kiệm, phòng đoàn xe) và git diff --check. Mô phỏng 80 giây cao điểm với 12 xe, kiểm tra khoảng cách người đi bộ và kiểm tra hình ảnh Chrome buổi sáng. Đo tín hiệu Web Audio lúc 21h, 3h và khi tắt âm lượng.
- Chưa đo hiệu năng hoặc nghe trực tiếp trên điện thoại thật. Không cần SQL hay biến môi trường mới. Chưa phát hành. Bản 11 tiếp tục nội thất và NPC bên trong.

## 17/12/2026 · Bản 9 · Phase 17.1–17.4, 17.8 · Đã triển khai cục bộ

- Khám phá có lối vào phố Hồ Sen và nhóm 7 điểm GPS. Bổ sung nhà phố, biệt thự, chung cư, vỉa hè, dây điện, hồ nước, vòng quay chuyển động và mặt tiền khu giải trí.
- Nối khu mới với đường phía tây, thêm vòng xuyến, hầm, cầu trên đoạn cao tốc 90 km/h và bãi xe 10 km/h. Hai tầng dùng làn lệch nhau có đường vòng ra riêng. Có va chạm với đảo, hồ, nhà, cột và lan can.
- Đạt npm run release:check (418 bài, PGlite, build, Chrome desktop, mobile ở cả hai chế độ tiết kiệm và phòng đoàn xe) và git diff --check. Kiểm tra thêm trên Chrome ở 940 × 610 và 390 × 780, chọn GPS tầng 2. Ba mã thế giới abc, urban0 và ho-sen đều khôi phục chuyến trên tầng 2, tìm được 7 đích và không có vật cản giữa làn.
- Chưa kiểm tra trên điện thoại thật. Chưa phát hành. Không cần SQL hoặc biến môi trường mới. Bản 10 bổ sung sinh hoạt NPC, Bản 11 làm nội thất.

## 17/12/2026 · Bản 8 · Phase 16.5–16.12 · Đã triển khai cục bộ

- 16.5–16.6. Đồng hồ cảnh báo thời tiết, màn hình cabin vẽ vạch lùi theo góc lái. Thêm camera sau tự động khi vào R và góc 360° từ trên cho thế giới và sân tập. Cảm biến khoảng cách theo hướng số trong thế giới.
- 16.7–16.9. Gạt mưa theo tốc độ, giảm bám khi chạy nhanh lúc đường đẫm nước, giới hạn sương. Đổi bên bàn đạp và 3 cỡ điều khiển. Sửa chồng bản đồ với nút cảnh báo ở 568 × 260. Viền vàng báo điểm mù bên có xe NPC.
- 16.10–16.12. Jazz, Acoustic, điều khiển radio qua Chìa khóa. Ghi hình tùy chọn 15 giây ở 4 hình/giây, giữ đoạn trước va chạm trong RAM, tua và xóa. Khóa, mở và nháy đèn xe riêng trong phiên.
- Đạt npm test (416 bài), npm run test:db trên PGlite, npm run build, npm run test:browser và git diff --check. Chrome kiểm tra điều khiển trái/phải trên 7 kích thước, đổi camera, phát lại, radio, khóa xe và phòng hai người. Chưa đo trên điện thoại thật.
- Không cần SQL hay biến môi trường mới. Chưa push hoặc phát hành. Kế tiếp Bản 9 · Thành phố Việt Nam.

## 17/12/2026 · Bản 7 · Phase 16.0–16.4 · Đã triển khai cục bộ

- Ghi lộ trình Bản 7–18 vào kế hoạch tổng thể. Phase 15 về tên miền vẫn trong backlog.
- 16.0. Menu trượt cho sảnh và trang con tới 1020 px. Đóng bằng nút, Escape, vuốt trái, chạm nền hoặc chọn trang. Sảnh chuyển thông báo và cài đặt vào menu.
- 16.1–16.2. Dùng khối lượng ước tính chung cho va chạm, gia tốc và hệ thống treo. Thêm nén thân xe theo tải cầu và hồi chậm hơn. Giữ giới hạn tốc độ.
- 16.3. Phản ứng theo hướng tiếp xúc, trầy theo bề mặt thân xe có body-shell, dấu đèn hỏng trước/sau. Vết trầy bám mức hư hỏng và phía va chạm hiện có. Không lưu lịch sử từng vết.
- 16.4. Điều chỉnh âm khi nhả ga, sang số, phanh xe điện và ghìm máy diesel.
- Đạt npm run release:check gồm 411 bài logic, PGlite, build, Chrome desktop, mobile dọc/ngang và hai người trong đoàn. Kiểm tra thêm menu 320 px, đóng bằng chạm ngoài và vào Gara. Sau bộ kiểm thử đã sửa thứ tự gắn thân xe khi mở lại xe hỏng, kiểm tra Xforce mô phỏng mức hỏng 40 trên Chrome từ chưa có thân xe đến có 160 đỉnh vết trầy. Đã chạy lại npm run build và git diff --check.
- Không cần SQL hay biến mới. Còn kiểm tra cảm giác lái và nghe âm trên điện thoại thật. Chưa phát hành. Bản tiếp theo là Bản 8.

## 16/12/2026 · Phase 14 · Bản 6 · Đã triển khai cục bộ

- 14.17. Thêm màn hình chờ theo xe, mũi tên GPS và màu vàng trong 35 m trước khi rẽ. Gộp cảnh báo giảm tốc vào chỉ đường trên mobile, làm rõ điểm dừng.
- 14.18. Lọc điểm bản đồ nhỏ từ xa, bỏ đọc kích thước canvas khi không có gương, thu hồi bộ đệm sau 5 giây và ưu tiên GPU tiết kiệm điện khi khởi tạo ở chế độ tiết kiệm pin.
- 14.19. Kiểm tra thưởng tuần, giao dịch lặp, quyền mượn xe, phát hiện quyền ghi quỹ cấp nhầm. Thêm [SQL kiểm tra chỉ đọc](docs/sql/check-041.sql) sau 041. Không cần migration mới.
- Đạt `npm run release:check` với 408 bài logic, SQL PGlite, build, các trang 360/1366 px, mobile hai chế độ và phòng 2 người. Đạt `npm run test:db` với truy vấn kiểm tra mới và `git diff --check`. Bộ đệm gương từ 3 về 0 và tạo lại được. Chrome mô phỏng 5 kích thước khi đi bộ, 60 FPS thường và 30–32 FPS tiết kiệm, khung hình đầu sau 1.120–1.126 ms kể từ lúc gắn trình mô phỏng. JS heap trong các mẫu 208–438 MiB, sau rời sân và thu gom rác 23/16/16 MiB.
- Còn đo pin, nhiệt và bộ nhớ GPU trên điện thoại thật, xác nhận Supabase và Vercel sau phát hành. Phase 15 vẫn ở backlog.

## 16/12/2026 · Phase 14 · Bản 5 · Đã triển khai cục bộ

- 14.13. Thử tải Chrome với 4, 8 và 12 người mô phỏng bằng `tools/convoy-load.mjs`. Cả ba đạt 60 FPS, p95 nhận vị trí đến khung hình lần lượt 16, 12 và 25 ms. Giữ 4 người mỗi phòng, chờ đo thiết bị thật, mạng và mức dùng Supabase.
- 14.14–14.15. Vẫy tay, bắt tay, lời mời ghế phụ có xác nhận, lối vào giao dịch bạn bè. Thêm triển lãm xe, thi đỗ, đua tính giờ và Xuyên Việt 7 chặng. Máy chủ chấm điểm và kiểm tra phiếu.
- 14.16. Quỹ từ chuyến nhóm có thưởng, thưởng thêm mốc 3 chuyến mỗi tuần, gara cho mượn 3 mẫu xe và top 10 hội.
- Kiểm tra đạt `npm run release:check` gồm 408 bài kiểm thử, PGlite, build, Chrome desktop và mobile dọc/ngang, hai người cùng bình chọn rồi mở chuyến phượt. Chạy lại `npm run test:db` sau khi bổ sung mô phỏng hoàn thành cả 7 chặng. SQL 041 chạy lặp hai lần trong PGlite. Đã kiểm tra `git diff --check`.
- Còn lại chạy 041 sau 040 trên Supabase, kiểm tra events_ready và guild_ready, phát hành Vercel và xác nhận trên mạng thật. Bản 6 vẫn trong kế hoạch.

## 16/12/2026 · Phase 14 · Bản 4 · Đã triển khai cục bộ

- 14.9–14.10. Vào nhà từ cửa, di chuyển bằng WASD hoặc nút cảm ứng, thay đồ và dùng đèn trong nhà 3D. Giữ thao tác bố trí đồ và ngủ tự nguyện. Túi đồ có phở cộng 5% XP nghề trong 10 phút, cà phê tăng tốc chạy trong 5 phút, trà sữa tạo cử chỉ vui, bánh mì hồi sức chạy và đạp xe. Sức chạy tự hồi và không giảm tốc độ cơ bản.
- 14.11. Nhận khách trên điện thoại, đổi điểm đến khi từ chối, phụ phí 20.000 ₫ giờ cao điểm Việt Nam thực và boa 15.000 ₫ cho chuyến taxi 5 sao. Giữ ghép đơn, thêm tuyến xe khách vòng 8 điểm và hợp đồng 5 chuyến thưởng 100.000 ₫. Chưa tính phụ phí mưa.
- 14.12. Tổng hợp doanh thu dự kiến, lương, chi phí và lãi các ca vận tải. Sửa và nạp đầy xe dự phòng chưa giao cho tài xế.
- Đạt release:check với 407 kiểm thử, PGlite chạy 040 hai lần và kiểm tra thưởng, hợp đồng, bảo dưỡng, quyền truy cập, build, Chrome máy tính, điện thoại dọc/ngang và đoàn xe hai người. Thử thêm trên Chrome với hồ sơ khách tại 320–1280 px, gồm lưu quần áo, ngủ tới 6h, dùng phở, đổi chuyến và phân công xe. Hai lượt giao hàng tương đương nhận 65 và 68 XP khi bỏ qua hoặc dùng phở, cùng tiền và tiến độ.
- Trước khi phát hành cần chạy [SQL 040](supabase/migrations/202612160040_driver_life.sql) sau 039 và kiểm tra driver_life_ready = true. Chưa chạy trên Supabase thật, chưa đẩy Vercel, chưa thử điện thoại thật. Không thêm biến môi trường.

## 16/12/2026 · Phase 14 · Bản 2 và 3 · Đã triển khai cục bộ

- Bản 2 (14.1, 14.2, 14.4, 14.4.1, 14.4.2) bổ sung ngõ, đèn, bảng hiệu, quầy 3D, dịch vụ khi đi bộ và sinh hoạt theo giờ. Tăng lưu lượng 6–9h và 16–19h, hạn chế vượt hàng xe chậm. Thêm nhạc quán, âm thanh theo vùng, tiếng xe và mưa. Bánh mì trưa ở Vòm Lá là tùy chọn.
- Bản 3 (14.3, 14.5, 14.7, 14.8, 14.8.1) đồng bộ cường độ mưa với âm thanh, sương và phản sáng. Chỉnh vật liệu, bóng xe, gương, GPS, dấu vô lăng Xforce, vết xước và lốp xẹp theo va chạm. Gara xe con có cánh gió, ốp hông và màu nội thất lưu cục bộ theo hồ sơ và xe.
- release:check đạt 403 kiểm thử, PGlite, build, Chrome máy tính, mobile dọc/ngang và đoàn xe hai người. Sau chỉnh sửa cuối về giao diện, loa phố đêm và điều kiện chuyển làn, build và 52 kiểm thử liên quan đạt. Kiểm tra Chrome 390×740, 740×390 và 1280×800 với cấu hình gara lưu qua tải lại, thanh nút tách khỏi xe, quầy siêu thị không tràn ngang và nút quay lại hiện ngay.
- Web Audio ngoại tuyến trên Chrome có tín hiệu tại quán lúc 8h và phố đi bộ lúc 21h khi tắt máy. Nguồn phố đi bộ im ở 50 m hoặc 23h. Cần nghe thử loa điện thoại thật và kiểm tra thêm các mẫu xe. Cảnh quầy 3D có góc nhìn cố định, lốp xẹp chỉ là hiệu ứng. Không có SQL mới, chưa đẩy lên Vercel.

## 16/12/2026 · Phase 14 · Bản 1 · Đã triển khai cục bộ

- Gộp kế hoạch thành 6 bản. Bản 1 gồm 14.6, 14.6.1–14.6.4 và phần đầu 14.18. Các bản 2–6 và Phase 15 vẫn ở backlog.
- Nội suy cao độ đường nhánh, chuyển tiếp về nền phẳng trong đô thị. Tọa độ nhà và trạm giữ nguyên. Vị trí một số công trình và công viên tự sinh có thể thay đổi do tiêu chí đất phẳng. Đã kiểm tra đủ các loại sân, siêu thị và TTTM trên bản đồ Nghề nghiệp.
- Điều chỉnh độ nhún, phản lực theo khối lượng ước tính, giới hạn bật ngược, va quệt, chuyển động người đi bộ và chướng ngại khi xe bị đẩy. Tinh chỉnh đánh lái, độ nhạy ga lùi, phanh và camera sau xe. Giảm việc dò đoạn đường và tính vị trí bánh khi xa lề.
- Đo 200.000 lần lấy mẫu trên đường Bến Suối – Nhà mái ngói, bước 10 cm. Chênh cao lớn nhất giảm từ 14,48 cm xuống 0 tại đường đo. Chi phí lấy mẫu cục bộ khoảng 200–211 ms trước và 14–17 ms sau. Mô phỏng Xforce hai chiều trên khoảng 110 m, không bị chặn, thân xe nhún dưới 2 mm.
- release:check đạt 397 kiểm thử, PGlite, build, Chrome desktop, mobile dọc/ngang và hai người chơi. Sau đó bổ sung và chạy riêng bài Xforce hai chiều. Chrome giả lập ghi 30–32 FPS khi tiết kiệm pin và khoảng 60 FPS bình thường, heap JavaScript sau khi rời màn lái 15–22 MiB. git diff --check đạt.
- Chưa đo trên điện thoại thật hay triển khai Vercel. Không có SQL mới.

## 16/12/2026 · Sau 13.9 · Góc nhìn và cài đặt âm thanh

- Đặt Sau xe làm góc ban đầu cho Khám phá, Nghề nghiệp, Đoàn xe và sân tập. Cấu hình cũ thiếu âm lượng môi trường và xe lưu thông dùng giá trị mặc định riêng, giữ nguyên các mức 0% đã lưu. Thêm nút bật lại trong Hiển thị và âm thanh.
- Ghi Phase 14.4.1 về âm thanh thành phố vào backlog. Chưa triển khai âm thanh quán bar và các hiệu ứng mới.
- npm test đạt 393/393, npm run build và git diff --check đạt. Chrome cục bộ xác nhận góc Sau xe, khôi phục môi trường 55%, xe lưu thông 70% và có tín hiệu đầu ra khi đóng cài đặt. Chưa thử trên loa thiết bị thật hoặc triển khai Vercel. Không cần SQL.

## 16/12/2026 · Phase 15 · Chuyển sang tên miền riêng · Backlog

- Ghi kế hoạch chuyển tên miền, xác minh Search Console, cập nhật sitemap và dịch vụ liên quan, bảo toàn tiến độ khách và theo dõi sau chuyển đổi.
- Kiểm tra thứ tự Phase 14–15 và định dạng bằng git diff --check. Chỉ cập nhật tài liệu. Chờ mua tên miền và chọn địa chỉ chính trước khi triển khai.

## 16/12/2026 · Phase 14 · Cập nhật kế hoạch, vẫn ở backlog

- Ghi đủ 14.1–14.19 và thứ tự ưu tiên đề xuất vào kế hoạch tổng thể. Phase 14.10 quy định ăn uống, ngủ nghỉ hoàn toàn tự nguyện, không có thanh đói khát hay hình phạt khi bỏ qua.
- Đối chiếu đủ 19 mục, sáu hoạt động tùy chọn và kiểm tra định dạng bằng git diff --check. Chỉ cập nhật tài liệu, chưa triển khai game hoặc SQL.

## 16/12/2026 · Phase 13.9 · Sổ tay và tìm kiếm hướng dẫn

- Kế hoạch trước đó dừng ở 13.8. Phạm vi chọn cho 13.9 là tìm kiếm hoạt động theo tên và nội dung không phân biệt dấu, hướng dẫn ca dịch vụ, ba chế độ khám phá, lời mời và thể thao.
- Sitemap gồm 12 URL. llms.txt, index.md và sổ tay dùng tên mới, bỏ liên kết đến Trường lái đang ẩn. Vẫn sinh trang riêng để giữ đường dẫn cũ. Cờ showSchool nay ở src/game/routes.js.
- npm test đạt 392/392, npm run build, git diff --check và beta-pages đạt. Kiểm tra cả 12 URL trên bản build cục bộ và thử tìm kiếm trên Chrome 360 và 1366 px.
- Phase 14 ở backlog, chưa triển khai. Không phát sinh SQL. Chưa phát hành Vercel.

## 16/12/2026 · Sau Phase 13.8 · Gộp Đoàn xe vào Khám phá

- Khám phá dùng chung thanh chọn Chơi một mình, Thế giới trực tuyến và Chơi cùng bạn bè. Giữ URL cũ, hỗ trợ dán liên kết hoặc mã phòng công khai. Phòng riêng cần thêm mã mời. Đổi tiêu đề lái tự do trong Nghề nghiệp thành Hành trình của tôi.
- npm test đạt 390/390, npm run build, git diff --check và beta-convoy với hai người chơi cục bộ đạt. Chrome kiểm tra 360 và 1280 px, đường dẫn mời và tiêu đề mới.
- Không phát sinh SQL. Chưa triển khai Vercel.

## 16/12/2026 · Sau Phase 13.8 · Đổi tên thành Thế Giới Tài Xế

- Cập nhật tên ở sảnh, đầu trang, điện thoại trong game, radio, tên ảnh tải về, tiêu đề, thông tin chia sẻ, llms.txt và manifest. Giữ nguyên địa chỉ web, khóa lưu và dữ liệu người chơi.
- npm run build, 8 kiểm thử discovery và streets-134, git diff --check đạt. Kiểm tra Chrome trên sảnh và Hướng dẫn ở 320 × 640, 568 × 280 và 1280 × 800.
- Không cần SQL. Chưa triển khai Vercel.

## 16/12/2026 · Sau Phase 13.8 · Ẩn Trường lái và đồng bộ logo

- Đặt showSchool = false trong src/main.jsx để ẩn mục Trường lái ở sảnh, tin tức, điều hướng và hướng dẫn. Giữ nguyên đường dẫn trực tiếp, lý thuyết, sa hình và dữ liệu.
- Logo đầu trang và tiêu đề sảnh dùng /favicon.svg. Giữ tên hiện tại trong lúc chọn tên tiếng Việt.
- npm run build và git diff --check đạt. Chrome xác nhận 5 mục ở sảnh và hướng dẫn, 2 mục khi mở trực tiếp Trường lái. Đã đối chiếu URL logo với favicon và kiểm tra chiều rộng 320, 390, 1280 px.
- Không cần SQL. Chưa phát hành Vercel.

## 16/12/2026 · Điều chỉnh sau Phase 13.8 · Gỡ bài tập lái xe

- Gỡ ba bài phanh đường ướt, đề-pa và giữ khoảng cách, giao diện chọn bài, thông báo, logic đo kết quả và kiểm thử riêng của tính năng đã bỏ. Giữ lý thuyết và sa hình B, C1. Liên kết cũ chuyển về Trường lái.
- npm test đạt 389/389, npm run build và git diff --check đạt. Đã kiểm tra Chrome ở Nghề nghiệp, Khám phá, Trường lái và đường dẫn cũ.
- Không thay đổi SQL. Chưa triển khai Vercel.

## 16/12/2026 · Phase 13.7 và 13.8 · Đã triển khai cục bộ

- 13.7 thêm quầy nhận ca ở bệnh viện, TTTM và siêu thị cùng nhóm dẫn đường riêng trên bản đồ. Dùng lại hợp đồng và điều kiện SQL 039.
- 13.8 thêm thử thách thể thao ba môn, kỷ lục theo chuyến và dấu hoàn thành trên bản đồ.
- Khung Điều khiển xe chuyển từ danh sách nhỏ sang bốn nút có đánh dấu chế độ. Cài đặt giữ danh sách chọn gọn. Khi có nhiệm vụ, tắt bài tập không hủy nhiệm vụ.
- npm test đạt 390/390, npm run build và git diff --check đạt. Chrome cục bộ chuyển bốn chế độ và hiển thị ba điểm nhận ca. Mô phỏng 390 × 740 với vị trí thử nghiệm tại bệnh viện và sân bóng rổ, nhận ca thành công, bảng không tràn ngang.
- Không thêm SQL. Cần có 039 cho nghề mới trên Supabase. Chưa phát hành Vercel hoặc thử trên điện thoại thật.

## 16/12/2026 · Phase 13.5 và 13.6 · Đã triển khai cục bộ

- 13.5 bổ sung cứu thương, cứu hỏa và thay lốp lưu động. Dùng các điểm điều phối hiện có, xe trong gara gắn trang bị theo ca. Thêm cảnh đón bệnh nhân, dập lửa, thay lốp và lời cảm ơn riêng. SQL 039 kiểm tra xe, XP, tuyến và tính thưởng.
- 13.6 chỉnh động tác chạy bộ, thêm trẻ chơi bóng và người dắt chó theo giờ, thời tiết và mức đồ họa trong công viên chơi đơn.
- Đã chạy release:check, đạt 388 kiểm thử, PGlite gồm chạy 039 hai lần, build, kiểm tra Chrome các trang, mobile dọc/ngang và đoàn xe. Sau chỉnh hiệu ứng đã build lại, kiểm tra git diff --check và thử Chrome với hồ sơ khách giả lập tại điểm nhận bệnh nhân, nhận thiết bị, dập lửa và thay lốp. Hai cảnh tại đích đã hiện tiền và XP.
- Còn triển khai SQL 039 trên Supabase sau 037, 038 rồi phát hành Vercel. Chưa kiểm tra trên điện thoại thật hay máy chủ production.

## 16/12/2026 · Phase 13.2.1, 13.2.2, 13.3 và 13.4 · Đã triển khai cục bộ

- 13.2.1 thêm cột, quầng sáng và vùng chiếu theo địa hình trên đường chính và nhánh trải nhựa. Dùng chung hình học, giới hạn hai nguồn động gần xe, điều chỉnh theo giờ và thời tiết.
- 13.2.2 tách âm lượng xe mình, xe lưu thông, môi trường và radio. Bổ sung tiếng lốp, phanh, xe cùng đoàn, âm thanh theo địa điểm, lời thoại khi có giọng Việt cục bộ và bốn kênh nhạc tổng hợp. Giữ cấu hình im lặng cũ.
- 13.3 sửa phát hiện đèn đỏ trên đường chính, nhánh và khi rẽ, áp dụng cho xe máy. Khám phá và Đoàn xe cảnh báo. Nghề nghiệp ghi phạt nguội, trả phí qua Cứu hộ, giữ tối đa 30 biên bản mới. SQL 038 lưu thời gian máy chủ và trạng thái thanh toán. Phát hiện vi phạm vẫn chạy trên máy khách.
- 13.4 bổ sung hiệu lệnh tại chốt và khi có xe tuần tra ở gần, âm báo, dấu trên bản đồ nhỏ, kiểm tra dừng bên phải ngoài giao lộ hai giây. Không có truy đuổi hoặc phạt thêm khi hết hạn.
- Đạt release:check gồm 385 kiểm thử Node, SQL cục bộ chạy lại 037 và 038, build, Chrome beta-pages, beta-mobile hai mức pin, beta-convoy. Kiểm tra thêm cảnh đêm trời khô và mưa, tín hiệu cả bốn kênh và tắt radio, mô phỏng vượt đèn đỏ, kiểm tra biên bản khách. git diff --check đạt.
- Còn áp dụng 037 nếu chưa chạy rồi 038 trên Supabase, triển khai Vercel và đánh giá FPS, âm lượng, lời thoại tiếng Việt trên điện thoại thật. Không cần biến môi trường mới.

## 16/12/2026 · Phase 13.2 · Hiển thị xe, giá xe, đón khách và bản đồ · Hoàn thành cục bộ

- Tăng độ phân giải biển lên 768 × 196, vẽ khung và ốc, chỉnh ánh sáng sơn, kính, Showroom và gara. Giữ cơ chế thích ứng khi lái.
- Đồng bộ giá ô tô 20–250 triệu đồng giữa Showroom, hồ sơ cũ và mới, giữ Xforce khởi đầu của hồ sơ cũ. SQL 037 cập nhật giao dịch, chợ và giá bán bạn bè, giữ xe và số dư. Giá thu mua 60% theo bảng mới áp dụng cả xe mua trước đây.
- Nhiệm vụ chở khách bằng ô tô có đường tiếp cận bên ngoài thân xe, mở cửa, cúi người, bước lên và xuống. Dùng cửa mô phỏng và chuyển sang mô hình khách ngồi ở ngưỡng cửa. Giữ luồng riêng cho xe hai bánh, khách chờ tự do ngoài đường.
- Bản đồ nhỏ xoay theo hướng xe hoặc người đi bộ, mũi tên xanh hướng lên, thêm khoảng nhìn phía trước, đồng bộ GPS và điểm đón. Bản đồ lớn giữ nguyên.
- Đạt 380 kiểm thử Node, SQL cục bộ gồm chạy lại 037, build, Chrome trang chính, hai chế độ mobile và Đoàn xe. Đã xem cận biển và thân Xforce, thử đón khách taxi và đối chiếu bản đồ bốn hướng. Kiểm tra git diff --check đạt.
- Còn chạy SQL 037 sau 036 trên Supabase, triển khai Vercel và thử thực tế trên điện thoại. Đăng lại tin giá cũ đã hết hạn và rút đề nghị cũ sai giá trước khi gửi lại.

## 16/12/2026 · Phase 13.1 · URL trực tiếp và sitemap · Hoàn thành cục bộ

- Sitemap liệt kê trang chủ, 10 màn chơi và 5 bài sổ tay. Tạo HTML, tiêu đề, mô tả, canonical và Open Graph riêng cho các màn chơi. Giữ thẻ xác minh Google và cập nhật llms.txt cùng liên kết sổ tay.
- Điều hướng bằng History API, hỗ trợ dấu trang cũ và tải lại qua Vercel rewrites. Mã mời Đoàn xe vẫn ở sau dấu #. Tên miền chính chuyển sang src/game/routes.js.
- Đạt 376 kiểm thử Node, kiểm thử SQL cục bộ, build, phân tích XML và kiểm tra HTTP của 16 trang. Chrome đạt beta-pages, beta-mobile ở hai chế độ và beta-convoy, gồm quay lại, tiến tới và tải lại. git diff --check đạt.
- Đã xác minh quyền sở hữu theo ảnh Search Console. Còn triển khai Vercel, kiểm tra URL trực tiếp trên production và gửi hoặc kiểm tra lại sitemap.xml.

## 16/12/2026 · Sau 13.0 · Google Search Console

- Thêm thẻ xác minh quyền sở hữu vào phần head của trang chủ. Build thành công và kiểm tra mã khớp, xuất hiện đúng một lần trong dist/index.html.
- Còn triển khai Vercel, xác minh trên Search Console và gửi sitemap.xml.

## 16/12/2026 · Sau 13.0 · Sitemap và tài liệu công khai

- Kiểm tra tap-lai-xe.vercel.app trước triển khai, trang chủ 200 và cả sitemap.xml, robots.txt, llms.txt đều 404.
- Vite tạo 14 tệp từ dữ liệu hướng dẫn chung. Sitemap gồm trang chủ và 5 trang HTML. Thêm Markdown, liên kết canonical, alternate, describedby và cấu hình HTTP trên Vercel. Giữ các đường dẫn # để mở game, không đưa vào sitemap.
- Đạt 2 bài kiểm thử discovery, build, phân tích XML, đối chiếu 14 tệp qua HTTP trên Vite dev lẫn preview và git diff --check.
- Còn triển khai Vercel, kiểm tra 3 địa chỉ công khai và gửi sitemap trong Search Console. Nếu chuyển tên miền, đổi origin trong tools/discovery.mjs và build lại.

## 16/12/2026 · Phase 12.9 và 13.0 · Bản ứng viên cục bộ 13.0.0

- 12.9 thêm Bang hội vận tải trong Đoàn xe, tối đa 12 người, mã mời, chuyển quyền, quản lý thành viên và chia sẻ phòng riêng 4 người. Mục tiêu tuần tính 3 chuyến nhóm có thưởng với ít nhất 2 người cùng hội. Không cộng thêm tiền ngoài tiền chuyến.
- 13.0 lập chỉ mục vỉa hè, tái sử dụng bộ đệm cây và đá, bỏ tạo hoa ngoài phạm vi và khi giảm chi tiết. Tách gói Supabase, sửa lỗi dọn mô hình hoa lúc thoát chế độ nhẹ. Bổ sung kiểm kê khôi phục 29 bảng.
- Đạt `npm run release:check` trên build 13.0.0.mxprzs3j, 373 bài Node, PGlite, build và Chrome gồm mobile và Đoàn xe. Thử giao diện lập, vào hội và thấy phòng mời ở 360 px với hai tài khoản giả lập. Đã chạy `node tools/bench-scenery.mjs` và `git diff --check`.
- Còn sao lưu, chạy [036](supabase/migrations/202612160036_guilds.sql) sau 035, [kiểm tra 036](docs/sql/check-036.sql), thử Supabase thật, iPhone và Android, Vercel Preview và production theo [quy trình phát hành](docs/phat-hanh-13.md).

## 16/12/2026 · Phase 12.8.1 và 12.9.1 · Đã triển khai cục bộ

- 12.8.1 thêm Chợ đêm Bến Trăng và TTTM Vịnh Sao. Bản đồ hiển thị giờ mở cửa. Bổ sung người ghé quầy, vật phẩm và công việc phù hợp tại chợ đêm, TTTM, trường học và bệnh viện. Thêm đồng hồ trường học, sân ô màu, biển tiếp đón và hoa công viên. Các quầy tương tác ở bên ngoài công trình.
- 12.9.1 tách màu và kiểu tóc, thêm dáng mặt, kiểu áo và điều chỉnh cử động khi đứng, chạy và vẫy tay. Tủ đồ có cận mặt, xoay và thử hoạt ảnh. Giữ bộ cũ và ba ô lưu trên máy. Gara đi bộ dùng màu áo đã chọn. [Hướng dẫn](docs/duong-pho-12.md).
- Chạy lại toàn bộ `npm run release:check` đạt trên mã cuối, gồm 372 bài Node, build, Chrome và SQL PGlite. Đã thử chạy lại 035 và kiểm tra chỉ số ngoại hình. Chrome cục bộ xác nhận hai điểm mới trên bản đồ Nghề nghiệp và đổi, lưu ngoại hình sau khi xuống xe. Xem thử mô hình với khung dọc 360 × 720 và ngang 568 × 300.
- Còn chạy [SQL 035](supabase/migrations/202612160035_avatar_styles.sql) sau 034 rồi [kiểm tra 035](docs/sql/check-035.sql) trên Supabase thật, triển khai Vercel, thử đồng bộ giữa hai thiết bị và kiểm tra trên điện thoại thật. Phase 12.9 bang hội vẫn nằm trong kế hoạch.

## 16/12/2026 · Phase 12.7 và 12.8 · Đã triển khai cục bộ

- 12.7 đưa Nhiệm vụ lên trước bảng việc, giữ mốc 3 chuyến ngày và 12 chuyến tuần. Thêm 6 chuyến ngày, 24 chuyến tuần và 40 chuyến theo tháng. Trả thưởng cùng chuyến đạt mốc, hiển thị từng khoản trên biên lai.
- 12.8 thêm Chợ xe người chơi vào gara và điện thoại. Tin ô tô dự phòng có hạn 7 ngày, giá 65–95% giá mới. SQL kiểm tra quyền sở hữu, XP, tiền, ca vận tải và phiên bản hồ sơ. Chuyển xe và ghi sổ hai bên trong một giao dịch. [Chi tiết và cách chơi](docs/duong-pho-12.md).
- Toàn bộ `npm run release:check` đạt, gồm Chrome, 370 bài Node, SQL PGlite gồm chạy lại migration, thưởng nhiều mốc và giao dịch hai tài khoản, build sản xuất. Chrome 375 × 780 dùng RPC cục bộ để đăng và mua VF 3 giá 28 triệu, mở nhiệm vụ và kiểm tra xe trong điện thoại. Đồng bộ hành trình online chưa được kết nối khi giả lập.
- Còn chạy [SQL 034](supabase/migrations/202612160034_missions_market.sql) sau 033 và [kiểm tra 034](docs/sql/check-034.sql) trên Supabase thật. Sau đó triển khai Vercel, kiểm tra hai tài khoản online và điện thoại thật.

## 16/12/2026 · Phase 12.5 và 12.6 · Đã triển khai cục bộ

- 12.5 thêm bán vé theo ba nhóm trên tuyến liên tỉnh hiện có. Bán vé là bước giao diện, tải lại trước khi đón phải bán lại. RPC cũ quyết toán khi trả khách, không cộng tiền hai lần.
- 12.6 thêm đường đua 3D Hải Vân trong Khám phá. BMW 330i có hỗ trợ theo hướng đường, 1 hoặc 3 vòng, phạt bỏ cổng, kỷ lục lưu trên máy. [Hướng dẫn](docs/duong-pho-12.md).
- Đạt `npm run release:check` gồm SQL cục bộ, build và Chrome. Chạy lại `npm test` sau khi bổ sung ca kiểm tra quyết toán, đạt 369/369. Chrome giả lập đã bán 13 vé, đón khách, thử đua bằng bàn phím và đa chạm, xoay ngang/dọc và lưu kỷ lục.
- Không thêm SQL hoặc biến môi trường. Còn thử điện thoại thật và tài khoản Supabase trực tuyến sau triển khai Vercel.

## 16/12/2026 · Phase 12.4 và 12.4.1 · Đã triển khai cục bộ

- 12.4 mở bán đất Bến Suối và Vườn Trúc, xây nhà mái bằng hoặc hai tầng, cho thuê và nâng sân xe từ 3 lên 6 rồi 9 ô. Phòng trọ giữ 3 ô. [Chi phí và hướng dẫn](docs/duong-pho-12.md).
- 12.4.1 thêm gara 3D theo khu 3 ô, cửa cuốn, đi bộ, xoay góc nhìn, chọn xe gần nhất và xuất phát tại nhà. Giữ chọn nhanh và chặn xe đang chạy ca.
- Toàn bộ `npm run release:check` đạt, gồm kiểm tra Chrome, 365 bài Node, SQL PGlite gồm chạy lại 033 và truy vấn kiểm tra, build sản xuất. Chrome với hồ sơ khách giả lập đã thử mua tại lô, xây nhà, mở 6 ô, xếp xe, lái VF 3 và xuống xe vào lại gara. Kiểm tra cả khung dọc và ngang.
- Còn chạy [033](supabase/migrations/202612160033_property_garages.sql) sau 032 trên Supabase thật, đối chiếu [check-033](docs/sql/check-033.sql), triển khai Vercel và thử trên điện thoại thật.

## 16/12/2026 · Phase 12.2.2 và 12.3 · Đã triển khai cục bộ

- 12.2.2 thêm bùn trên thân xe, lưu bụi trong Khám phá và mở rửa xe miễn phí tại gara. Tấp sát lề phía biển G, dừng hẳn, kích hoạt cổng phun nước 2,4 giây. SQL kiểm tra xe dừng đúng phía tại điểm rửa vdo3. Giữ nguyên độ mòn lốp và má phanh.
- 12.3 thêm công ty vận tải, tuyển ba tài xế theo chuyên môn, phân xe dự phòng, ba tuyến 2/4/6 giờ, bậc kinh nghiệm, bảng thu chi và nhận lãi. Mô phỏng ca theo thời gian thực khi đóng game. Dùng chung khóa xe và tài xế với các cơ sở hiện có. Cập nhật sổ tay, lộ trình và [hướng dẫn](docs/duong-pho-12.md).
- Đã chạy release:check đạt 362 bài Node, SQL PGlite, build, Chrome dọc/ngang và Đoàn xe. Sau khi chỉnh vị trí rửa, góc máy và đồng hồ, chạy lại 15 bài liên quan, test:db, build và git diff --check. Thử Chrome 360×780 và 640×320 với hồ sơ khách, tuyển Thảo Vy, giao VF 3 liên tỉnh và rửa xe bẩn 80%. SQL chạy 032 hai lần, thử song song hai ca, chặn nhận sớm, trùng và rửa giữa đường. Vite còn cảnh báo gói trên 500 kB.
- Chưa triển khai lên Vercel hay Supabase thật. Sau khi xác nhận 031, áp dụng [032](supabase/migrations/202612160032_fleet_wash.sql) và [kiểm tra](docs/sql/check-032.sql). Còn kiểm tra với tài khoản và điện thoại thật. Không cần biến môi trường mới.

## 16/12/2026 · Phase 12.1, 12.1.1, 12.2 và 12.2.1 · Đã triển khai cục bộ

- 12.1 thêm camera, chốt và xe tuần tra, cảnh báo Khám phá, bốn loại biên bản, uy tín nhận VIP, thanh toán và lịch sử trong Cứu hộ. Phát hiện ở phía máy người chơi, Supabase xử lý giao dịch.
- 12.1.1 thêm nhường xe báo chuyển làn, tránh xe dừng trên đường phân làn khi an toàn và tăng khoảng cách bám đuôi giờ cao điểm.
- 12.2 thêm vùng va chạm, móp, đèn hỏng, khói, cảnh báo nguy hiểm, bảo hiểm theo xe, sửa lưu động và hoạt cảnh xe kéo về gara. Đã tách thông báo cứu hộ khỏi bảng đơn trên màn hình hẹp.
- 12.2.1 báo giá xăng hoặc sạc theo ngày Việt Nam tại 23 trạm vdo3, đối chiếu giá trên máy chủ và lưu tiền nạp tại trạm theo đơn. Đã cập nhật lộ trình, README và [hướng dẫn](docs/duong-pho-12.md).
- Kiểm tra release:check đạt 359 bài Node, PGlite (chạy 031 hai lần, kiểm tra phí, vị trí và giá), build, Chrome dọc/ngang, giao dịch trên điện thoại và Đoàn xe. Sau khi bổ sung bài AI và sửa góc xe kéo, chạy lại 20 bài AI và dịch vụ, build, git diff --check và thử Chrome ở 360×800 với xe hỏng 75%, đúng phí và giữ đơn trà sữa. Vite còn cảnh báo gói trên 500 kB.
- Chưa áp dụng [031](supabase/migrations/202612160031_road_care.sql) trên Supabase thật. Xác nhận 030 trước, sau đó chạy 031 và [kiểm tra](docs/sql/check-031.sql). Còn thử tài khoản thật, thiết bị thật và Vercel Preview. Chưa deploy.

## 16/12/2026 · Phase 11.7.1 và 12.0 · Bản ứng viên cục bộ

- 11.7.1 đã triển khai camera quanh xe, chỉnh góc nhìn, lấy nét, mờ theo chiều sâu, giờ và thời tiết riêng. Xuất JPG sạch HUD, giữ chụp nhanh và khôi phục góc lái. Khung xem trước ngừng vẽ khi không chỉnh.
- 12.0 đã nâng lên 12.0.0 và bổ sung kiểm thử camera dọc/ngang cùng [quy trình phát hành và quay lui](docs/phat-hanh-12.md).
- Đã chạy release:check trên Chrome (354 bài Node, SQL PGlite, build, trang, mobile, Đoàn xe), git diff --check và thử sáu lượt mở/đóng camera. Đã kiểm tra xuất JPG hoàng hôn và trở về chuyến trời mưa.
- Chưa phát hành. Còn thử iPhone, Android, hai tài khoản Supabase, xác nhận SQL 030 và kiểm tra Vercel Preview.

## 16/12/2026 · Phase 11.8.1 · Đã triển khai cục bộ

- Gara cho đăng ký biển cá nhân, xem giá, xác nhận phí và đổi miễn phí giữa các biển đã mua theo mẫu xe. Giữ biển theo tài khoản khi bán xe. Bản thử chỉ hiện ở Showroom. Lịch sử ngân hàng hiển thị biển đã mua.
- SQL 030 sau 029 chuẩn hóa và tính phí trong giao dịch nghề nghiệp, dùng khóa hồ sơ, mã yêu cầu, phiên bản, RLS và chỉ mục duy nhất trong sổ giao dịch. Supabase tự lấy biển khi vào đoàn. Xóa biển chưa xác minh trên các ghế cũ, giữ phòng.
- `npm run release:check` đạt 351 bài test, build, Chrome dọc/ngang và đoàn xe. Build lại sau khi chỉnh nút xác nhận và `git diff --check` đạt. Kiểm thử SQL PGlite gồm chạy migration hai lần, phí, trùng biển giữa hai tài khoản, ràng buộc duy nhất, thiếu tiền, gửi lại giao dịch, đổi xe, phân quyền, biển giả trong đoàn và kiểm tra khôi phục. Chrome dùng hồ sơ giả lập để thử hủy, mua, báo trùng và đổi miễn phí. Hai nút xác nhận và hủy có kích thước bằng nhau tại 320, 390 và 844 px.
- Còn chạy [SQL 030](supabase/migrations/202612160030_personal_plates.sql) và [kiểm tra](docs/sql/check-030.sql) trên Supabase thật, phát hành Vercel rồi thử bằng hai tài khoản thật. Không cần biến môi trường mới.

## 16/12/2026 · Phase 11.8 và 11.9 · Đã triển khai cục bộ

- 11.8 · Bảng màu tự chọn, màu mâm và tem hiện có, mâm 6/10 chấu, gầm ±3 cm, đèn khoang lái, thời điểm sang số và độ cứng treo theo loại xe. Ba bản phối trên thiết bị theo tài khoản và xe, so sánh thông số và giá nâng cấp còn thiếu. Chỉ áp dụng tùy chọn hợp lệ trong Nghề nghiệp. Gầm thay đổi hiển thị, giữ nguyên vùng va chạm. Các bậc dự toán không cấp quyền nâng cấp.
- 11.9 · Định vị tiếng xe trên đường chính và nhánh theo camera, khoảng cách, loại động cơ và vận tốc tương đối. Giới hạn 4 nguồn xe gần nhất, 2 ở chất lượng thấp. Thêm hướng cho âm nền và thao tác trong cabin, tiếng bật đèn và gạt mưa.
- `npm run release:check` đạt 350 bài test, SQL, build, Chrome dọc/ngang và đoàn xe. `git diff --check` đạt. Chrome hồ sơ khách thử đủ ba ô, tải lại, chuyển Xforce sang VF 3, số dư giữ nguyên. Đã kiểm tra chiều rộng 320, 390 và 844 px. Đo hai kênh bằng Web Audio khi xoay 180° và ghi nhận hai nguồn xe trong Đô thị mã spring.
- Còn nghe thử trên thiết bị thật và kiểm tra đồng bộ sơn, mâm, tem với tài khoản thật. Không cần migration hay biến môi trường mới. Chưa deploy.

## 16/12/2026 · Phase 11.6 và 11.7 · Đã triển khai cục bộ

- 11.6 · Thêm cổ áo, chi tiết mặt NPC, sách và điện thoại. Nhân vật bước qua cửa trong 0,52 giây, đưa tay theo kiện hàng khi bàn giao và nâng điện thoại khi đi bộ rảnh tay. Giữ nguyên vị trí kiểm tra giao hàng và va chạm. Thư viện giảm khách buổi trưa, người đợi xe thỉnh thoảng xem điện thoại.
- 11.7 · Giọt nước mờ dần sau mỗi lượt quét đúng vùng lưỡi gạt. Vũng nước lan theo độ ướt, gió làm nghiêng hạt mưa và lay cây, màn sương thay đổi theo vị trí. Chớp sáng trên trời và ánh sáng môi trường, tiếng sấm trễ 1,6–3,36 giây qua bộ trộn âm thanh đường phố. Giảm chuyển động sẽ tắt chớp và dừng hoạt ảnh gạt kính.
- `npm run release:check` đạt 344 bài test, SQL, build và kiểm thử Chrome dọc, ngang, đoàn xe. `git diff --check` đạt. Đã đo tín hiệu kênh sấm trong Chrome. Chrome với Xforce tại Đô thị, mã spring, thời tiết Mưa, Ghế lái, đồ họa cao. Đã thử 118 giọt, chuyển động cần gạt, phím J và Enter hai chiều.
- Hoạt ảnh bước qua cửa chưa mô phỏng bản lề cửa. Còn kiểm tra trên điện thoại thật. Không cần migration hay biến môi trường mới. Chưa deploy.

## 16/12/2026 · Phase 11.4 và 11.5 · Đã triển khai cục bộ

- 11.4 · Thêm Thư viện Ánh Dương vào nhóm địa điểm đô thị trên bản đồ. Tìm thêm đất trống sau nhà tới 28 m từ mép đường, kiểm tra độ phẳng, lối vào và lan can. Bổ sung người chờ ở cổng trường, khách thư viện và tài xế cạnh ô đỗ. Chợ và quán giảm khách buổi trưa, công viên giữ lịch thể thao theo thời tiết.
- 11.5 · Dùng một xe van trong luồng khám phá làm xe cấp cứu 115 có đèn báo. Xe cùng chiều nhường làn khi đủ khoảng cách, xe máy hạn chế vượt và đi chậm khi nép lề. Xe buýt báo rời trạm, xe AI giảm tốc sớm gần người sang đường theo tầm nhìn và giờ cao điểm. Giữ kiểm tra đèn tín hiệu và va chạm.
- `npm run release:check` đạt 340 bài test, SQL, build và kiểm thử Chrome gồm màn hình dọc, ngang và đoàn xe. `git diff --check` đạt. Thử 8 mã thế giới đô thị với lối vào, vị trí người chờ ở trường, thư viện và bãi đỗ lúc 17h. Mô phỏng nhường xe khi làn bên trống và khi bị chiếm.
- Thư viện có ngoại thất và điểm dẫn đường, chưa có nội thất. Xe 115 dùng tín hiệu đèn, chưa có âm thanh riêng. Còn thử trên điện thoại thật. Không cần migration hay biến môi trường mới. Chưa deploy.

## 16/12/2026 · Phase 11.2 và 11.3 · Đã triển khai cục bộ

- 11.2 · Đồng bộ độ bám và ABS giữa trường lái, sa hình, khám phá và nghề nghiệp. Cập nhật trả lái theo tốc độ, trượt khi phanh, chuyển tải và góc lái, quãng lăn riêng từng bánh. Giữ cách căn lái tốc độ thấp và luật chấm điểm.
- 11.3 · Thêm người lái trên xe con, chỉnh kính, rãnh lốp, quầng đèn phanh và xi nhan. Bụi hoặc nước bắn theo điều kiện đường, xe điện không có khói xả. Tắt hiệu ứng hạt khi giảm chuyển động, tiết kiệm pin hoặc giảm chi tiết.
- `npm run release:check` đạt cả 336 bài test, SQL, build và kiểm thử trình duyệt dọc, ngang. Đã xem camera trước, sau trên Chrome với Xforce, BMW 330i, VF 3 và Volvo FH.
- Còn thử độ mượt trên Android và iPhone thật trong phiên dài. Không cần migration hay biến môi trường mới. Chưa deploy.

## 16/12/2026 · Phase 11.1 và 11.1.1 · Đã triển khai cục bộ

### 11.1 · Hiệu năng
- Giữ 20–23 ô địa hình thay vì 25, ưu tiên ô gần và tái sử dụng ô còn trong vùng nhìn. Kiểm tra biên ô, tọa độ âm và bán kính 220 m. Dừng khung hình 3D phía sau điện thoại, bản đồ, nội thất và showroom khi chơi đơn. Máy ảnh yêu cầu khung hình mới khi chụp.
- Chrome mô phỏng cùng cảnh 360 × 800 ở chất lượng thấp và tiết kiệm pin. Trong 1,2 giây khi mở điện thoại, số lệnh vẽ WebGL giảm từ 27.731 xuống 0. Đóng lại ghi nhận 28.481 lệnh trong 1,2 giây. Đây là số đo riêng cho cảnh thử.
- Thử tải cảnh đô thị trong khoảng 2 giây. Ba lượt mô phỏng dịch chuyển 32 bước mỗi lượt, mỗi bước 30 m. Bộ nhớ JS sau thu gom rác lần lượt khoảng 124, 127 và 127 MiB. Sau khi rời ba lượt sân tập còn 21, 21 và 22 MiB. Chưa đo pin hoặc nhiệt độ trên máy thật.

### 11.1.1 · Điện thoại Nghề nghiệp
- 12 ứng dụng, bổ sung Danh bạ, Thời tiết và Cứu hộ. Dùng chung danh bạ, lời mời và tin nhắn riêng với Cộng đồng. Xem thời tiết trong game, tìm xưởng hoặc trạm năng lượng, xác nhận về gara. Thêm điều hướng quay lại theo từng màn và giữ phím T khi gõ tin.
- Đã cập nhật README và Sổ tay. Chrome mô phỏng kiểm tra nhắn tin với dữ liệu giả, về gara giữ đơn, ảnh JPG và điều hướng ở 320 × 640, 568 × 260. Đã kiểm tra ảnh chụp màn hình sau khi đổi bố cục ngang thấp thành hai hàng sáu nút.
- npm run release:check đạt 332/332 kiểm thử, SQL PGlite, build, các trang, mobile hai chế độ pin và đoàn xe mô phỏng. Build lại sau chỉnh CSS và git diff --check đạt.
- Còn thử tin nhắn hai tài khoản thật, hiệu năng Android và iPhone trong phiên dài. Không cần migration hay biến môi trường mới. Chưa deploy.

## 16/12/2026 · Kế hoạch 11.1–13.0

Đã cập nhật [lộ trình chi tiết](Vietnam-Driving-Online-Master-Plan.md#roadmap-11-13). Đã triển khai 11.1.1 cục bộ, bốn phase bổ sung còn lại đang ở trạng thái dự kiến.

| Phase | Tính năng |
|---|---|
| 11.1.1 | Nâng cấp điện thoại trong game, bổ sung danh bạ, thời tiết và cứu hộ. |
| 11.7.1 | Máy ảnh điện ảnh, chỉnh cảnh và xuất ảnh. |
| 11.8.1 | Đăng ký biển số cá nhân duy nhất trên Supabase. |
| 12.2.1 | Giá xăng theo ngày và trạm, sạc điện và lợi nhuận chuyến. |
| 12.4.1 | Đi bộ vào gara 3D và chọn xe để lái. |

Đã đối chiếu các ứng dụng điện thoại hiện có, kiểm tra thứ tự và tính duy nhất của các mốc, liên kết nội bộ và khoảng trắng bằng git diff --check. Bước lập kế hoạch chỉ cập nhật tài liệu.

## 16/12/2026 · Phase 10.9 và bản ứng viên 11.0.0

- **10.9** — Trưởng đoàn có thể đặt điểm tập kết ở xe đang dừng. Bảng đoàn hiển thị khoảng cách, số tài xế sẵn sàng, điều kiện khởi hành và dự tính thưởng giao nhóm theo migration 023. Loại hành khách khỏi số tài xế, không tính người mất mạng vào số đã đến. Thêm ba tin nhắn nhanh và chuyển GPS về điểm hẹn khi đoàn đặt đích mới.
- **11.0** — Thêm Sổ tay hoạt động trong Hướng dẫn với năm chủ đề và liên kết vào game. Sảnh thử kiểm tra cập nhật lại khi có mạng sau lỗi kết nối. Đồng bộ phiên bản 11.0.0, README, kế hoạch và [quy trình kiểm tra phát hành](docs/phat-hanh-11.md).
- **Kiểm tra** — Bản dựng cục bộ 11.0.0.mxpml5iv đạt npm run release:check gồm 330/330 kiểm thử, SQL PGlite, build, 12 trang ở 360 và 1366 px, mobile bật và tắt tiết kiệm pin, hai phiên Chrome với Realtime mô phỏng. Đã thử tập kết, nhắn nhanh, cùng sẵn sàng, mở chặng đầu và hủy chuyến phượt. Git diff --check đạt.
- **Còn lại** — Chưa push hay deploy. Cần thử trên Android và iPhone thật, hai tài khoản Supabase trực tuyến, đi đủ ba chặng, đối chiếu giao dịch và kiểm tra Turnstile trên tên miền triển khai. Không thêm migration hay biến môi trường sau 029.

## 16/12/2026 · Phase 10.7 và 10.8 · Đã triển khai cục bộ

### 10.7 · Tủ đồ và gara
- Tủ đồ có 3 ô lưu ngoại hình gồm áo, quần, màu da, tóc và phụ kiện. Chọn ô để mặc thử, ghi đè hoặc mặc và lưu.
- Gara cho xem thử Hoàng hôn, Băng lam và Đêm phố trên xe 3D. Lưu riêng từng phần sơn, mâm, tem qua giao dịch hiện có. Với xe chỉ hỗ trợ sơn, bản phối chỉ thay sơn.

### 10.8 · Bảng việc và kế hoạch mua xe
- Lọc đơn lẻ theo điều kiện xe và XP, sắp theo cước, cước/km, quãng giao hoặc XP. Luôn giữ chuyến đang làm.
- Chọn mục tiêu ở gara hoặc bảng việc. Hiện số tiền và XP còn thiếu, tổng cước và trung bình tối đa 10 chuyến gần nhất. Bảng việc ước tính theo lịch sử, gara theo đơn lẻ có cước cao nhất đủ điều kiện. Chưa trừ chi phí.
- Ô trang phục và mã xe mục tiêu lưu theo hồ sơ trên trình duyệt. Không thay đổi giá, tiền thưởng, quyền sở hữu hay cách Supabase xác nhận giao dịch.

### Kiểm tra
- 327/327 kiểm thử, SQL, build và git diff --check đạt. Đã chạy lại test:browser thành công sau khi Vite tải lại trang giữa lượt đầu, gồm các trang, mobile hai chế độ pin và đoàn xe.
- Chrome với hồ sơ khách thử nghiệm đã kiểm tra lưu và mặc lại bộ đồ, lưu từng phần bản phối, lọc đơn, tải lại mục tiêu và chọn xe từ gara sang bảng việc.
- Chưa thử trên thiết bị thật hoặc tài khoản production, chưa deploy. Không cần migration hay biến môi trường mới.

## 16/12/2026 · Phase 10.6 · Thể thao trong công viên · Đã triển khai cục bộ

- Thêm sút cầu môn và giao cầu lông, mở rộng ném bóng rổ thành thử thách 5 lượt. Mỗi môn có quỹ đạo riêng, bảng điểm riêng trong chuyến chơi và kết quả sau lượt cuối. Chơi lần thứ sáu bắt đầu vòng mới. Không cộng tiền hay XP.
- Trong Khám phá hoặc Lái tự do nghề nghiệp khi chơi một mình, mở bản đồ → Thể thao để tìm sân gần nhất trong vùng đã tải. Dừng xe, nhấn Enter, đi bộ vào sân rồi nhấn F hoặc chạm nút hoạt động. Canh vạch trắng vào vùng xanh. Bảng điểm dùng hai cột khi xoay ngang màn hình thấp.
- Đã đạt 323/323 kiểm thử, SQL, build và git diff --check. Chạy riêng test:browser thành công sau khi sandbox chặn cổng 4173. Kiểm tra Chrome cục bộ với nhân vật được đặt tại từng sân sau khi xuống xe, cả ba môn đều nhận thao tác và báo điểm. Kiểm tra riêng hộp thoại 568×260 và 320×640.
- Còn kiểm tra cảm giác canh thời điểm trên điện thoại thật. Chưa deploy, không cần SQL hay biến môi trường mới.

## 16/12/2026 · Phase 10.5 · Nội thất và âm thanh xe · Đã triển khai cục bộ

- Màn hình hỗ trợ dẫn đường vẽ tuyến GPS của chuyến đi theo hướng xe. Bổ sung trạng thái xăng hoặc pin, giới hạn tốc độ và cảnh báo theo mẫu xe. Chỉnh thang đồng hồ cơ lên 180 km/h, đồng bộ vòng tua và tiếng máy, chỉnh góc nhìn VF 3 và khoảng cách giữa GPS với gương.
- Sân tập và thế giới mở dùng chung âm thanh tổng hợp cho thao tác khởi động, chuyển số, phanh tay và dây an toàn. Tiếng lốp thay đổi theo mặt đường, tiếng gió theo tốc độ. Xe điện có âm báo sẵn sàng.
- Kiểm tra release:check đạt 320/320 kiểm thử, SQL, build, giao diện mobile mô phỏng và đoàn xe. Sau chỉnh góc nhìn đã build lại và kiểm tra Chrome với Xforce, BMW 330i, VF 3, Volvo FH và showroom Isuzu. Đã kiểm tra tín hiệu Web Audio khi khởi động và vào số lùi trong Khám phá. Git diff --check đạt.
- Còn nghe thử và cân bằng âm lượng trên điện thoại thật. Chưa triển khai Vercel. Không cần migration hoặc biến môi trường mới.

## 16/12/2026 · Phase 10.3 và 10.4 · Đã triển khai cục bộ

### 10.3 · Ánh sáng và môi trường

- Mây che nắng theo mật độ, bầu trời chuyển màu lúc bình minh và hoàng hôn. Đèn đường sáng dần, cửa sổ nhà phố sáng theo nhóm, đèn pha theo công tắc xe. Tán cây dao động theo gió và thời tiết, hỗ trợ giảm chuyển động.
- Mặt đường ướt phản chiếu nắng và ánh sáng cửa hàng tới khi khô. Vòng nước dừng khi tạnh mưa. Giữ hiệu ứng phản chiếu nâng cao cho các mức đồ họa từ Trung bình trong thế giới mở.
- Kiểm tra Chrome cục bộ ở mức Cao tại Đô thị với mã spring, góc lái và sau xe, giả lập 06:30, 12:00, 17:48 và 21:00 có mưa.

### 10.4 · AI giao thông

- Trên đường có dải phân cách, xe chọn xe phía trước gần nhất, báo rẽ ít nhất 0,65 giây trước khi đổi làn và hủy ý định khi khoảng trống bị thu hẹp. Xe máy xếp lệch trong phạm vi làn khi đi chậm trên đường khô. Điều chỉnh mật độ và tốc độ đô thị theo giờ cao điểm.
- Người đi bộ kiểm tra hướng và tốc độ xe tiến hoặc lùi trước khi bước xuống vạch qua đường, tăng khoảng chờ nếu mặt đường ướt. Xe đường nhánh dự đoán thời điểm tới giao lộ và xét thứ tự chờ khi hai xe đến gần như cùng lúc.
- Bộ release:check đạt với 314 kiểm thử Node, SQL PGlite, build, Chrome kiểm tra trang, mobile và đoàn xe. Sau tinh chỉnh cuối, build và 315/315 kiểm thử Node đạt, gồm hai xe cắt ngang theo cả hai thứ tự xử lý. Đã kiểm tra lại góc sau xe trong Chrome. git diff --check đạt.
- Chưa thử trên điện thoại thật hoặc đo tải GPU trong phiên dài. Chưa push hay triển khai Vercel. Không cần đổi SQL hoặc biến môi trường. Tiếp theo là 10.5 về nội thất và âm thanh xe.

## 16/12/2026 · Phase 10.1 và 10.2 · Đã triển khai cục bộ

### 10.1 · Hiệu năng và giao diện

- 10.1.1 · Chỉ tạo bộ đệm cho gương đang dùng, giải phóng khi đổi cấu hình hoặc rời cảnh. Kiểm tra luân phiên Xforce, số sàn và Xforce sau khi rời bản đồ giao hàng. Sau mỗi lần về Trường lái, không còn canvas và heap JS sau thu gom khoảng 21 MiB trên Chrome cục bộ.
- 10.1.2 · Giảm chi tiết trang trí nhà, giới hạn tần suất cập nhật cây, giảm vùng cây cỏ khi tiết kiệm pin hoặc thiếu FPS. Ở chất lượng thấp chỉ dựng xe AI trong 125 m, tiếp tục mô phỏng giao thông.
- 10.1.3 · Ngoài điều chỉnh độ phân giải, tự giảm chi tiết sau 3 khoảng đo FPS thấp và phục hồi sau 8 khoảng đo ổn định ở mức cao. Giảm tần suất vẽ gương, giải phóng bộ đệm hiệu ứng hình ảnh khi hạ chi tiết.
- 10.1.4 · Dừng vòng dựng cảnh lái khi tab ẩn, tiếp tục khi hiện. Tiết kiệm pin dùng gương nhỏ và giới hạn 30 FPS. Không thay đổi hạn giao hàng hay thời gian chấm thi.
- 10.1.5 · Tải trước mô-đun khi nhấn hoặc đặt tiêu điểm vào liên kết, bỏ qua khi trình duyệt bật tiết kiệm dữ liệu. Tiến độ dựa trên giao diện, khởi tạo WebGL và khung hình đầu tiên.
- 10.1.6 · Tăng vùng bấm và giới hạn hộp thoại cài đặt, bản đồ, điện thoại theo vùng an toàn. Tách chỉ dẫn xuất phát, xi nhan và bản đồ thi. Trên màn hình thi cảm ứng, chỉnh âm báo trong cài đặt, ẩn FPS để dành chỗ cho điểm và thời gian.

### 10.2 · Cảm giác lái

- Phân biệt sedan, SUV, xe điện, xe tải và xe khách qua phản hồi vô lăng ở tốc độ cao, độ nghiêng thân và tốc độ hồi giảm xóc. Giữ góc đánh lái khi đỗ xe. Giảm xóc và camera sau xe dùng chung ở sân tập, đường trường, Khám phá và Nghề nghiệp. Tôn trọng tùy chọn giảm chuyển động.
- Bổ sung gờ tại sự kiện tan học và ổ gà trước công trường. Hình vẽ và độ lệch theo bánh dùng chung tọa độ. Độ bám đường nhựa, đất và cỏ phục hồi theo quá trình khô sau mưa. Sân tập giữ mặt đường khô, quỹ đạo và quy tắc chấm điểm hiện có.
- Đạt 308/308 kiểm thử Node, SQL PGlite, build và kiểm tra Chrome các trang, mobile bật/tắt tiết kiệm pin, chuyển tab mô phỏng, đổi xe, thoát chuyến và đoàn xe.
- Kiểm tra riêng giao diện thi qua máy chủ Vite cục bộ dùng dữ liệu lượt thi giả ở 320 × 640, 568 × 260 và 812 × 375. Đường dẫn sân tập công khai vẫn mở lái tự do.
- Chưa đo pin, nhiệt độ máy, RAM toàn ứng dụng hay GPU trên điện thoại thật. Chưa triển khai Vercel. Không đổi SQL hoặc biến môi trường.

## 16/12/2026 · Lộ trình 10.x

- 10.1 · Hiệu năng và giao diện. Kiểm tra bộ nhớ, giảm tải cảnh 3D, tự điều chỉnh chất lượng, tiết kiệm pin, tiến độ tải, kiểm tra mobile.
- 10.2 · Cảm giác lái. Phản hồi vô lăng, giảm xóc, chuyển tải, độ bám, camera, phân biệt dòng xe và đồng bộ các chế độ.
- 10.3 · Đồ họa môi trường và ánh sáng.
- 10.4 · AI giao thông và người đi bộ.
- 10.5 · Nội thất và âm thanh xe. Đã triển khai cục bộ.
- 10.6 · Hoạt động trong thành phố. Đã triển khai cục bộ.
- 10.7 · Cá nhân hóa nhân vật và độ xe. Đã triển khai cục bộ.
- 10.8 · Nghề nghiệp và kinh tế. Đã triển khai cục bộ.
- 10.9 · Multiplayer và hoạt động nhóm. Đã triển khai cục bộ.
- 11.0 · Hoàn thiện trải nghiệm và phát hành. Bản ứng viên đạt kiểm tra cục bộ, chưa phát hành production.

## 16/12/2026 · Phase 10.0 · Điện thoại xoay ngang

- Tách nút giao hàng khỏi xi nhan và vô lăng, chuyển FPS sang phía bản đồ, căn giữa bảng chọn số. Khi màn hình ngang cao tối đa 550 px, thu gọn chi tiết đơn và ẩn đồng hồ trong game. Lúc đi bộ trên màn hình ngang cao tối đa 300 px, đặt thao tác đơn giữa hai cụm điều khiển dưới.
- Build thành công và 302 kiểm thử đạt. Playwright Chrome kiểm tra giao hàng, đi bộ và sân tập số sàn, mở bảng số và đo vùng chồng lấn khi lái ở 568 × 260, 640 × 320, 812 × 300 (giả lập vùng an toàn) và 844 × 390.
- Cần đối chiếu trên iPhone thật có thanh trình duyệt thay đổi chiều cao.

## 16/12/2026 · Phase 10.0 · Trở về sảnh trên điện thoại

- Thêm nút hình ngôi nhà ở góc trên trái khung lái cảm ứng. Hỏi trước khi rời bài thi đang chạy hoặc đoàn xe. Chờ lưu chuyến nghề nghiệp trước khi về sảnh.
- Khung lái theo chiều cao và mép trên của vùng hiển thị khi thanh trình duyệt thay đổi. Tách đồng hồ khỏi nút về sảnh và bố trí chỉ dẫn GPS giữa thông tin xe và bản đồ trên màn hình hẹp.
- Build thành công, 302 kiểm thử đạt. Playwright trên Chrome mô phỏng màn hình dọc, ngang, thay đổi vùng hiển thị, thao tác đồng thời hai phanh và về sảnh từ sân tập hoặc khi đi bộ giao hàng. Đơn trà sữa của khách vẫn còn sau khi thoát.
- Còn kiểm tra trên Chrome iPhone thật sau khi triển khai lên Vercel.

## 16/12/2026 · Phase 10.0 · Bản ứng viên 10.0.0 và phanh tay trên điện thoại

- Phanh tay dùng chung cho Trường lái và thế giới mở. Khi cầm dọc, nút nằm dưới cùng cột trái. Khi xoay ngang, nút nằm bên trái cụm cần số. Nút 46 × 46 px, có biểu tượng và nhãn Hạ hoặc Kéo. Phanh chân vẫn ở bên phải. Giữ phím F trên máy tính.
- Đồng bộ phiên bản package, version.json và Góp ý. Đặt no-store cho version.json, sửa mô tả chia sẻ đoàn 4 người. Thêm lệnh npm run release:check, [hướng dẫn theo dõi và quay lui](docs/phat-hanh-10.md) và [truy vấn chỉ đọc sau 029](docs/sql/check-029.sql).
- Bản cục bộ 10.0.0.mxpk6y2d đã qua release:check. Bộ Node sau khi thêm kiểm tra phiên bản và cache đạt 302/302. Build Vite, git diff --check và công cụ kiểm kê tài nguyên đạt. PGlite chạy migration đến 029, thử mua và dùng đồ, chống ghi lặp, kiểm tra quyền, phục hồi và đối chiếu 26 bảng.
- Chrome thử bản build 12 trang ở 360 và 1366 px. Vite dev thử hai ngón giữ phanh chân, hạ rồi kéo phanh tay trên xe tự động giao trà sữa và xe số sàn sân tập ở 320 × 640, 640 × 320, 390 × 844, 844 × 390. Đã thử HUD đi bộ, chế độ tiết kiệm pin và phòng hai người qua Realtime mô phỏng.
- Chưa phát hành công khai, chưa push hoặc thay đổi Supabase thật. 10.0 không thêm migration. Trước khi mở cần xác nhận 029, sao lưu và phục hồi trên môi trường riêng, thử Android và iPhone thật, hai tài khoản online, Turnstile và theo dõi sau triển khai.

## 16/12/2026 · Phase 9.9.9 · Hiệu năng thế giới 3D

- Đã tối ưu tra cứu mặt đường, lấy mẫu vỉa hè và tìm điểm gần nhất trên tuyến. Dùng mảng định kiểu khi tạo lưới mặt đường. Giới hạn phần đường, vạch sơn, vỉa hè, người đi bộ và đèn giao thông được vẽ quanh người chơi. Cửa sổ hiển thị đi theo người khi xuống xe. Giảm chi tiết và dung lượng bộ đệm cư dân ở mức Thấp. Giữ dữ liệu vật lý, GPS và mô phỏng giao thông.
- Đo thời gian tạo bản đồ bằng Node với CPU profiler và GC trước mỗi lượt. Trung vị 4 lượt cho mỗi mã, spring chỉ Đô thị giảm từ 955 xuống 578 ms. vdo3 gồm Đô thị, Khu công nghiệp, Nông thôn và Ven biển giảm từ 695,5 xuống 413 ms. Mã băm danh sách vật thể, công viên, lô đô thị và điểm dịch vụ trùng trước và sau cho cả hai bản đồ.
- Chrome cục bộ với kích thước 390 × 844, DPR thiết bị mô phỏng 2, cảm ứng, đồ họa Thấp. Cùng góc nhìn đi bộ tại chợ vdo3, 5 giây mỗi lần đo. Số đối tượng trong cảnh giảm từ 13.914 xuống 9.306. Số tam giác khung hình mẫu giảm từ 392.372 xuống 96.746. Heap JavaScript sau thu gom giảm từ 138 xuống 106 MiB, về 105 MiB sau khi chuyển qua quán, hai công viên rồi quay lại chợ. FPS trước và sau đều khoảng 60. Đây là phép đo cục bộ, chưa đo tổng RAM hay bộ nhớ GPU trên điện thoại.
- Build thành công, git diff --check sạch và 300/300 kiểm thử Node đạt. Đã thử chuyển vị trí ô tô ở 8 mốc trên tuyến trong Chrome ngang 844 × 390, gồm quay lại điểm ban đầu. Còn đo khi lái lâu trên thiết bị Android và iOS thật. Chưa triển khai Vercel. Phase này không thêm SQL, vẫn cần 029 cho giao dịch của 9.9.8.

## 16/12/2026 · Phase 9.9.7 và 9.9.8 · Cảnh quan và tương tác

- 9.9.7 đã thêm hồ sen có lối đi qua cầu, khung thành sân bóng đá mini, sân cầu lông, vòng quay sân chơi, thùng rác, lối sau nhà, hàng rào, hoa ban công, điều hòa và biển quảng cáo. Cây ven đường đung đưa, ánh sáng đổi lúc chạng vạng, mặt đường khô dần cả khi đi bộ và khi dùng đồ họa thấp.
- 9.9.8 trong thế giới chơi đơn, đến gần và bấm F khi đi bộ hoặc chạm nút hiện theo vị trí. Có thể ngồi ghế, đứng dậy, tập thể dục, ném bóng rổ theo vạch và xem cư dân quay về phía mình. Bóng đá và cầu lông hiện là cảnh quan.
- Sự nghiệp → Lái tự do cho phép mua cà phê, bánh mì và nước, dùng đồ trong túi tại quầy, nhận đơn ở chợ và siêu thị. Điểm lấy và trả theo tuyến nghề hiện có. Xe dừng gần trạm có thể nạp khi xuống xe. Dùng G khi dắt xe hoặc lái minibus, coach tại bến để giữ F cho phanh. Đón khách từ 05–22h, chờ 5 giây, trả tại bến khác. Chuyến tự do không cộng tiền hay XP.
- Chạy [migration 029](supabase/migrations/202612160029_city_supplies.sql) sau 028 trước khi triển khai. Kết quả cần có version 029 và city_supplies true. Hồ sơ đăng nhập dùng giao dịch Supabase, tối đa 9 đơn vị mỗi loại. Máy chủ kiểm tra giá, số dư, số lượng và phiên bản hồ sơ. Vị trí gần quầy do game kiểm tra. Hồ sơ khách vẫn lưu cục bộ.
- Build thành công, 295/295 kiểm thử Node đạt, git diff --check sạch. Chrome cục bộ dùng hồ sơ thử nghiệm đã mua hàng, mở giao diện 390 × 844, ném bóng, ngồi, đứng lên và đổ xăng. PGlite chạy 009–026 và 029 hai lần trên cơ sở dữ liệu tạm với auth giả lập. Đã thử mua, dùng, gửi lặp, sai phiên bản, thiếu tiền, túi đầy, vật phẩm lạ và tính phí nạp.
- Chưa chạy trên Supabase thật hoặc triển khai Vercel. Còn thử tuyến đón khách bằng xe thật trong game và đo hiệu năng trên điện thoại thật ở 9.9.9.

## 16/12/2026 · Phase 9.9.5 và 9.9.6 · Cư dân và hoạt ảnh

- 9.9.5 đã thêm người chạy bộ, tập thể dục, nghỉ trên ghế, dẫn bóng rổ, uống cà phê, bán hàng, xem hàng và đi dạo. Giờ trong game và thời tiết quyết định hoạt động. Người di chuyển dừng khi bị chắn và có phản ứng va chạm với xe.
- Chỉ áp dụng cho Khám phá chơi đơn khi bật giao thông. Hai nhóm hình học dùng chung cho tối đa 8, 16, 24 hoặc 32 cư dân theo chất lượng. Quầy hàng chưa hỗ trợ giao dịch.
- 9.9.6 đã bổ sung chi tiết tóc, mắt, chớp mắt, tay áo và đồng hồ. Chỉnh chuyển động thân, khuỷu tay và chân khi đi, chạy, vẫy tay, bê đồ và đứng nghỉ.
- Build thành công, 290/290 kiểm thử Node đạt, gồm 4 bài mới cho cư dân. Đã xem cảnh thử riêng của công viên, quán và chợ trong Chrome. Còn đo FPS trên điện thoại thật và kiểm tra trực tiếp khi lái qua các khu phố. Chưa triển khai Vercel. Không đổi SQL.

## 16/12/2026 · Phase 9.9.3 và 9.9.4 · Địa điểm đô thị

- 9.9.3 thêm chung cư An Bình, trường Tiểu học Ban Mai, bệnh viện Hòa An và siêu thị Mầm Xanh. Mỗi loại có biển tên, hình khối, mái và màu nhận diện riêng. Cửa sổ một số tầng sáng về đêm.
- 9.9.4 thêm cà phê Vòm Lá có bàn dù, chợ Hoa Nắng có quầy trái cây và phố đi bộ Ánh Trăng có đèn lồng, bồn hoa và xe hàng rong. Mô hình ngoại cảnh để lái xe tới và đi bộ tham quan. Chưa có mua bán, nội thất hay hoạt động NPC mới.
- Bản đồ M có nhóm Địa điểm đô thị gần nhất. Chọn từng loại để dẫn đường tới phố cạnh lối vào. Kiểm tra đường, địa hình, vật cản, công viên, vị trí dịch vụ và lối bộ hành trước khi đặt. Dùng chung hình học theo mẫu và chia việc tìm đất theo đường khi tải vùng mới.
- Đã kiểm tra cảnh dựng bảy mẫu bằng Chrome. Hai bản đồ chỉ chọn Đô thị có đủ bảy loại, mã spring sinh 32 địa điểm và long-bien sinh 30 trong cửa sổ ban đầu. Build thành công, 286/286 kiểm thử Node đạt. Chưa đo FPS trên điện thoại thật hay triển khai Vercel. Không đổi SQL.

## 16/12/2026 · Phase 9.9.2 · Công viên đô thị và nhân vật

- Bố trí công viên 26 × 20 m trong các khoảng trống ven trục đường đô thị. Kiểm tra mặt đất, đường nhánh, rào, công trình và điểm dịch vụ trước khi đặt. Mỗi mẫu dùng chung hình học tĩnh, hiển thị theo vùng gần người chơi. Đèn đổi độ sáng buổi tối.
- Có sân bóng rổ hoặc sân chơi với cầu trượt và xích đu, đài phun nước, đường đi bộ, hoa, cây và ghế. Có va chạm với đồ vật. Chưa có tương tác chơi bóng, trượt hay ngồi xích đu.
- Bản đồ M có nhóm Công viên và sân chơi, liệt kê tối đa sáu điểm gần nhất. GPS dẫn đến đường gần công viên để xuống xe. Cải thiện mặt, tóc, áo, ba lô và giày của nhân vật tùy chỉnh.
- Kiểm tra Chrome với hai mô hình riêng, build thành công, 283/283 kiểm thử Node đạt. Bản đồ Đô thị mã spring sinh 15 công viên, long-bien sinh 12. Kiểm thử vị trí, đường đi, vật cản và vùng sa mạc. Còn đo hiệu năng điện thoại thật và lái thử trên bản triển khai. Không đổi SQL.

## 15/12/2026 · 9.9.1 · Sửa sảnh và thử góp ý trên localhost

- Tách React key của đồng bộ và màn hình khi đường dẫn sảnh rỗng. Vite dev trên localhost, 127.0.0.1 và [::1] dùng widget thử chính thức, nút Thử biểu mẫu không gửi dữ liệu. Bản triển khai giữ xác minh thật. Bổ sung thông báo lỗi Turnstile.
- Build đạt, không có khóa thử trong JS production. 5/5 kiểm thử liên quan đạt. Chrome 360 px trên 127.0.0.1 với tài khoản mô phỏng mở được sảnh, không cảnh báo trùng key, xác minh bằng widget thử thật và không gọi API góp ý. Còn thử phiên đăng nhập và tên miền Vercel thật.

## 15/12/2026 · Phase 9.9.1 · Chống spam góp ý, đã thử cục bộ

- Đổi nhãn thành Góp ý, giữ hai lựa chọn Báo lỗi và Góp ý, hiển thị số ký tự và đếm ngược. Khách sao chép. Chỉ tải Turnstile khi người dùng đăng nhập mở biểu mẫu.
- Vercel kiểm tra dữ liệu, giới hạn theo IP trên từng instance, xác minh Turnstile và tài khoản. [028](supabase/migrations/202612150028_feedback_guard.sql) khóa đường gửi cũ, cách 60 giây, 3 lần/giờ, 10 lần/ngày/tài khoản, tối đa 500/ngày toàn hệ thống theo giờ Việt Nam. Có công tắc dừng, tác vụ dọn sau 90 ngày nếu bật Cron và kiểm kê 26 nhóm dữ liệu.
- Build đạt, 280/280 kiểm thử Node đạt. PGlite chạy 001–028, thử quyền, giới hạn, gửi trùng, đóng nhận, dọn dữ liệu và phục hồi. Chrome cục bộ qua 24 lượt mở trang, kiểm tra gửi với xác minh mô phỏng. Chưa thử khóa thật, lịch Cron hay tải thực tế.
- Còn [cấu hình Turnstile, Vercel, Supabase Cron và SQL 028](docs/beta.md), triển khai và thử trên tên miền thật. Không ghi dữ liệu production.

## 15/12/2026 · Phase 9.9 · Đã triển khai code và thử cục bộ

- Thêm Beta ở sảnh, Hướng dẫn và cài đặt lái xe. Báo lỗi hoặc góp ý có xem trước thông tin kỹ thuật và tùy chọn loại bỏ. Khách sao chép, tài khoản đăng nhập gửi trực tiếp. Ghi nhận loại lỗi JS, Promise và React gần nhất trong bộ nhớ tab. Không tự gửi.
- Mã bản dựng và thông báo cập nhật tại sảnh, người chơi tự chọn tải lại. [Migration 027](supabase/migrations/202612150027_beta_feedback.sql) tạo bảng riêng có RLS, chỉ cho gửi qua RPC đăng nhập, chống trùng mã, giới hạn 5 lần mỗi giờ mỗi tài khoản.
- Build đạt, 278/278 kiểm thử Node đạt. PGlite chạy 001–027, thử quyền, gửi lại, giới hạn, phục hồi và đối chiếu 25 nhóm. Chrome cục bộ mở 24 lượt trang, thử giao diện khách 320 px, thông báo bản mới và gửi bỏ thông tin kỹ thuật với tài khoản mô phỏng.
- Còn chạy 027 trên Supabase thật, deploy Vercel, đối chiếu [hộp phản hồi](docs/sql/beta-inbox.sql), thử thiết bị thật và xử lý phản hồi trước 10.0. Xem [hướng dẫn mở Beta](docs/beta.md).

## 15/12/2026 · Phase 9.7 và 9.8 · Đã thử cục bộ

- **9.7** Cấu hình cache Vercel cho tệp tĩnh. Giảm số lần đọc bảng xếp hạng, danh sách phòng và bạn bè, tạm ngừng đọc nền khi ẩn trang hoặc mất mạng, giãn lần thử lại đến 120 giây. Giữ nhịp chat, vị trí xe và xác nhận hành trình. Ước tính Cộng đồng đăng nhập khi không chat giảm từ 570 còn 180 lượt đọc định kỳ mỗi giờ.
- Thêm [ước tính lưu lượng](tools/usage.mjs), [dự báo hạn mức và phí vượt mức](tools/budget.mjs) và [hướng dẫn vận hành](docs/van-hanh.md). Bản build thử có 44 tệp có mã phiên bản trong assets, tổng gzip 771.281 byte.
- **9.8** [Kiểm kê 026 chỉ đọc](docs/sql/restore-026.sql) đối chiếu 23 bảng game và tập ID Auth. PGlite chạy 001–026, phục hồi bản sao độc lập, kiểm tra quyền và sổ cái, phát hiện thay đổi 1 đồng dù số dòng không đổi, hoàn tác và đối chiếu lại thành công.
- Build đạt, 276/276 kiểm thử Node đạt, SQL đạt. Chrome cục bộ đạt 24 lượt mở trang và thử Đoàn xe hai phiên với máy chủ mô phỏng. Không thêm migration, không thay đổi production.
- Còn kiểm tra header sau deploy, nhập số liệu thật từng gói, xác nhận lịch sao lưu và diễn tập khôi phục Supabase tách biệt. Tiếp theo là 9.9 Beta công khai sau khi kiểm tra các điều kiện còn lại.

## 15/12/2026 · Phase 9.4–9.6 · Đã thử cục bộ

### 9.4 · Hiệu năng

- Thêm tùy chọn Tiết kiệm pin trong cài đặt lái xe, mặc định tắt. Mục tiêu 30 FPS, tỉ lệ điểm ảnh tối đa 1×, ngưỡng tự điều chỉnh độ phân giải riêng. Mô phỏng vật lý vẫn dùng bước 1/120 giây. Kiểm thử bộ hẹn khung hình ở 60, 90, 120 và 144 Hz.
- Chrome trên máy tính mô phỏng cảm ứng, đồ họa Thấp, cùng điểm giao trà sữa trên Vite dev. Khi tắt ghi nhận 60 FPS, bộ nhớ JavaScript 278–294 MiB và sự kiện tải trang sau 73 ms. Khi bật ghi nhận 34 FPS, 267–302 MiB và 74 ms. Game có thể vẽ thêm khung hình khi cảnh thay đổi. Đây là mẫu ngắn, chưa cho thấy giảm bộ nhớ. Thời gian tải trang chưa bao gồm thời gian mở cảnh 3D.
- Còn đo RAM toàn tiến trình, thời gian đến lúc điều khiển được xe, nhiệt và mức hao pin trên điện thoại thật trong phiên dài.

### 9.5 · Quyền truy cập và giao dịch

- Khóa thao tác điểm danh khi đang gửi, dùng lại mã yêu cầu khi thử lại cùng ngày và phiên bản hồ sơ. Nếu phản hồi bị mất, đọc lại hồ sơ online để xác nhận quà trước khi báo lỗi.
- [Truy vấn kiểm tra chỉ đọc](docs/sql/check-024.sql) kiểm tra thêm quyền cấp riêng từng cột. PGlite thử cấp nhầm quyền sửa số dư trong giao dịch kiểm thử rồi hoàn tác, xác minh hai tài khoản không đọc được ví hay sổ giao dịch của nhau, từ chối ghi trực tiếp và chỉ ghi một khoản khi gửi lại yêu cầu giao hàng.
- Không thêm migration. Chưa chạy truy vấn trên Supabase thật. Hồ sơ khách vẫn lưu trên máy và có thể chỉnh sửa, không dùng làm bằng chứng số dư online.

### 9.6 · Hướng dẫn và cảm ứng

- Hướng dẫn khởi hành trên màn hình hẹp có nhãn bàn phím và cảm ứng riêng. Thêm bốn bước giao tận tay, cách đỗ đúng chiều và phím Enter.
- Thanh thao tác đi bộ vuốt ngang, vùng chạm 44–46 px, thu gọn thông tin nhiệm vụ ở màn hình ngang thấp, tách bản đồ và bộ đếm FPS.
- [Kiểm tra giao hàng](tests/integration/beta-mobile.mjs) ở 360×800, 800×360, 320×640 và 640×320. Bảy nhóm hiển thị và điều khiển lúc đi bộ không giao nhau ở cả hai chế độ. Dùng Vite dev cổng 5197 và Playwright như 9.3, chạy `node tests/integration/beta-mobile.mjs` và chạy lại với `SAVER=0`.
- Build đạt, 273/273 kiểm thử Node đạt, SQL 009–026 đạt trên PGlite. Còn thử thao tác đa chạm trên iOS và Android. Tiếp theo là 9.7 theo dõi hạn mức và chi phí Vercel, Supabase.

## 15/12/2026 · Phase 9.0–9.3 · Đã thử cục bộ

Đã tách giai đoạn chuẩn bị Beta và phát hành thành [lộ trình đến 10.0](Vietnam-Driving-Online-Master-Plan.md). Beta công khai dự kiến ở 9.9.

| Phase | Đã làm và kiểm tra | Còn thử |
| --- | --- | --- |
| 9.0 | [Kiểm tra giao diện khách](tests/integration/beta-pages.mjs) trên Chrome ở 360 và 1366 px. Cả 24 lượt mở 12 màn hình đều có nội dung, không lỗi JavaScript hay tràn ngang toàn trang. | Kiểm tra chồng nút trong game và màn hình xoay trên máy thật. |
| 9.1 | Giữ lực bò của xe tự động khi mới nhấn nhẹ ga D/R trên đường tự do. Thử phanh sau đánh lái trên đường khô và mưa với xe khám phá và xe công việc. Chạy lại kiểm thử va chạm, giao thông AI và trường lái. | Thử cảm giác lái bằng cảm ứng và khi FPS thấp. |
| 9.2 | [Thử 21 loại việc](tests/beta-career.test.js) với từng xe đủ điều kiện theo hai bảng giá. Kiểm tra XP, tiền và từ chối trả lặp. Tăng chiều dài ô đỗ xe khách từ 7,2 lên 10,4 m tại hai nhà, đồng bộ vạch đỗ, điểm xuất phát và kiểm tra thân xe. Giữ giới hạn tọa độ trục xe của SQL. Chạy lại kiểm thử mua bán, gara, nhà và kinh doanh. | Lái xe khách vào sân từ ngoài đường trên cả hai lô, thử giao dịch tài khoản thật. |
| 9.3 | Trả điều khiển cho game sau khi vẫy tay hoặc đổi áo để Enter lên xe. Xi nhan xe khác tiếp tục nháy khi đỗ. Bỏ gói vị trí cũ khi luồng đang hoạt động và gửi lại tư thế sau kết nối. [Hai phiên Chrome](tests/integration/beta-convoy.mjs) cùng vào Ven biển, xuống xe, vẫy tay, lên xe, chọn GPS, chat, báo cáo và chặn. Kiểm tra kết bạn và tin nhắn bằng SQL cục bộ. | Thử phòng bốn tài khoản qua mạng thật, mất mạng và kết nối lại với Supabase Realtime. |

### Kiểm tra ngày 15/12/2026

- Build thành công. Bộ Node đạt 272/272, chạy lại riêng 4/4 kiểm thử Đoàn xe sau khi thêm tình huống gói tin đến trễ. Kiểm tra SQL với PGlite và migration 009–026 đạt. Không thêm migration hoặc biến môi trường triển khai.
- Chạy từ thư mục dự án sau khi nạp cấu hình shell bằng `source "$HOME/.bash_profile"`. Dùng `npm run build`, `node --test tests/*.test.js` và `node tests/integration/career-pg.mjs`.
- Kiểm thử tích hợp dùng Playwright, Chromium và @electric-sql/pglite trong môi trường thử riêng. Chạy `node tests/integration/beta-pages.mjs` với Vite preview cổng 4173. Chạy `node tests/integration/beta-convoy.mjs` với Vite dev cổng 5197. Có thể đặt VDO_URL trỏ tới localhost và CHROME_CHANNEL=chrome để dùng Chrome.
- Hai phiên dùng tài khoản mô phỏng, PGlite và BroadcastChannel trên cùng máy. Chưa triển khai Vercel hay kiểm tra Supabase thật. Tiếp theo là 9.4 đo hiệu năng.

## 15/12/2026 · Phase 8.8 và 8.9 · Đã thử cục bộ

- 8.8 · Enter thay E. Ô giao tận tay đặt sát lề bên phải, có vạch và hướng mũi tên, kiểm tra góc xe và khoảng cách. Ưu tiên cửa bên phải. Thêm khay trà sữa, sọt nông sản, kiện vật liệu và túi rác. Khách tiến lại nhận hàng, hành khách lên xuống xe mượt hơn.
- 8.9 · Thêm phí giao tận tay và cước ô tô vượt 500 m, điều chỉnh phí dịch vụ ô tô cho hồ sơ khởi đầu bằng xe đạp. Giữ nguyên giá mua, bán lại và cước xe hai bánh. SQL 026 kiểm tra hướng xe khách gửi lên cùng vị trí đỗ và tọa độ người nhận, tính tiền trong giao dịch hiện có.
- Build Vite đạt. 267/267 kiểm thử Node đạt, gồm xuống và lên lại VF 3, C1 tại tám điểm. Chrome cục bộ thử Enter, giao trà sữa trễ từ Showroom tới Trạm xăng nhận 145.000 ₫ trên hồ sơ cũ. Mô phỏng màn hình 360 px chặn đỗ ngược chiều. PGlite chạy 026 hai lần, từ chối sai hướng, sai làn, thiếu góc xe và sai vị trí khách. Đã kiểm tra cước, phí dịch vụ hai hệ và gửi lại giao dịch không cộng trùng.
- Còn chạy 026 sau 025 trên Supabase, triển khai Vercel và thử tài khoản online, thiết bị thật. Xem README để cập nhật đồng bộ.

## 15/12/2026 · Phase 8.6 và 8.7 · Đã thử cục bộ

- 8.6 · Tách mã Three.js để lưu đệm riêng, tải cảnh sảnh sau menu, gộp 47 chi tiết lặp thành hai lượt vẽ. Giới hạn hoạt cảnh nền sảnh cảm ứng khoảng 30 lần/giây, vẫn cập nhật khi kéo. Chỉ dựng cabin khi vào góc nhìn trong xe lần đầu. Giữ giới hạn khung hình khi lái như cũ.
- Build Vite đạt. Gói vehicle-model từ 1.223,62 xuống 345,48 kB, tách riêng three-core 375,41 và three-renderer 350,21 kB. Đây là kích thước từng gói trước nén. Chrome thử trì hoãn tải cảnh 1,8 giây vẫn hiện menu trước canvas.
- Thử chuyến hướng dẫn trên Chrome mô phỏng 780 × 360, DPR 2. Lần đầu mức thấp trước và sau đều 60 FPS. Sau năm lần thoát, không còn canvas, bộ nhớ JS sau thu gom 44 MB trước và 43 MB sau. Các mẫu ở mức khác chưa đủ thời gian đo FPS ổn định. Chưa kết luận hiệu năng trên máy thật.
- 8.7 · Tổng hợp âm động cơ Web Audio theo xe, vòng tua, tải ga và góc nhìn. Dùng chung trong trường lái, Khám phá và Nghề nghiệp. Giữ tùy chọn tiếng máy mặc định tắt. Xe điện im khi dừng, xe đạp thường không phát tiếng máy.
- 265/265 kiểm thử Node đạt. Chrome xác nhận có tín hiệu trên sân tập, Khám phá và bài kỹ năng, đổi góc nhìn được. Xe ben nhận cát trong Nghề nghiệp vẫn giữ một bộ phát động cơ sau giao dịch.
- Còn đo FPS phiên dài và nghe thử trên điện thoại thật. Không thay đổi SQL, chưa triển khai Vercel.

## 15/12/2026 · Phase 8.5.3 · Điểm đỗ, giao tận tay và số lùi

- Mũi tên và vòng 3 m tại tâm tính thưởng, đổi màu khi vào vòng. Xe vẫn có thể đỗ trong phạm vi 10 m. Báo phía người nhận khi còn 25 m, chuyển vòng, chỉ hướng và khoảng cách sang người nhận khi xuống xe. Bàn giao trong 3 m.
- Giữ ga ở R trên đường tự do tăng tốc tới khoảng 18 km/h trên đường bằng, giữ nguyên giới hạn sân tập. Không đổi SQL.
- Build và 262/262 bài kiểm thử đạt. Chrome cục bộ với hồ sơ khách giả lập đặt VF3 gần Trạm xăng, kiểm tra vòng từ xa và giao đơn trà sữa trễ từ Showroom, cộng 125.000 ₫. Chưa thử tài khoản Supabase thật hay điện thoại thật. Vòng vẫn theo tâm chấm điểm hiện có, có thể nằm giữa đường.

## 15/12/2026 · Phase 8.5.2 · Rà soát Nghề nghiệp và di động

- Lái tự do trực tiếp từ Gara khi không có đơn. Ẩn nút dịch vụ khi không cần, đưa người chơi về đúng Gara sau khi lưu xe. Xóa biên nhận cũ khi đỗ xe.
- Xe ben dùng hoạt cảnh thay đổi lượng vật liệu và góc nhìn thùng xe, bỏ cảnh chuyển bưu kiện. Dùng chung hàm tạo UUID v4 có dự phòng cho mạng nội bộ thiếu randomUUID.
- Build đạt và 260/260 kiểm thử Node đạt. Chrome mô phỏng cảm ứng với randomUUID bị tắt, kiểm tra các nút Gara ở 320, 360, 390, 768 px. Nhận cát, tải lại chuyến và quay về Gara khi cần nhiên liệu ở 360 px.
- Không thay đổi SQL. Còn đo thời gian tải gói vehicle-model (363 kB gzip) và FPS trên thiết bị thật, thử đồng bộ hai máy trên bản triển khai.

## 15/12/2026 · Phase 8.5.1 · Favicon vô lăng Mitsubishi

- Đã xóa favicon chữ V và bốn mẫu nháp A–D. Build lại thành công, kiểm tra đủ 7 tệp đang dùng trong dist và không còn vdo.svg.
- Chọn mẫu B, thay sao vàng bằng biểu tượng ba viên kim cương đỏ. Cập nhật HTML, SVG, ICO, PNG và manifest. Người dùng báo đã chạy SQL, chưa đối chiếu kết quả trên Supabase.
- Build Vite đạt, còn cảnh báo kích thước gói. Kiểm tra ICO 16/32/48 và PNG 96/180/192/512 trong dist đạt. Còn triển khai Vercel và kiểm tra URL thật bằng RealFaviconGenerator.

## 15/12/2026 · Phase 8.5 · Xe chuyên dụng và đề xuất favicon

- Thêm xe trung chuyển, xe ben, xe khách đường dài vào Gara và lái tự do trong Nghề nghiệp. Mỗi xe có hai việc riêng. Đồng bộ giá, điều kiện mua, cước và thưởng với SQL 025. Chi tiết ở README.
- Build Vite đạt, còn cảnh báo kích thước gói. 259/259 kiểm thử Node đạt. PGlite chạy 025 hai lần và thử sáu chuyến. Chrome cục bộ mua ba xe, kiểm tra số việc từng xe và vào chuyến xe khách có checkpoint.
- Bốn mẫu SVG trong docs/favicon, đã xem ở 16 và 32 px và kiểm tra ICO ba kích thước. Giữ favicon hiện tại chờ chọn mẫu.
- Còn xác nhận 024, chạy 025 trên Supabase, triển khai Vercel, thử thực tế và chạy RealFaviconGenerator trên URL sau khi đổi biểu tượng.

## 15/12/2026 · Phase 8.4 · Xe giao thông 3D · Đã thử cục bộ

- Xe buýt xanh có khe ngang 23,5 cm giữa hai khối. Dựng thân liền cho xe buýt giao thông và nhiệm vụ nghề nghiệp, thêm cửa, kính, bảng tuyến, cụm điều hòa, gương, đèn phanh và xi nhan. Bánh trước xe buýt người chơi xoay theo góc lái.
- Thêm ba mẫu xe lưu thông tự động gồm xe khách xanh dương, xe trung chuyển trắng sọc đỏ và xe ben cam thùng hở. Xe khách và xe trung chuyển dùng logic đón khách, xe ben không dừng ở trạm. Chia sẻ hình học tĩnh theo mẫu và tách bánh quay. Chưa đưa ba mẫu mới vào cửa hàng.
- Chrome đã dựng các góc trước, ngang và sau tại tests/integration/transit.html và mở chuyến Khám phá. Kiểm tra tia xuyên thân từ hai phía, trục bánh, bán kính lốp và phân loại trạm. Build Vite thành công, còn cảnh báo gói 3D lớn. 253/253 bài Node đạt, git diff --check sạch.
- Không cần migration mới. Chưa thử mật độ xe cao trên điện thoại thật hoặc chạy trọn nhiệm vụ xe buýt trên production.

## 15/12/2026 · Phase 8.3.1–8.3.7 và âm thanh điều khiển · Đã triển khai cục bộ

- [Phase 8.3](PHASE-8.3.md) và migration 024 bổ sung kiểm tra quyền, quản lý bảo dưỡng theo xe, đối chiếu hành trình, chống trả thưởng lặp, giới hạn quãng đường xếp hạng, cảnh báo và kiểm tra số dư. Tách thành tích tài khoản khỏi dữ liệu khách. Bổ sung docs/sql/check-024.sql.
- Còi ô tô K và tiếng xi nhan 1, 2, H bật riêng với động cơ trong Khám phá, sa hình và bài tập kỹ năng. Kiểm tra Chrome Web Audio có tín hiệu khi nhấn giữ và bấm nhanh, im sau khi thả, nhịp đèn khoảng 380 ms mỗi lần chuyển và dừng khi tắt.
- Build Vite đạt, còn cảnh báo gói 3D lớn. 248/248 kiểm thử Node đạt. PGlite chạy 009–024, thử lại 024, kiểm tra hai tài khoản và khách, hành trình, đồng bộ, thử bảy ngày đầu, bảng tháng, đối soát và khôi phục bản sao. Chrome với PostgreSQL cục bộ đã thử thay lốp và ghi điểm hành trình Lái tự do. git diff --check sạch.
- Chưa triển khai production. Cần xác nhận 023, sao lưu, chạy 024 và kiểm tra quyền trước khi triển khai Vercel. Chưa đo tải thật hoặc khôi phục bản sao Supabase. Dữ liệu chuyển động vẫn xuất phát từ máy khách nên chưa loại trừ được mọi hành vi gian lận.

## 15/12/2026 · Phase 8.1 và 8.2 · Đã triển khai và thử cục bộ

- 8.1 chọn mức Thấp trên màn hình cảm ứng khi chưa lưu cấu hình. Tự giảm tỉ lệ điểm ảnh nếu FPS thấp kéo dài và tăng dần khi ổn định. Có tùy chọn hiện FPS. Giảm kích thước và tần suất dựng gương ở mức Thấp, giảm tải sảnh trên di động, chỉ vẽ lại sảnh khi cần nếu đã tắt chuyển động nền. Tách dữ liệu áo khỏi mô phỏng xe để giảm tải ban đầu ở các trang không cần cảnh 3D.
- 8.2 thêm Hướng dẫn, chuyến tập Xforce 6 bước ban ngày, tách khỏi bản lưu Khám phá. Chỉnh lưới nút Nghề nghiệp, Gara, Đoàn xe và Khám phá. Tách hướng dẫn, bản đồ và trạng thái xe. Đưa đèn và gạt mưa tự động vào Cài đặt, ẩn còi khi tắt âm thanh. Trên giao diện lái cảm ứng, chọn góc nhìn và thu phóng trong Camera.
- Trường lái và Khám phá dùng chung cách tính phản hồi vô lăng theo tốc độ và xe, giữ bán kính quay khi đỗ. Hiện góc và số vòng từ hết trái đến hết phải trong Cài đặt. Giữ quy tắc chấm thi.
- Build Vite thành công, còn cảnh báo gói 3D lớn. 247/247 kiểm thử Node đạt, git diff --check sạch. Chrome hoàn thành chuyến đầu bằng phím và cảm ứng đa điểm mô phỏng, kiểm tra không ghi đè vị trí cũ. Đo các nhóm điều khiển trên 320, 375, 390, 844, 1120 và 1366 px, không phát hiện giao nhau ở các nhóm đã đo trong chuyến tập, Khám phá Xforce và sân tự do. Thử chọn 900° và đèn tự động.
- Chrome mô phỏng 780 × 360, 5 lượt vào ra với 4 mức đồ họa. Sau mỗi lần thoát còn 0 canvas trong DOM, bộ nhớ JS sau thu gom 41–44 MiB. Khi giới hạn nhịp khung hình còn 20 FPS, mức Trung bình giảm từ 1,5× xuống 0,75×. Chưa đo bộ nhớ GPU, nhiệt độ, pin, phiên dài hay thao tác trên điện thoại thật.
- Không thêm migration hay biến môi trường. Còn thử máy thật, kiểm tra online của 7.9–8.0 và Beta 9.0.

## 15/12/2026 · Phase 7.9 và 8.0 · Đã triển khai và thử cục bộ

- 7.9 thêm Tìm người chơi từ Khám phá, số người theo 7 vùng, ghép phòng tối đa 4 xe, vị trí đồng đội trên bản đồ, GPS, chào, báo cáo, chặn và bỏ chặn.
- 8.0 tách bản lưu theo tài khoản, đồng bộ ngoại hình, kỷ vật, dấu khám phá và bảo dưỡng từng xe. Tự gửi lại khi có mạng, hiển thị hai bản khi xung đột và cho nhập dữ liệu khách có chọn lọc. Migration 023 kiểm tra quyền, giới hạn quãng đường tính thưởng, chống nhận lặp và điều chỉnh tiền giao hàng theo số xe.
- Đã kiểm tra build Vite (còn cảnh báo gói lớn), 244/244 kiểm thử Node, chạy lại 3/3 bài đồng bộ sau khi thêm so sánh, PostgreSQL cục bộ qua PGlite theo thứ tự đến 023 và hai phiên Chrome với Realtime mô phỏng. Đã thử gặp nhau tại Ven biển, vẫy tay, GPS, chào, báo cáo và chặn. Mất mạng và xung đột hai máy được thử bằng mô phỏng.
- Còn xác nhận 022 trên Supabase, chạy 023, triển khai Vercel và thử Realtime, đồng bộ cùng tài khoản trên hai thiết bị thật. Chưa triển khai production.

## 15/12/2026 · Phase 7.6–7.8 · Đã triển khai và thử cục bộ

- 7.6 · Tủ đồ 3D, xoay, đi thử, màu da, tóc, áo, quần, mũ, kính, ba lô và vẫy tay. Trong đoàn đi bộ quanh xe tối đa 40 m, gửi ngoại hình và chuyển động qua Broadcast, tính quãng đường theo xe. Ngoại hình lưu trên trình duyệt.
- 7.7 · Xem nhà 3D theo 12 ô nội thất, bật đèn, ngủ và trưng bày kỷ vật. Cảnh cửa hàng dùng chung bố cục, có màu quầy theo địa điểm. Đi bộ hoặc dắt xe trong lái đơn để nhận 9 kỷ vật miễn phí, lưu trên máy.
- 7.8 · Tiệm hoa, nhà trà, 3 nhân viên tại chỗ, bảng nhân sự gồm cả 3 tài xế. Tính chuyên môn, lương và lãi theo ca, chặn thuê trùng và nhận lãi lặp. Dùng migration 022 cho hồ sơ online.
- Kiểm tra đạt 241/241 bài Node, SQL 009–022 trên PGlite, build Vite (cảnh báo gói lớn), git diff --check. Chrome kiểm tra hồ sơ khách ô tô và xe đạp ở màn hình máy tính và di động giả lập. Hai tab với Realtime mô phỏng kiểm tra vẫy tay, lên xe, đi chung và giao hàng nhóm.
- Chưa chạy 022 trên Supabase thật, chưa deploy Vercel. Còn thử kết nối thật và điện thoại thật. Kế tiếp 7.9.

## 15/12/2026 · Phase 7.3–7.5 · Đã triển khai và thử cục bộ

- 7.3 · Âm thanh tổng hợp theo nhóm xe, vòng tua, tải và góc nhìn. Bổ sung tiếng mưa trên nóc, còi theo loại xe, lớp âm va chạm và thanh âm lượng 0–100%. Chrome OfflineAudioContext cho tín hiệu khác 0 với động cơ thường, điện và xe tải dưới mưa, bằng 0 khi tắt âm lượng.
- 7.4 · Tính tầm vượt theo tốc độ tương đối, tăng khoảng trống dưới mưa, dự đoán đoạn người đi bộ băng qua và cho hàng xe khởi hành lần lượt. Kịch bản 5 xe chờ trong mưa qua nhiều pha đèn không chồng xe.
- 7.5 · Thêm ngoại thất 7 loại công trình, va chạm và nhóm GPS Điểm đến vùng miền. Kiểm tra GPS đến các vùng trên bản đồ thử village. Chrome chọn Cà phê phố cổ trong Nghề nghiệp, kiểm tra hiển thị GPS và công trình tại điểm đến.
- 238/238 kiểm thử Node đạt, build Vite đạt với cảnh báo gói lớn, git diff --check sạch. Không cần SQL mới. Còn thử âm thanh trên loa và điện thoại thật, theo dõi ùn tắc khi chơi lâu và hiệu năng khi tải vùng đông. Nội thất và tương tác cửa hàng dự kiến 7.7.

## 15/12/2026 · Phase 7.2 · Vật lý lái xe

- Đã triển khai cục bộ hộp số tự động mô phỏng D1–D6 cho xe động cơ đốt trong ở thế giới mở, đồng bộ âm thanh và đồng hồ, mở rộng dải tốc độ số sàn riêng cho lái tự do. Bù lực cản khi giữ ga sát ngưỡng tốc độ. Giữ giới hạn bài tập.
- Thêm điều tiết lực phanh ABS theo độ bám và đánh lái, ưu tiên phanh khi giữ hết lái, giảm độ nhạy lúc bắt đầu đánh lái bằng phím. Giảm xóc theo hai vệt bánh và độ trễ giữa hai trục.
- 233/233 kiểm thử Node đạt, build Vite đạt với cảnh báo gói lớn, git diff --check sạch. Chrome cục bộ hiện D4 và ABS khi phanh dưới mưa. Mô phỏng áp lực phanh tối đa từ 80 km/h trên đường phẳng cho quãng dừng khô 26,6 m, mưa 35,0 m, mưa giữ hết lái 38,4 m. Giữ ga 30 giây đạt và duy trì 120 km/h. Chạm lái 0,2 giây ở 110 km/h đổi hướng 0,21 độ.
- Chưa thử cảm ứng trên điện thoại thật. ABS là mô hình lực tổng hợp, chưa mô phỏng tốc độ quay độc lập của từng lốp. Không cần SQL mới.

## 15/12/2026 · Phase 7.1 · Đồ họa thế giới mở, đợt 1

- Đã ghi 13 phase 7.1–9.0 và tiêu chí kiểm tra vào kế hoạch tổng thể. Đang thực hiện 7.1.
- Chỉnh màu trời, mây và ánh sáng lúc chiều tà. Căn bóng theo ô bản đồ bóng để giảm nhảy khi di chuyển. Tạo tán cây đường phố bất đối xứng và chuyển sắc theo độ cao. Thêm màu mép nhựa và vệt lốp theo đường cong ở mức đồ họa thường trở lên.
- Build Vite đạt, còn cảnh báo gói lớn. 228/228 bài Node đạt. Chrome headless 1280×720 thử ban ngày, hoàng hôn, đêm và mưa. Qua biển 80 → 50 ban đêm, đo riêng 60 khoảng khung hình, trung vị/p95 trước và sau đều 33,3/33,4 ms khi khô, sau thay đổi 33,3/33,5 ms khi mưa. Lượt chạy đồng thời với kiểm thử chậm hơn, 50/66,6 ms.
- Còn kiểm tra nhiều vùng cây dày và thiết bị thật trước khi chốt 7.1. Không cần SQL mới.

## 15/12/2026 · Phase 7.0 · Đồ họa, giảm xóc và chăm sóc xe

- Đã thử cục bộ đổ bóng theo mảng và nét viền trong bộ lọc hình ảnh, vệt sáng mặt đường mưa và nước khô dần. Từng bánh bù độ nghiêng thân xe theo cao độ, lưu mẫu khi đứng yên và bỏ cập nhật bánh khuất ở góc lái. Đây là mô phỏng chuyển động hiển thị của giảm xóc.
- Ô tô cá nhân trong Nghề nghiệp tích bụi, mòn lốp và má phanh theo quãng đường, mặt đường và cách lái. Lốp mòn giảm bám, má phanh mòn giảm lực phanh. Gara có xem trước màu sơn, rửa xe và thay phụ tùng miễn phí. Trạng thái riêng theo tài khoản hoặc khách và mẫu xe trên trình duyệt, chưa đồng bộ đám mây.
- 228/228 kiểm thử Node đạt, build Vite đạt (cảnh báo gói lớn), git diff --check sạch. Chrome headless thử rửa xe rồi chạy kịch bản dịch chuyển qua biển 80 → 50 dưới mưa. 60 khoảng khung hình, trung vị và p95 lần lượt 33,3 và 50,1 ms ở 1280×720, 16,7 và 33,4 ms ở màn hình di động giả lập 844×390.
- Còn đo trên điện thoại thật và cân bằng hao mòn dài hạn. Người dùng đã xác nhận migration 021 bằng ảnh kết quả. Phase này không cần SQL mới.

## 15/12/2026 · Phase 6.9.1 · Đoàn xe trên Vercel và Supabase

- Đã triển khai cục bộ migration 021, phòng 4 người, khách và tài khoản, Broadcast 5 Hz, Presence, nội suy xe, giữ chỗ 35 giây, đồng bộ dự phòng qua RPC. Ẩn xe trùng vị trí sau khi xuống xe. Chuyển bảng tháng và kiểm tra chuyến nhóm sang PostgreSQL, cập nhật README và môi trường Vercel.
- Kiểm tra đạt 225/225 bài Node, build Vite (cảnh báo gói lớn), SQL 009–021 trên PGlite gồm quyền kênh, chia thưởng và giới hạn phòng. Thử hai cửa sổ Chrome với Realtime mô phỏng qua bước bắt đầu giao hàng. Kiểm tra mất mạng và nối lại bằng kiểm thử tự động với RPC giả lập.
- Còn chạy 021 trên dự án đã ở 020, triển khai lại Vercel và thử Realtime thật với hai tài khoản. Chưa đo tải thực, chưa chuyển lịch sử SQLite. Vị trí do trình duyệt cung cấp nên kiểm tra chống gian lận còn giới hạn.

## 15/12/2026 · Chuẩn bị Phase 6.9.1 · SQL nâng cấp đến 020

- Thêm `docs/sql/upgrade-to-020.sql` cho SQL Editor. Đối chiếu hàm và cột trước khi cập nhật, giữ thay đổi dữ liệu từ 010 (hủy chuyến cargo cũ). Không dùng file này làm migration 021.
- Đã thử PGlite từ từng mốc 009–020, kiểm tra số dư, XP và xe mẫu, thử chạy nguyên file hai lần từ 009. Chưa chạy trên Supabase thật. Phase 6.9.1 chưa triển khai.

## 15/12/2026 · VDO Phase 6.9 · Đã triển khai và thử cục bộ

- Cộng đồng có mã bạn bè, lời mời hai chiều, nhắn riêng, chia sẻ link phòng, cho phép và thu hồi quyền xem nội thất từng nhà. Chào bán xe dự phòng cho bạn với giá 75% giá mới. Kiểm tra XP, ví, quyền sở hữu, tình trạng ca và phiên bản hồ sơ trước khi chuyển xe, nâng cấp, sơn và tiền trong một giao dịch.
- Đoàn xe v3 có xin đi cùng và đồng ý chở, phượt 3 chặng, giao hàng nhóm. Máy chủ kiểm tra vị trí, quãng đường và các thành viên, giữ chỗ 20 giây. Phần thưởng 554.400 ₫ chia đều một lần cho các tài xế hợp lệ. Dùng bảng xếp hạng tháng hiện có, không cộng quãng đường cho khách ngồi cùng.
- Đạt 223/223 kiểm thử Node, build Vite (còn cảnh báo gói lớn), git diff --check, PGlite đến migration 020 với 3 tài khoản mô phỏng, thử trả thưởng lặp, quyền vào nhà và chuyển xe. Chrome hai giao diện 1240 và 390 px với tài khoản mô phỏng và PGlite. Colyseus localhost thử 12 người, đi cùng, nối lại giữa chuyến, phòng công khai và khởi động lại.
- Chưa phát hành, chưa thử Supabase thật hoặc thanh toán xuyên suốt qua WSS. Cần migration 020 sau 019, cập nhật đồng thời client và máy chủ v3. Cấu hình CONVOY_SERVICE_ROLE_KEY riêng trên máy chủ để bật thưởng. Phòng không phục hồi sau khi khởi động lại. Tiếp theo là 7.0 đồ họa, vật lý ô tô và tối ưu.

## 15/12/2026 · VDO Phase 6.8 · Đã triển khai và thử cục bộ

- Mở Kinh doanh từ Nghề nghiệp hoặc Gara. Có quán ăn, cửa hàng, gara sửa xe, công ty giao hàng và trạm xăng. Mỗi cơ sở có vốn, mốc XP và dự toán riêng. Thuê một trong ba tài xế theo ca, phân xe dự phòng, thưởng khi đúng sở trường.
- Ca 4 giờ thực, nhận lãi thủ công một lần. Khóa xe và tài xế cho tới khi đối soát. Hiển thị thu, chi, lương, chi phí xe, tổng lãi và kết quả sau vốn. Hồ sơ khách dùng giờ máy, tài khoản dùng giờ máy chủ.
- Đạt 219/219 kiểm thử Node, build Vite (còn cảnh báo gói lớn), git diff --check và PGlite tới migration 019. Chrome ở 1240 và 390 px thử mở công ty, thuê tài xế, phân tải C1, tải lại, giả lập hết hạn trên hồ sơ tạm, nhận 2.620.000 ₫ và xác nhận số dư khi tải lại.
- Kinh doanh qua bảng quản lý, chưa mô phỏng tài xế chạy ngoài bản đồ. Chưa thử Supabase và điện thoại thật, chưa phát hành. Cần áp dụng 202612150019_career_business.sql sau 018. Tiếp theo là 6.9 về tính năng cộng đồng.

## 15/12/2026 · VDO Phase 6.7 · Đã triển khai và thử cục bộ

- Khám phá và Nghề nghiệp chơi đơn có chợ sáng, tan học, lễ hội và phố đêm theo giờ. Sự cố gồm gia súc, xe hỏng, công trường, cây đổ và ngập theo vùng, giờ, thời tiết. Giới hạn một hoạt động và một sự cố, tránh sinh sát người chơi. Xe chịu lực cản trong nước và va chạm với vật cản.
- Bản đồ M thêm nhóm Đang diễn ra, cảnh báo khi đến gần, GPS tìm đường vòng và giữ tuyến kèm cảnh báo nếu không có lối khác. Không áp dụng cho Đoàn xe hoặc bài thi.
- Đạt 216/216 kiểm thử Node, build Vite (còn cảnh báo gói lớn), git diff --check. Kiểm tra hai chiều trên sáu đoạn vdo3, lực cản nước và mô phỏng va chạm bốn loại vật cản. Chrome thử bảy mốc giờ và chọn chợ sáng trên bản đồ.
- Chưa thử mọi mã bản đồ, thiết bị di động thật hoặc phát hành. Tiếp theo là 6.8 kinh doanh và thuê tài xế.

## 15/12/2026 · VDO Phase 6.6 · Đã triển khai và thử cục bộ

- Vào nhà từ bảng việc hoặc khi dừng trước nhà. Phòng dùng hình chiếu trục đo tương tác với 12 ô, giường và 5 món mua thêm. Ngủ đến 6, 12, 18 hoặc 22 giờ đổi điểm xuất phát và giờ game. Lưu độ lệch giờ và tình trạng xe khi vào nhà từ đường.
- Mỗi sân quản lý 3 ô qua giao diện, xe đã chọn ra đường tại ô xuất phát chung. Lưu vị trí từng xe, dọn ô khi bán. Cho thuê nhà phụ có sân trống trong 24 giờ thực, nhận 5% giá nhà một lần sau khi hết hạn.
- Đạt 212/212 kiểm thử Node, build Vite (còn cảnh báo gói lớn), git diff --check và kiểm thử PGlite tới migration 018. Chrome thử mua đồ, nghỉ, tải lại, sân xe, lái ra, vào phòng từ đường, ký hợp đồng và kiểm tra ở chiều rộng 390 px.
- Chưa thử trên điện thoại thật hoặc Supabase thật, chưa phát hành. Áp dụng 202612150018_career_estate.sql sau 017 trước khi mở online. Tiếp theo là 6.7 sinh hoạt theo giờ và sự kiện theo vùng.

## 15/12/2026 · VDO Phase 6.5 · Đã triển khai và thử cục bộ

- Thêm trà sữa, học sinh, du lịch, nông sản, vật liệu, thu gom rác và xe buýt. Tải C1 mở tuyến mượn xe buýt, dùng thân xe buýt với buồng lái và điều khiển C1.
- Bảng việc và điện thoại có bốn cặp đơn theo xe. Chọn hai trạm gần nhất theo bảng khoảng cách GPS, giao gần trước. Mỗi đơn có mã, thưởng và tiến độ riêng. Bốn nghề giao tận tay dùng giới hạn 10 m cho xe và 3 m cho người đi bộ.
- Đạt 208/208 kiểm thử Node, build Vite (còn cảnh báo gói lớn), git diff --check và PGlite qua migration 017. Chrome thử nhận hai đơn xe đạp, mở lại tuyến buýt và xuống xe khi chở vật liệu.
- Chưa lái hết từng tuyến trên thiết bị thật hoặc phát hành. Áp dụng 202612150017_career_routes.sql sau 016 cho Supabase trước khi mở online. Tiếp theo là 6.6 về nhà ở và nội thất.

## 15/12/2026 · VDO Phase 6.4.5 · Đã triển khai và thử cục bộ

- Khám phá và Nghề nghiệp có 4 mức đồ họa, HDR và bloom khi hỗ trợ, chỉnh màu, mây và hoàng hôn, phản sáng mô phỏng trên đường ướt, gợn mưa, nước bắn, kính, sơn xe và camera động góc sau. Giữ góc sát hạch. Mức Thấp bỏ hậu kỳ. Phản sáng dùng xấp xỉ theo vị trí đèn, mặt tiền và xe.
- Giảm tốc độ đánh lái và độ nhạy theo vận tốc, độ bám và loại đầu vào. Thử nhấn lái 0,2 giây ở 80 km/h, đo sau 1 giây trên đường phẳng cho kết quả từ 1,91° còn 0,36°. Giữ góc tối đa khi đỗ xe. Giảm độ gắt của tay lái xe hai bánh khi chạy nhanh.
- Lái tự do không ép xe tụt theo biển 80/50. Có cảnh báo vượt tốc độ và ngưỡng sức kéo theo xe. Giữ giới hạn bài DAT. Biển R.420/R.421 trên trục chính theo hai chiều, đổi giới hạn tại biển khi phải dời khỏi nút giao. Tham khảo QCVN 41:2024/BGTVT phụ lục M.
- Đạt 206/206 kiểm thử Node, build Vite (còn cảnh báo gói lớn), git diff --check. Chrome cục bộ tuyến street, Đô thị, bốn mức đồ họa, ba thời điểm, kính lái và gương khi mưa, hai hướng biển, giữ W. Kiểm thử riêng giữ ga từ 78 km/h qua ranh giới 80 sang 50 và đổi hướng lái. Chưa tái hiện lỗi mất phím độc lập.
- Chưa đo FPS trên GPU và điện thoại thật, chưa thử hết các mã vùng hoặc phát hành. Tiếp theo là 6.5 mở rộng nghề nghiệp.

## 15/12/2026 · VDO Phase 6.4 · Đã triển khai và thử cục bộ

- Điện thoại trong Nghề nghiệp mở bằng T hoặc nút trên thanh lái, giữ nguyên phím P. Có GPS, việc làm, đặt xe, ngân hàng, nhà đất, chợ xe, tin nhắn, máy ảnh và hồ sơ. Bảng việc khi lái tự do mở thẳng danh sách việc.
- Đặt xe di chuyển nhanh cả người và phương tiện tới 8 trạm, phí 10.000 ₫. Chợ xe giao về gara, bán xe dự phòng. Ngân hàng đọc 20 giao dịch gần đây. Tin nhắn dùng mẫu với khách trong game. Nhà đất dẫn đến địa chỉ để mua tại chỗ. Ảnh JPG chụp trực tiếp sau khi vẽ cảnh 3D.
- Đã chạy 201/201 kiểm thử Node, SQL PGlite qua migration 016, git diff --check và build Vite đạt, còn cảnh báo kích thước gói. Chrome hồ sơ khách tạm ở 1240×800 và 390×844 giả lập đã thử mở app, đặt xe, nhận đơn, GPS, trả lời khách, mua bán, sao kê và tải JPG 1150×580.
- Chưa thử điện thoại thật hoặc Supabase thật, chưa phát hành. Áp dụng 202612150016_career_phone.sql sau 015 trước khi phát hành. Tiếp theo là 6.5 mở rộng nghề và ghép đơn.

## 15/12/2026 · VDO Phase 6.3 · Đã triển khai và thử cục bộ

- Khám phá và Gara có xe đạp điện cấp 3 giá 1 triệu, xe số cấp 5 giá 3 triệu và tay ga cấp 8 giá 6 triệu. Hỗ trợ hồ sơ mới và cũ. Có đèn, xi nhan, chống chân, nghiêng xe, dắt xe, sang số, sạc và đổ xăng. Giữ cơ chế cứu hộ khi hết năng lượng.
- Giao đồ ăn, bưu kiện và chở khách trên xe xăng. Cước theo tuyến. Với tay ga ở 36 km/h trong mô phỏng, phanh cả hai bánh mất 8,17 m khi không tải, 8,95 m với hàng 18 kg, 11 m với khách 65 kg.
- Kiểm tra 198/198 bài Node đạt, PGlite qua migration 015 đạt, build Vite đạt với cảnh báo gói lớn, git diff --check sạch. Chrome thử Khám phá với xe đạp điện và tay ga, sạc và đổ xăng. Thử đón khách, lên số, bật đèn, xi nhan, về gara đổ xăng trên hồ sơ khách tạm. Xem cả màn hình 390×844 giả lập.
- Chưa thử điện thoại thật hoặc Supabase thật, chưa phát hành. Áp dụng migration 202612150015_powered_bikes.sql sau 014 khi triển khai. Xe hai bánh còn giới hạn vùng tải, chưa có trong Đoàn xe. Tiếp theo là 6.4 điện thoại.

## 15/12/2026 · VDO Phase 6.2 · Đã triển khai và thử cục bộ

- Hồ sơ mới nhận xe đạp cũ, 20.000 ₫ và phòng trọ miễn phí dùng chung vị trí nhà mái ngói. Đơn báo, bánh mì, giao theo lô bằng xe thể thao. Gara có cấp, giá, dự tính số chuyến và sedan cũ. Sảnh hiển thị xe đạp. Hồ sơ cũ giữ nguyên tài sản, bảng giá, XP và chuyến đang làm.
- Điểm danh theo tháng có hình xu và rương, quà theo ngày Việt Nam và tổng 100.000 ₫ cộng thêm cho 7 lần nhận đầu, giữ tiến độ qua tháng. Lưu cùng ví, có chặn nhận trùng và sổ giao dịch online. Migration 202612150014_career_start.sql.
- Cân bằng thử với giao báo dừng chính xác, đúng giờ, tính thưởng cấp và mốc, không điểm danh hay mua thêm. Sau 4 chuyến mua xe thể thao 300.000 ₫, sau tổng 43 chuyến mua sedan 20 triệu. Nhà giá 5 và 45 triệu.
- Đã chạy 194/194 kiểm thử Node, kiểm thử SQL PGlite qua migration 009–014, build Vite (còn cảnh báo kích thước gói), git diff --check. Mô phỏng đạp và phanh trên tuyến 243 m không có xe chạy. Chrome 1240×800 và 390×844 giả lập đã thử nhận hàng, đạp, mở gara và nhận quà. Đã chỉnh bảng nhiệm vụ để tránh che nút đạp xe.
- Chưa triển khai Supabase thật hay phát hành. Cần thử thêm điện thoại thật, tuyến xa có giao thông, thời gian tích tiền thực tế. Xe đạp vẫn giới hạn trong vùng tải. Tiếp theo là 6.3.

## 15/12/2026 · VDO Phase 6.1 · Đã triển khai và thử cục bộ

- Xe đạp cũ và thể thao có khối lượng, công suất, lực cản và tỉ số truyền khác nhau. Tính dốc theo độ cao hai bánh, hao sức và hồi sức, nghiêng thân, quay bánh và đạp chân độc lập khi thả trôi. Có phanh trước, sau, cả hai, giảm độ bám khi ướt, kiểm tra vật cản và dắt tiến lùi khi dừng. Giữ xe ô tô và tài sản hiện có.
- Chọn xe đạp trong Khám phá hoặc mượn khi đi bộ trong Khám phá và Nghề nghiệp tự do. Lưu vị trí xe đạp, quãng đường, sức bền và chế độ dắt cho Khám phá. Có điều khiển bàn phím và cảm ứng. Không bật xe đạp khi làm nhiệm vụ hoặc trong Đoàn xe.
- Thu gọn màn hình Khám phá và Đoàn xe trên máy tính, xếp dọc trên điện thoại. Đưa Xem xe 3D cạnh mẫu ô tô, thu mã đã lưu, nhóm biển số với tài xế, tách phần xếp hạng và vào phòng. Chỉnh thanh điều khiển, hướng dẫn và bảng thành viên trong chuyến.
- Kiểm tra node --test tests/*.test.js đạt 189/189, trong đó 5 kiểm thử mới về xe đạp. npm run build thành công, còn cảnh báo kích thước gói. git diff --check sạch. Chrome cục bộ 1240 × 800 và 390 × 844 mô phỏng, thử đạp, phanh, dắt, thoát và tải lại, trả xe, mượn xe thể thao. Đã tạo phòng riêng localhost, mở bảng thành viên, sẵn sàng và rời phòng.
- Giới hạn hiện tại là vùng bản đồ đang tải quanh ô tô. Chưa thử điện thoại thật, xếp hạng tài khoản online hoặc phòng đông. Chưa deploy. Tiếp theo là 6.2 khởi nghiệp cho hồ sơ mới.

## 15/12/2026 · VDO Phase 6.0.1–6.0.4 · Đã triển khai và thử cục bộ

- **6.0.1** Đổi thương hiệu, gom điều hướng thành sáu mục. Giữ liên kết cũ. Thêm màn hình Gara dùng hồ sơ Nghề nghiệp, chọn mẫu xe từ Khám phá, xoay và thử màu trong Showroom, mô phỏng cửa bên xe con, xem thông số và lái thử xe phù hợp trên sân. Dừng ở Showroom trong thế giới để tham quan rồi quay lại. Phân biệt các điểm dịch vụ có cùng mã nhánh trên roads512.
- **6.0.2** Sảnh 3D dùng xe, màu sơn, biển số, ngoại hình, hoạt cảnh phố và ánh sáng theo thời gian. Kéo camera, tùy chọn chuyển động và âm thanh. Có nền dự phòng khi WebGL gặp lỗi.
- **6.0.3** Hồ sơ hiển thị tiền, cấp và XP. Tiếp tục nhiệm vụ, Khám phá hoặc mở thế giới theo dữ liệu có sẵn. Xe hết năng lượng hoặc hỏng được dẫn về Gara. Nghề nghiệp tiếp tục từ trạm đã lưu.
- **6.0.4** Điểm danh theo giờ Việt Nam, huy hiệu chuỗi 3 ngày, năm thành tựu, tin tức và thông báo trong sảnh. Điểm danh lưu theo tài khoản hoặc khách trên máy, không cộng tiền hay XP.
- **Kiểm tra** Chạy node --test tests/*.test.js đạt 184/184. npm run build thành công với cảnh báo gói lớn. git diff --check sạch. Chrome cục bộ 1280 × 800, 390 × 844 và 844 × 390. Đã thử điểm danh qua tải lại, hồ sơ, cài đặt, mở hộp thoại tài khoản, Trường lái, Gara, Showroom, sân VF 3, bài tập kỹ năng, khôi phục Khám phá và nhiệm vụ khách. Đã thử quay lại xe từ Showroom bằng bản lưu thử tại cửa hàng.
- **Còn lại** Chưa thử tài khoản online thật, điện thoại thật hoặc đồng bộ điểm danh giữa thiết bị. Chưa triển khai lên máy chủ. Tiếp theo là Phase 6.1 xe đạp.

## 15/12/2026 · VDO Phase 6.0 · Đã triển khai và thử cục bộ

- Khám phá và Nghề nghiệp chơi đơn cho xuống và lên xe bằng E hoặc nút trên màn hình. Xe dừng, tự kéo phanh tay, ưu tiên bên lái và thử bên còn lại nếu có chướng ngại. Phải về gần cửa để lên lại. Xe, nhiên liệu, độ bền và điểm nhận trả hàng được giữ trong chuyến.
- WASD hoặc phím mũi tên để đi, Shift để chạy, Q/R hoặc kéo để xoay camera thứ ba. Bốn ngoại hình lưu theo trình duyệt. Có nút cảm ứng, chỉ báo hướng và khoảng cách về xe, điểm đỗ trên bản đồ. Giao thông vẫn chạy và kiểm tra vị trí nhân vật.
- 182/182 kiểm thử đạt, gồm bốn kiểm thử mới cho chuyển trạng thái, vật cản, camera, chuyển động, bốn xe Nghề nghiệp và chuyến giao hàng đang chạy. Build thành công với cảnh báo gói lớn. git diff --check sạch. Thử Chrome máy tính và mô phỏng cảm ứng 390 × 844 trên roads512, chọn áo, mở bản đồ, chạy ra xa 7 m trên máy tính, thử lên từ xa rồi về xe.
- Chưa thử điện thoại thật hoặc đi bộ đường dài qua ranh giới tải bản đồ. Khi tải lại Khám phá, tiếp tục từ xe. Chưa áp dụng cho đoàn xe trực tuyến và sân sa hình. Mốc tiếp theo là 6.1 xe đạp.

## 15/12/2026 · VDO Phase 5.13 · Đã thử va chạm với người đi bộ cục bộ

- Xe giảm tốc theo hướng tiếp xúc, tự phanh 0,7 giây nếu giữ nguyên số. Người đi bộ trượt có ma sát, khuỵu chân, dang tay, đứng dậy rồi đi tiếp. Kiểm tra vật cản và đường vòng khi xe dừng chắn lối.
- Kiểm tra tiến chậm, tiến nhanh, lùi, tường chắn, đổi hướng lực và hồi phục. Đã xem hoạt ảnh trong Chrome ở ba thời điểm. Còn thử nhóm đông và ngõ bị chặn. Không áp dụng cho nhân vật trang trí hay đoàn xe trực tuyến.

## 15/12/2026 · VDO Phase 5.12 · Đã triển khai bước đầu

- Kiểm tra vị trí biển tên đường, địa danh, biển tốc độ và đèn giao thông. Giảm biển W.209, đồng bộ số trên biển với giới hạn tuyến. Chỉnh cạnh bó vỉa, lát gạch theo khu vực và hạ vỉa tại lối qua đường, nhà, gara, bãi đỗ. Bánh xe không bị xóc tại đoạn hạ vỉa.
- Trên roads512, số chân đèn trên mặt đường giảm từ 6 xuống 0. Kiểm tra thêm roads513 và roads514. Chụp trước/sau tại 5 nút giao, góc cao và vị trí lái. Cảnh tĩnh khoảng 16,7 ms/khung hình ở cả hai bản trên Chrome. Còn kiểm tra bo góc tại các nhánh xiên, lái rẽ vào nhà và gara, đo khi chạy qua ranh giới ô. Chưa nghiệm thu toàn bộ quy chuẩn.
- Kiểm tra chung hai phase ngày 15/12/2026 đạt 178/178 bằng node --test tests/*.test.js, npm run build thành công với cảnh báo gói lớn, git diff --check sạch.

## 15/12/2026 · VDO Phase 5.12 · Kế hoạch ban đầu

- Bổ sung [đường sá, biển báo Việt Nam và bó vỉa](Vietnam-Driving-Online-Master-Plan.md#vdo-roads) cho Khám phá và Nghề nghiệp. Giữ nguyên số các phase 6.0–7.0.
- Tiếp theo rà biển sai mẫu, cột giữa giao lộ, mép vỉa và lối đi. Chưa sửa game. Đã kiểm tra thứ tự 12 mốc, liên kết và khoảng trắng. Chỉ cập nhật tài liệu nên không chạy build.

## 15/12/2026 · VDO Phase 6.0–7.0 · Đã duyệt lộ trình

- Ghi [11 mốc phát triển và tiêu chí kiểm tra](Vietnam-Driving-Online-Master-Plan.md#vdo-life) cho thế giới mở sau 5.11. Chưa thay đổi gameplay, tài khoản hoặc cơ sở dữ liệu.
- Sau khi hoàn thành 5.12 và 5.13, triển khai 6.0 đi bộ và lên xuống xe, 6.1 xe đạp, 6.2 khởi nghiệp cho hồ sơ mới. Giữ tài sản và tiến độ cũ. Giá và cấp là thông số thử.
- Đã kiểm tra đủ mốc, liên kết nội bộ và khoảng trắng. Không chạy build vì chỉ sửa tài liệu.

## 15/12/2026 · Phase 5.11 · Tìm nhà và dẫn đường

- Thêm mục Nhà ở ngay dưới nút vào thế giới, giá và trạng thái từng căn, mở lái tự do kèm GPS. Đưa nhà lên đầu danh sách bản đồ M, hiện tên trên bản đồ.
- Build Vite đạt với cảnh báo chunk lớn, git diff --check sạch. Chrome khách hiện cả hai căn, chọn Nhà mái ngói cho tuyến 456 m từ điểm đầu. Chưa kiểm tra trên tài khoản online. Không thêm migration.

## 15/12/2026 · Phase 5.11 · Lái tự do trong Nghề nghiệp, nhà ở và đường nhánh · Đã thử cục bộ

- Vào thế giới bằng xe đang chọn khi chưa nhận việc, mở bảng việc trong xe và lái tiếp sau bàn giao. Tách nhóm điều khiển, thu gọn chọn góc nhìn theo chiều rộng.
- Mở rộng 4 lên 8 trạm, đo 56 cặp tuyến GPS. Bổ sung gara, chợ, bãi đỗ, cửa hàng và điểm tham quan ở nhánh phụ. Sửa xe tại chỗ bằng tiền trong Nghề nghiệp, miễn phí ở Khám phá.
- Hai nhà trên bản đồ nghề nghiệp, giá thử 85.000 và 240.000 ₫. Mua khi dừng gần nhà. Đỗ trọn xe trong ô và lưu để lần sau lái tự do từ nhà.
- 175/175 kiểm thử đạt, build Vite đạt với cảnh báo chunk lớn, git diff --check sạch. Chrome khách xác nhận sửa 20% mất 10.000 ₫ không mất chuyến, xuất phát tại nhà đã sở hữu, nhận việc khi lái tự do.
- Cần triển khai supabase/migrations/202612150013_career_branches.sql sau 012 để đồng bộ tài khoản. Chưa thử SQL trên Supabase hoặc lái thực địa đủ mọi tuyến. Nhận việc trong xe giới hạn ở vùng trung tâm đầu tiên.

## 15/12/2026 · Phase 5.10 · Giảm đứng hình khi dịch vùng hiển thị

- Tách vạch đường chính và từng nhánh, giữ lại hình học đang dùng, đưa lan can vào từng ô cảnh. Cập nhật riêng đường nhánh, thêm dần một nhánh mỗi khung khi còn vùng chung.
- Chrome headless, Khám phá đô thị mã `street`, dịch xe thử từ x ≈ 35 đến 470 m theo bước 8 m mỗi khung. Khoảng cách khung dài nhất trước sửa 1.116 ms, sau sửa 105 ms. Vẫn có nhịp khựng, chưa đo chuyến dài qua nhiều vùng địa lý hay trên điện thoại.
- Gỡ mã đo tạm. 171/171 kiểm thử đạt, gồm đối chiếu vạch và mũi tên tách riêng với toàn tuyến. Build Vite đạt với cảnh báo chunk lớn. git diff --check sạch.

## 15/12/2026 · Phase 5.10 · Giảm giật khi tải bản đồ · Đã thử cục bộ

- Chia nhỏ bước nối tuyến, đo độ cao, tạo vỉa hè và lan can khi trình duyệt rảnh. Dùng chỉ mục không gian để kiểm tra đất đặt nhà. Giữ lại mặt đường và cảnh vật còn trong tầm nhìn. Địa hình chia thành ô 120 m, khi lái bình thường chỉ thêm một ô mới mỗi khung hình.
- Đo Node với seed `street`, xe cách cuối vùng 500 m. Trước sửa, bước nối đô thị mất 1.276–1.333 ms một lượt. Sau sửa, lượt chuẩn bị dài nhất trong lần đo cuối là 32 ms ở đô thị, 22 ms ở đồng bằng và 6 ms ở vùng cao. Đây là thời gian xử lý từng lượt, không phải FPS hay tổng thời gian sinh bản đồ.
- 171/171 kiểm thử đạt, gồm so sánh tải dần với dựng trực tiếp. Build Vite đạt, còn cảnh báo chunk lớn. Chrome kiểm tra cảnh phố ở vị trí lưu. Chưa đo FPS khi lái qua ranh giới trên máy thật. Khi dịch chuyển quá xa, game vẫn có thể phải dựng gấp phần còn thiếu.

## 15/12/2026 · Phase 5.10 · Ánh sáng và cảnh quan · Đã thử cục bộ

- Khám phá và Nghề nghiệp dùng chung cảnh trời theo giờ, mây, trăng sao, bóng nắng quanh xe, đèn đường và cửa sổ sáng ban đêm. Thêm mái ngói, cửa chớp, mặt tiền cửa hàng, nhà và cây ở khoảng trống ven phố. Không cần migration.
- 170/170 kiểm thử Node đạt, gồm kiểm tra vị trí nhà và cây mới. Build Vite đạt với cảnh báo chunk lớn. Chrome ở chế độ Khám phá dùng vị trí đặt sẵn để so sánh phố lúc 8h, 18h, 21h và nhà làng lúc 8h, 20h.
- Chưa đo FPS trên điện thoại hoặc kiểm tra riêng chế độ Nghề nghiệp trong trình duyệt.

## 15/12/2026 · Phase 5.9 · Sinh hoạt ven đường · Đã thử cục bộ

- Thêm chợ làng, cửa hàng tiện lợi và bãi đỗ công cộng theo vùng sau khi đặt các trạm cũ. Tích hợp bản đồ M, GPS, giờ mở cửa và va chạm. Bãi có hai xe đỗ, lối vào và kiểm tra toàn thân xe trong ô giữa.
- Người bán, khách đi bộ theo giờ, nhân viên trạm vẫy chào, khách xuống trước khi khách mới lên xe buýt hoặc taxi. Điều chỉnh mật độ xe theo vùng và giờ. Không cần migration.
- 169/169 kiểm thử Node đạt. Build Vite đạt, còn cảnh báo chunk lớn. git diff --check sạch. Chrome hồ sơ thử xác nhận chợ mở lúc 8h và đóng buổi trưa, cửa hàng đô thị và thông báo đỗ xe bằng vị trí lưu đặt sẵn.
- Chợ và tiệm chưa có giao dịch. Chưa thử lái vào từng bãi, quan sát đủ chu kỳ đón trả khách trong Chrome hoặc đo hiệu năng trên điện thoại.

## 15/12/2026 · Phase 5.8 · AI giao thông · Đã thử cục bộ

- Xe tính khoảng cách bám theo tốc độ xe trước và tầm nhìn, kiểm tra xe nhanh phía sau khi chuyển làn, bật xi nhan theo hướng dịch chuyển và trở lại làn ngoài khi đủ chỗ. Bổ sung vượt ô tô chậm trên đoạn hai chiều thoáng và xe máy vượt xe đạp trong cùng nửa đường.
- Chờ khi lối ra ngã tư bị chặn. Người đang sang đường đi tiếp khi đèn đổi nếu lối đi trống. Xe đường nhánh giảm tốc và kiểm tra va chạm với xe khác và người đi bộ. Không cần migration.
- 165/165 kiểm thử Node đạt, gồm 6 tình huống mới. Build Vite đạt, còn cảnh báo chunk lớn. git diff --check sạch. Chrome thử chuyến giao bưu kiện, giữ ga không đánh lái nên xe chạm biển báo ở 75 m. Các tình huống vượt và nhường đường đã thử bằng mô phỏng tự động, chưa xác nhận trực quan trong lượt lái này.
- Còn đo FPS trên điện thoại và kiểm tra ùn tắc kéo dài với nhiều xe ở các nút giao phức tạp.

## 15/12/2026 · Phase 5.7 · Vật lý và âm thanh lái xe · Đã thử cục bộ

- Thêm quán tính đổi hướng theo vận tốc, độ bám và loại xe, lực cản mặt đường và không khí, chuyển độ bám dần khi đổi thời tiết. Giữ độ nhạy trực tiếp khi đỗ xe. Tính lực va vật cản theo hướng tiếp xúc, cho trượt dọc nếu còn khoảng trống và tạo phản ứng hệ thống treo.
- Âm thanh theo tải, tốc độ, loại động cơ và mặt đường. Nước và tuyết bắn sau bánh, ẩn khi bật giảm chuyển động. Giữ bố cục sa hình. Không cần migration mới. Người dùng xác nhận đã chạy 009–012 trên Supabase, chưa kiểm chứng đồng bộ tài khoản thật.
- 159/159 kiểm thử Node đạt. Chrome hồ sơ khách thử nhận việc, giữ phanh khởi động và vào D, chạy mưa khoảng 46–47 km/h, chuyển tuyết. Đã chỉnh độ tỏa nước sau lần thử đầu. Build Vite đạt với cảnh báo chunk lớn. git diff --check sạch.
- Còn nghe thử trên loa thật, đo FPS điện thoại và thử đoàn xe nhiều người. Vòng tua tự động là giá trị mô phỏng cho âm thanh.

## 15/12/2026 · Phase 5.6 · Nghề nghiệp nâng cao · Thử cục bộ

- Thêm giao đồ ăn, giao nhanh, cứu hộ kích bình và khách VIP trên 4 điểm dừng hiện có. Có xe mở nắp ca-pô ở điểm cứu hộ, đạo cụ theo nghề, đồng hồ, đánh giá sao taxi và VIP, thưởng giao nhanh và chi tiết tiền thưởng.
- Khách lưu trên máy. Tài khoản dùng RPC với migration 202612150012_career_jobs.sql sau 011. Thưởng 60.000 đồng cho 3 chuyến/ngày và 250.000 đồng cho 12 chuyến/tuần theo giờ Việt Nam. Đã cập nhật README.
- Node đạt 153/153, chạy lại nhóm career đạt 7/7. PGlite thử 009–012, 13 chuyến, thưởng, phân quyền và chống nhận trùng. Chrome thử bảng việc và nhận chuyến cứu hộ. Build Vite đạt, còn cảnh báo chunk lớn. git diff --check sạch.
- Chưa áp dụng migration lên Supabase thật. Cần lái thử trọn chuyến từng nghề và kiểm tra vị trí xe cứu hộ ở cả bốn điểm. Cứu hộ mô phỏng bàn giao bộ kích bình, chưa mô phỏng thao tác đấu dây.

## 15/12/2026 · Phase 5.5 · Gara cá nhân và kinh tế · Thử cục bộ

- Nghề nghiệp có gara 3D ba góc nhìn, số dư, bộ sưu tập, sơn, mâm, tem và biển số. Giữ giá cũ và mức thu lại 60%. VF 3 mở ở 50 XP, C1 ở cấp 3, BMW ở cấp 5. Xe đã có vẫn chọn được. Bán xe đang lái chuyển về Xforce, xóa nâng cấp và ngoại hình trong hồ sơ của xe đã bán.
- Động cơ, lốp, phanh và giảm xóc có 3 bậc mở ở cấp 1, 3, 5. Chỉ áp dụng hiệu suất trong Nghề nghiệp. Lưu hao mòn theo xe lúc nhận, trả và chủ động về bảng việc. Tính phí sửa, đổ xăng và sạc trong gara. Cứu hộ miễn phí khôi phục tối thiểu khi hết năng lượng hoặc hỏng hoàn toàn.
- Thêm 202612150011_career_garage.sql sau 009 và 010, kiểm soát giao dịch qua RPC và cập nhật README. Hồ sơ khách dùng khóa lưu cũ.
- 150/150 kiểm thử Node đạt, chạy lại 6/6 cho nghề và gara. PGlite thử ba migration, kiểm tra quyền, cấp độ, thanh toán và bảo dưỡng. Chrome hồ sơ riêng thử nâng cấp, sơn, mâm, tem, tải lại rồi nhận việc, mua ba xe và bán xe đang dùng. Kiểm tra khung 390 px và căn lại camera C1. Build Vite đạt, còn cảnh báo chunk lớn. git diff --check sạch.
- Chưa áp dụng migration trên Supabase thật. Chưa kiểm tra trực tiếp điện thoại. Tải lại đột ngột giữa chuyến chỉ khôi phục hao mòn đến mốc ghi gần nhất.

## 15/12/2026 · Phase 5.4 · Đời sống đường phố · Thử cục bộ

- Thêm nhà chờ, khách đợi và bước ra đón xe. Xe buýt dừng 5 giây tại bến, taxi dùng mẫu MPV dừng 3 giây ở bãi đỗ cùng chiều. Điều chỉnh tốc độ theo loại xe, dự đoán người qua đường, tăng khoảng cách khi trời xấu và hạn chế vượt khi sương mù hoặc tuyết.
- Thêm chim bay, lá rơi, cây đung đưa, mặt trời theo giờ, ánh sáng cửa sổ và biển tiệm, đèn xe AI. Bổ sung âm thanh tổng hợp theo vùng và thời tiết qua tùy chọn âm thanh xe.
- Khám phá mặc định chọn thời tiết tự động theo vùng và thời gian chạy, vẫn cho chọn tay. Lưu lựa chọn cục bộ. Không thay bố cục sa hình.
- 148/148 kiểm thử Node đạt, gồm tự đổi thời tiết, lưu lựa chọn, taxi và xe buýt dừng rồi đi tiếp. Đoàn xe 12 máy khách đạt. Chrome thử vị trí cạnh bến trong thế giới street, chụp ban ngày, 06 giờ và 20 giờ, kiểm tra lại vật liệu cửa sổ sau khi chuyển giờ. Build Vite đạt, còn cảnh báo chunk lớn. git diff --check sạch.
- Hoạt ảnh đón khách dừng ở bước ra mép đường, chưa mô phỏng mở cửa và ngồi vào ghế. Chưa kiểm âm bằng tai, đo FPS điện thoại hoặc triển khai lên máy chủ thật.

## 15/12/2026 · Phase 5.3 · Điểm tham quan và giao thông đường nhánh · Thử cục bộ

- Thêm bảy mẫu điểm tham quan theo vùng trên trục chính và đường nhánh tự sinh. Bản đồ M trong Khám phá cho chọn điểm gần nhất từng vùng đã tải để đặt GPS. Dừng xe gần điểm ★ để nhận dấu. Lưu một dấu mỗi vùng trên trình duyệt, dùng lại giữa các chuyến.
- Xe tự động trên mạng đường nhánh tính khoảng cách dọc theo cua tới xe người chơi, hãm sớm khi tầm nhìn kém hoặc trời mưa, tuyết.
- 145/145 kiểm thử Node đạt, gồm sinh riêng bảy vùng, nhận dấu và khoảng cách giảm tốc. Build Vite đạt, còn cảnh báo chunk lớn. git diff --check sạch. Chrome cục bộ thử chọn Phố đèn lồng trên M và xác nhận GPS, dùng vị trí thử cạnh Hải đăng để kiểm tra nhận dấu 1/7 và localStorage.
- Chưa lái xuyên bảy vùng hoặc kiểm tra mọi góc nhìn trên điện thoại. Dấu chưa đồng bộ tài khoản. Chưa phát hành lên máy chủ thật.

## 15/12/2026 · Phase 5.2 · Vật lý và thiết bị xe · Thử cục bộ

- Khám phá, Nghề nghiệp và xe người lái trong Đoàn xe dùng giảm xóc theo trục, độ trượt khi phanh hoặc vào cua và giới hạn phanh tay theo độ bám.
- Đèn pha, đèn hậu, đèn lùi, gạt mưa tự động, phím L/J và giữ K để bấm còi. Bật âm thanh xe trong cài đặt để nghe động cơ, lốp, còi và va chạm.
- Móp đầu xe trên mẫu có lưới thân xe tương thích, rạn kính từ 40% hư hại ở góc nhìn trong xe. Dùng mức hư hại và sửa chữa hiện có.
- 143/143 kiểm thử Node đạt, build Vite đạt (còn cảnh báo chunk lớn), git diff --check sạch. Đoàn xe thử 12 máy khách trên máy chủ tạm đạt. Chrome thử trời mưa, L/J, mở bản đồ, xác nhận hai tần số còi chạy qua Web Audio.
- Chưa kiểm tra trực quan mọi mẫu xe và thiết bị di động. Vết móp mô phỏng ở đầu xe, chưa tùy vị trí va chạm. Chưa kiểm âm bằng tai hay đồng bộ công tắc đèn và còi tới các xe khác.

## 15/12/2026 · Phase 5.1 · Giao bưu kiện và taxi · Thử cục bộ

- Bỏ nghề vận tải C1, giữ xe và lịch sử. Thêm NPC cầm hàng, mở cốp sau, cất kiện trong cốp, lấy ra khi giao. Khách taxi vẫy tay, đi đến xe, lên xuống, có hội thoại. Thêm nhân viên trạm, biển cửa tiệm. Bốn điểm tạo tuyến tiếp theo từ nơi vừa giao. Vòng XP mỗi cấp 100, thưởng 50.000 đồng ảo khi lên cấp. Taxi mở từ 50 XP. Thưởng 10 XP dừng sát và 5 XP đúng giờ, không tăng hư hỏng.
- Bỏ tem tập lái mặc định, giữ biển tự nhập hoặc biển giả lập ở cả hai đầu xe. Đèn đường trường hiện giây theo pha từng hướng. Giữ đếm giây sẵn có trong sân.
- Đã kiểm tra 142/142 Node trước chỉnh cốp và 5/5 bài chuyên biệt sau chỉnh, gồm bài mới cho cốp. Build Vite đạt (còn cảnh báo chunk lớn), git diff --check sạch. PGlite thử hai migration 009 và 010. Chrome dùng bản lưu thử tại điểm đón/trả để kiểm tra bàn giao, lên cấp, nhận chuyến tiếp. Ảnh trong thư mục trực quan của phiên gồm boot51.png, stored51.png, taxi51.png và board51.png.
- Chưa áp dụng 202612150010_career_stops.sql lên Supabase thật. Cửa và nắp cốp là mô hình bổ sung, chưa kiểm tra từng góc với mọi xe. Chưa lái hết tuyến dài bằng bàn phím, dữ liệu hư hỏng và vị trí nghề nghiệp vẫn từ client, không dùng xếp hạng.

## 15/12/2026 · Phase 5 · Căn nút thao tác

- Bỏ khoảng cách trên nút chính trong nhóm, đồng bộ chiều cao 44 px, gom Lưu biển và Xóa biển cùng hàng. Đã đo Chrome ở 390 và 1360 px trên Cộng đồng, Xem xe và Đoàn xe. Các cặp nút cùng hàng và cùng chiều cao.
## 15/12/2026 · VDO Phase 5 · Cộng đồng và cá nhân hóa · Đang triển khai, thử cục bộ

- Trang Cộng đồng, hướng dẫn và liên kết chơi nhanh, giữ Lý thuyết làm mặc định. Ba đội, bảng tháng top 10, danh hiệu và thử thách 1 km ngày thường, 3 km cuối tuần. Chỉ ghi quãng đường từ mô phỏng server cho tài khoản xác thực chọn tham gia. Có xóa hồ sơ xếp hạng. SQLite lưu điểm và báo cáo khi cấu hình CONVOY_DB tới tệp. Server thử đang dùng tệp tạm, mặc định dùng bộ nhớ.
- Biển số tự nhập lưu theo mẫu xe trên trình duyệt, kiểm tra định dạng cả hai đầu, đồng bộ khi vào đoàn (giao thức 2). Thêm biển trước và sau, xem cận và tải PNG. Cập nhật README về sao lưu và rollback.
- 140/140 Node đạt, gồm lưu/xóa sau khi mở lại SQLite. Build Vite đạt, còn cảnh báo chunk lớn. git diff --check sạch. Test 12 kết nối xác nhận chặn biển sai và truyền biển đúng, reconnect và restart đạt. Chrome kiểm tra lưu sau reload, xem cận Xforce, tải PNG và trang Cộng đồng.
- Chưa phát hành Internet, chưa thử xác thực Supabase thật, WSS và kiểm duyệt vận hành. Còn quản trị, CLB đầy đủ, giải đấu, công ty vận tải, nội thất, quy trình dữ liệu, đo tải và giám sát trước public beta. Chưa bật Premium hoặc thanh toán.

## 15/12/2026 · VDO Phase 4 · Multiplayer & Convoy · MVP cục bộ

- Thêm Đoàn xe, server Colyseus 20 Hz, phòng công khai hoặc riêng tối đa 12 người, link mời, kiểm tra phiên bản và xác minh token Supabase khi có tài khoản. Khách dùng ID tạm. Giữ chỗ mất mạng 20 giây, chuyển quyền trưởng đoàn, mời ra, sẵn sàng, chat hạn tần suất, tắt chat, chặn và báo cáo vào log.
- Dùng cùng bộ sinh thế giới và vật lý, máy chủ nhận thao tác có số thứ tự, tự tính chuyển động. Trình duyệt dự đoán, hiệu chỉnh và nội suy xe gần trong 240 m. Đồng bộ đồng hồ, thời tiết, phanh và xi nhan. Ba mẫu xe tự động, xuyên xe khác, tắt bot, cứu hộ tại chỗ xuất phát. Đoàn đặt điểm hẹn trên bản đồ M, không cộng tiền hoặc XP.
- Đạt 137/137 Node, build Vite (cảnh báo chunk lớn), git diff --check. Chrome hai tab vào phòng bằng link, thấy xe thứ hai và lái thử. Test Colyseus đạt ghép công khai, phòng riêng, từ chối sai phiên bản/link/phiên trùng, gửi input ngắt quãng, bỏ qua tọa độ giả, reconnect, 12 người và từ chối người thứ 13, kick, chuyển host, tạo phòng mới sau restart.
- Phòng 12 xe chủ yếu đứng yên, ước tính JSON khung hình từ 37.812 xuống 7.622 byte/s/client sau tối ưu. Một mẫu tiến trình 10,9% CPU, RSS khoảng 153 MiB. Chưa đo băng thông thực tế trên mạng hoặc chi phí vận hành.
- Còn triển khai WSS, thử tài khoản thật và nhiều máy trên Internet, đo tải dài hạn khi mọi xe di chuyển và mất gói thực, lưu báo cáo và tăng bảo vệ tạo phòng trước khi mở công khai. Restart làm mất phòng hiện tại.

## 15/12/2026 · VDO Phase 3 · Nghề nghiệp và gara · MVP cục bộ

- Nhánh `codex/vdo-phase-3`. Thêm tab Nghề nghiệp với bưu kiện, taxi, vận tải C1, GPS hai chặng, thưởng theo độ chính xác khi dừng, XP, cấp, lịch sử 20 chuyến, mua bán và đổi màu xe. Khôi phục theo chặng. Giữ Lý thuyết, sân tự do và Khám phá độc lập. Không khôi phục thi, bằng bắt buộc hoặc giờ DAT theo yêu cầu.
- Khách lưu riêng. Migration 202612150009 thêm hồ sơ riêng tư, RLS, RPC, kiểm tra trạng thái, thời gian, vị trí, khóa hàng và sổ giao dịch. Chưa áp dụng lên Supabase thật.
- Kiểm tra đạt 135/135 Node, build Vite (còn cảnh báo chunk trên 500 kB), git diff --check, PGlite với hai người dùng giả lập, chặn ghi trực tiếp, sai điểm dừng và nhận trùng. Chrome thử nhận việc, GPS đầu chuyến, tải lại, hủy, mua xe và tải lại với ví thử. Sau bổ sung nút chơi khách khi lỗi online đã build lại và chạy lại hai test career.
- Còn thử lái trọn chuyến bằng bàn phím, xác minh OAuth/RLS và giao dịch đồng thời trên Supabase staging, kiểm tra mobile. Chưa có xác thực hành trình liên tục từ máy chủ hoặc chi phí nhiên liệu và sửa xe. Chưa mở xếp hạng.

## 15/12/2026 · VDO Phase 2 · Living World · Đã có bản chơi thử cục bộ

- Nhánh `codex/vdo-phase-2`. Mở theo yêu cầu trong khi phần đo dài hạn Phase 1 vẫn còn. Giữ sân Lái tự do, không bật lại thi hoặc tính giờ DAT.
- Khám phá có Ven biển, Khu công nghiệp, vịnh, hải đăng, thuyền, nhà xưởng và cửa sổ đô thị ban đêm. Thêm chỉnh giờ, sương mù, bật tắt xe lưu thông. Đường chính có xe đổi làn, giảm tốc theo thời tiết, điều tiết mật độ theo vùng, giờ và chất lượng. Xe chạy vòng phải trên các ô đường ngoài trục đã khép kín.
- Điểm dịch vụ có mã theo tuyến, biển 3D, biểu tượng bản đồ, chọn GPS và gợi ý hướng rẽ. Xe dừng gần trạm được đổ xăng, sạc hoặc sửa miễn phí. Các địa điểm còn lại dùng làm mốc. HUD hiện tốc độ giới hạn, năng lượng và độ bền. Có hao năng lượng theo xe, dốc, tốc độ và hỏng do va chạm. Cứu hộ về đầu tuyến, tình trạng xe lưu cục bộ, tương thích bản lưu cũ.
- Tệp Phase 2 trong src gồm game/{block-traffic,living-world,navigation,world-save}.js, dat.js, dat.jsx, dat-{clock,frontier,physics,traffic}.js, dat-{map,weather,world}.jsx và styles.css. Cập nhật tests/{living-world,explore}.test.js, README.md và TIEN-DO.md.
- Kiểm tra 133/133 test đạt. Build thành công, còn cảnh báo dung lượng gói. Sau chỉnh Tất cả đã build lại và thử sinh bảy vùng với mã bien. git diff --check đạt. Chrome headless dùng hồ sơ thử với vị trí mẫu, xăng từ 32% lên 100%, giữ độ bền 82%, đặt điểm trên M, xem hai vùng mới và chuyển 21 giờ. Đo Node 1.200 bước 1/120 giây trên tuyến bien trước bước bổ sung xe ô đường xa, khoảng 350 ms bật giao thông, 69 ms tắt. Không phải phép đo FPS.
- Còn kiểm thử lâu dài trên máy thật, kiểm toán giấy phép tài sản cũ và thông số vật lý từng xe. Chưa có AI chọn mọi đường rẽ, xe ô đường chạy vòng cố định. Chưa có nội thất và hoạt động nghề nghiệp tại mốc bản đồ. Chưa triển khai production.

## 15/12/2026 · VDO Phase 1 · GPS, lưu vị trí và cứu hộ · Đang triển khai

- Nhánh `codex/vdo-phase-1`. Tận dụng bản đồ M, điều khiển, camera và mạng đường hiện có. Thêm mã thế giới, lưu cục bộ phiên bản 1, Lái tiếp, chọn đích GPS, tính lại tuyến và trở về điểm xuất phát. Không cộng giờ DAT.
- Tệp thay đổi trong bước này gồm `src/game/navigation.js`, `src/game/world-save.js`, `src/dat.js`, `src/dat.jsx`, `src/dat-map.jsx`, `src/styles.css`, `tests/explore.test.js`, README và nhật ký này.
- 127/127 test đạt. Sau tối ưu dùng chung đồ thị, chạy lại 2 test Khám phá và build thành công, vẫn có cảnh báo gói lớn. Chrome desktop headless mở lại chuyến, đặt tuyến 115 m và về xuất phát. Đo trên Node với ba mã hoa, lotus, sen, dựng 6.920–7.583 cạnh trong khoảng 11–16 ms, tính tuyến trung bình 1,66–2,44 ms mỗi lần theo từng mã, 120/120 tuyến trên trục chính có kết quả. Đây là phép đo thuật toán, chưa đo FPS.
- Chưa nghiệm thu Phase 1. Còn kiểm tra lái 30 phút, FPS, RAM, draw calls, thiết bị thật, mở rộng định tuyến ngoài vùng tải, xử lý tọa độ xa và các vùng địa lý còn thiếu. Phase 2 được mở sau đó theo yêu cầu.

## 15/12/2026 · Phase 1 Vietnam Driving Online · Chuyển sang lái tự do

- Đã gỡ lối vào thi sa hình, thi đường trường và Kỳ sát hạch. Giữ nguyên hình học sân, bỏ chọn thi liên hoàn, giới hạn lượt và chấm điểm trong luồng chơi. Liên kết sân cũ mở Lái tự do.
- Khám phá thay Chạy DAT, cho chọn xe, thời tiết và vùng. Chỉ hiện quãng đường trong phiên và đồng hồ môi trường. Không tích giờ, lưu vị trí DAT hay gửi mốc chuyến lên Supabase. Giữ dữ liệu lịch sử cũ.
- Thử phong cách anime với bầu trời chuyển sắc, mây trôi và màu nhà, mái ngói. Còn có thể tinh chỉnh vật liệu xe và cây cối. Chưa đo hiệu năng trên điện thoại thật.
- Kiểm tra trên Chrome khi chưa đăng nhập, mở sân qua #sa-hinh và bắt đầu Khám phá. Build thành công với cảnh báo gói lớn. Đạt 125/125 kiểm thử, gồm kiểm tra xe chạy mà giờ DAT và mốc ghi nhận vẫn bằng 0. git diff --check đạt.

## Lộ trình triển khai

| Phase | Trạng thái | Kết quả cần đạt |
| --- | --- | --- |
| **1. Bản lái thử** | Đã hoàn thành | Lái xe B số tự động từ ghế lái, nhìn ba gương, căn mốc để lùi vào ô và xem lỗi cán vạch. |
| **2. Lý thuyết hạng B** | Đã hoàn thành phạm vi hiện tại | Ôn đủ 600 câu có đáp án và hình theo nguồn, luyện 20 đề cố định và thi thử đề ngẫu nhiên. |
| **3. Sa hình hạng B** | Chỉ mở lái tự do | Giữ nguyên sân và các bài để tự tập. |
| **4. Thi cùng xe bot** | Đã ngừng mở thi | Xem ghi chú chuyển đổi ngày 15/12/2026. |
| **5. Chọn loại xe** | Xforce Ultimate là xe mặc định hạng B | Mitsubishi Xforce Ultimate có cụm đồng hồ tốc độ và vòng tua, màn hình trung tâm, táp-lô vân vải và vô lăng đáy phẳng ba chấu với logo nổi. Danh mục tập lái có BMW, Mercedes, VinFast VF 3 và VF 5 màu Xanh SM, sedan số sàn và xe tải C1. Sedan bạc và Hatchback đỏ chỉ còn dùng để đọc dữ liệu cũ. |
| **6. Đường trường hạng B** | Đã gỡ khỏi giao diện | Xem ghi chú chuyển đổi ngày 15/12/2026. |
| **7. Tài khoản và vòng sát hạch hạng B** | Giữ tài khoản, bỏ vòng sát hạch | Xem ghi chú chuyển đổi ngày 15/12/2026. |
| **8. DAT và nâng hạng** | Đã thay bằng Khám phá | Xem ghi chú chuyển đổi ngày 15/12/2026. |
| **9. Thi trên điện thoại** | Chỉ giữ điều khiển lái tự do và Khám phá | Xem ghi chú chuyển đổi ngày 15/12/2026. |
| **10. Đồng hồ, ánh sáng và thời tiết DAT** | Đã triển khai và kiểm tra trên Chrome | Đồng hồ ngày giờ ở góc trên phải, chuyển sáng–trưa–chiều–tối. Có nắng, mưa và tuyết mô phỏng. Giảm mật độ xe và người về đêm. |
| **11. Ô tô lưu thông** | Có 9 nhóm ô tô đang lưu thông | Tái sử dụng sedan, hatchback, SUV và xe điện. Thêm MPV, bán tải, van, xe tải nhẹ và xe buýt với dáng khác nhau. Cùng tham gia giao thông DAT. |
| **12. Xe máy lưu thông** | Có 4 nhóm xe máy đang lưu thông | Xe số, tay ga, côn tay và xe máy điện khác kiểu thân. Có người đội mũ ngồi lái và bánh quay theo tốc độ. |
| **13. Xe đạp và nhân vật** | Có 4 nhóm xe đạp và hoạt ảnh nhân vật | Xe đạp phố, đường trường, địa hình và xe đạp điện. Chân bám theo bàn đạp khi xe chạy. Người đi bộ có khuôn mặt, trang phục, bước chân và đứng lại khi gặp vật cản. |
| **14. Hồ sơ học B số sàn** | Đã gỡ khỏi giao diện | Xem ghi chú chuyển đổi ngày 15/12/2026. |
| **15. Kỳ sát hạch B số sàn** | Đã gỡ khỏi giao diện | Xem ghi chú chuyển đổi ngày 15/12/2026. |
| **16. Điều khiển chung và xi nhan khi rẽ** | Đã triển khai | Sa hình, đường trường và DAT dùng chung khung lái, điều khiển và phím tắt. Xe bắt đầu với máy tắt, phanh tay kéo, số P với xe tự động hoặc N với xe số sàn. Khi thi sa hình, thiếu xi nhan đúng hướng lúc vào ngã tư cần rẽ bị trừ 5 điểm. Đèn phanh sau sáng đỏ khi giữ phanh chân bằng Space, S hoặc nút Phanh. |
| **17. Dựng lại khoang lái Xforce** | Đã triển khai và kiểm tra trên Chrome | Dựng khoang lái 3D theo sáu ảnh, có góc Ghế lái và góc Khoang lái riêng để xem cụm điều hòa, cần số và phanh tay. Sa hình, đường trường và DAT dùng chung mô hình. Nút trái/phải thay đổi góc bánh theo thời gian giữ. |
| **18. Ngoại thất Xforce** | Đã triển khai và kiểm tra trên Chrome | Mẫu Xforce Ultimate màu đen ánh xám theo sáu ảnh. Dựng riêng thân SUV, hốc bánh, mâm hai tông, cụm đèn LED, lưới tản nhiệt và đuôi xe. Xi nhan hoạt động ở đầu xe, đuôi xe và gương. |
| **19. Màn lái dọc và góc Trước xe** | Đã triển khai và kiểm tra trên Chrome | Dùng màn lái cảm ứng gọn ở dọc và ngang. Giảm độ nhạy vô lăng và bảo toàn hướng kéo. Thêm góc Trước xe, tăng độ rõ của xi nhan Xforce và đèn cảnh báo hai bên. |
| **20. Móp và trầy xe sau va chạm** | Chưa triển khai, xếp sau Phase 21 | Áp dụng cho toàn bộ mẫu xe trong DAT, gồm xe người chơi và xe lưu thông. Vết trầy và biến dạng phụ thuộc vào vị trí và lực va chạm. |
| **21. Bộ xe 3D và khoang lái** | Đã chỉnh ngoại thất và nội thất theo ảnh tham chiếu | Mục Xem xe có Mitsubishi Xforce Ultimate, BMW 330i M Sport, Mercedes-Benz GLC 300 4MATIC, VinFast VF 3, VinFast VF 5, Isuzu NQR 550 và Volvo FH 460. Mỗi mẫu có góc chéo trước, ngang hông, chéo sau, khoang lái và nút thử chuyển số. |
| **22. Bản đồ liên vùng DAT** | Đã nối mạng nhiều tầng và rà lại làn, vạch và miệng nhánh | Nối tuyến cố định Bùi Xá – Cầu Gáy theo hình học OpenStreetMap vào các khu theo seed, sinh trục chính rồi thêm dãy phố và nhánh vòng có hai đầu nối. Bùi Xá có bốn nhánh đường làng nối lại trục chính, nhà dân, ao, giếng, cây đa, cổng làng và ruộng lúa/ngô. Bản đồ lớn mở bằng M hoặc chạm minimap và kéo được bằng chuột hoặc cảm ứng. Hai đường vòng liên khu đi qua ranh giới và nhập lại đường chính. Nạp tiếp khu cả khi chưa ghi nhận chặng DAT. Thử ô phố hai chiều theo tọa độ và seed ở một số khu, chia cảnh ven đường theo ô 160 × 160 m. Giữ tối đa sáu khu và dựng lại khu cũ khi quay lại. Dùng tên đường tham chiếu Ninh Xá, Bắc Ninh và Quốc lộ 38, 39 ở cảnh đồng bằng. Quãng đường sau mốc ghi nhận được lưu trên cùng trình duyệt để chạy tiếp. |
| **23. Thành phố và nhiệm vụ lái xe** | Đã kiểm tra cục bộ, chờ bản Vercel mới | Giao hàng bằng xe tải C1 từ kho đến chợ ven sông. Có GPS, ô lùi, ô tô và xe máy chạy hai chiều trên đường ngoài chợ. Người dùng xác nhận đã chạy migration 202612120008 trên Supabase. Chờ bản Vercel có nhiệm vụ và nhật ký để xác nhận chạy chuyến, tải lại và đối chiếu số phiếu. |
| **24. Đầu kéo và kho vận** | Đề xuất | Thêm khớp nối rơ-moóc, va chạm theo hai thân, bài lùi vào bãi container và chấm theo độ an toàn, độ chính xác. |

## Phạm vi tham chiếu cho Phase 10–13

- Lấy kiểu dáng theo nhóm phương tiện đang gặp tại Việt Nam. Mỗi nhóm có mẫu 3D đại diện dùng trong giao thông DAT. [Toyota Việt Nam](https://www.toyota.com.vn/tin-tuc/thong-tin-bo-tro/xe-toyota-45596) · [VinFast](https://vinfastauto.com/vn_vi/san-pham) · [Xe tải nhẹ THACO](https://www.thacoauto.vn/storage/tai-bus-hcm-2/tf230/e-catalogue-frontier-tf220-tf230-cs2-compressed.pdf#page=1)
- Phân biệt xe số, tay ga, côn tay và xe điện bằng sườn xe, vị trí yếm, sàn để chân và khối máy. [Honda Việt Nam](https://www.honda.com.vn/xe-may/san-pham) · [VinFast xe máy điện](https://vinfastauto.com/vn_vi/e-scooter)
- Phân biệt xe đạp phố, địa hình và đường trường bằng khung, ghi đông và lốp. Xe đạp điện có pin và bàn đạp. Dùng chuyển động của bánh, tay quay và khớp gối để thể hiện đạp xe. [Giant Việt Nam](https://giant.vn/) · [VinFast xe đạp điện](https://vinfastauto.com/vn_vi/e-scooter)

## Phase 17. Khoang lái Mitsubishi Xforce Ultimate

- Táp-lô bọc vải có vân dệt, cửa gió có nan và núm chỉnh, ốp kim loại và đường sáng xanh bên hành khách.
- Vô lăng đáy phẳng ba chấu có da đục lỗ ở hai bên, đường chỉ khâu, phím chức năng, cần gạt, chữ SRS AIRBAG và logo ba hình thoi có độ nổi.
- Cụm đồng hồ số hiển thị tốc độ, vòng tua, số, xi nhan, phanh tay, dây an toàn và chỉ dẫn khởi động theo trạng thái xe. Màn hình trung tâm hiển thị hướng xe, hành trình và thông tin xe.
- Góc Ghế lái giữ đường phía trước và ba gương trong khung hình. Góc Khoang lái của xe Xforce cho thấy nút cảnh báo, hàng phím điều hòa, cần số, nút START/STOP có đèn và công tắc phanh tay điện tử.
- Cần số Xforce trượt đến vị trí P, R, N hoặc D theo số đã vào. Đèn nhỏ cạnh ký tự báo số hiện tại. Góc Khoang lái trên màn dọc giữ tay nắm cần số trong khung hình.
- Phím mũi tên và nút trái/phải chỉ đổi nhẹ góc bánh nếu bấm nhanh. Giữ nút để đánh lái thêm đến giới hạn cũ. Nhả nút thì xe trả lái dần nếu bật tự trả lái. Vô lăng cảm ứng và tay cầm vẫn nhận góc điều khiển trực tiếp.

## Phase 20. Móp và trầy xe sau va chạm

- Bao phủ mọi mẫu ô tô, xe máy và xe đạp trong DAT, kể cả xe do người chơi điều khiển và xe lưu thông. Xác định vùng hư hỏng theo từng kiểu xe, như cản và hông ô tô, dàn áo xe máy hoặc dè và giỏ xe đạp.
- Chạm nhẹ phản hồi bằng rung. Va quệt để lại vết trầy tại chỗ tiếp xúc. Va chạm mạnh gây móp hoặc biến dạng tại bộ phận phù hợp trên các xe va vào nhau.
- Hư hỏng cộng dồn có giới hạn trong chuyến và được xóa khi bắt đầu chuyến mới. Bản đầu giữ vùng va chạm của xe ổn định để vẫn có thể lùi ra sau cú đâm.
- Khi triển khai, kiểm tra đủ danh mục xe, ba mức va chạm, vị trí hư hỏng ở các góc nhìn và thao tác lùi thoát. Sa hình tiếp tục dùng phản hồi rung, cảnh báo và cách chấm điểm hiện tại.

## Phase 21. Bộ xe 3D và khoang lái

- **BMW 330i M Sport.** Sedan có mặt ca-lăng quả thận kép, LED góc cạnh và hai màn hình nằm ngang. Cabin có vô lăng ba chấu và núm điều khiển ở bệ giữa. [BMW Việt Nam](https://www.bmw.vn/vi/models/bmw-3-series/)
- **Mercedes-Benz GLC 300 4MATIC.** SUV có ca-lăng một nan, ngôi sao ba cánh, màn hình trung tâm dọc, cửa gió tròn và dải đèn viền tím. [Mercedes-Benz Việt Nam](https://www.mercedes-benz.com.vn/vi/passengercars/models/suv/glc/overview.html)
- **Isuzu NQR 550.** Xe tải thùng kín có kính chắn gió lớn, cụm đèn đứng, gương dài, cửa thùng hai cánh, đồng hồ kim và cần số sàn. [Isuzu Việt Nam](https://isuzu-vietnam.com/xetai-list/nqr-e5/)
- **Volvo FH 460 Globetrotter.** Đầu kéo có cabin cao, mặt ca-lăng thanh chéo, cụm đồng hồ số và container 40 ft có gân hông. Đầu kéo và sơ-mi rơ-moóc có hình khối riêng trong mục xem xe. [Volvo Trucks Việt Nam](https://www.volvotrucks.vn/en-vn/trucks/models/volvo-fh.html)
- BMW và Mercedes có thể chọn khi tập lái. Cả hai cùng Isuzu có thể xuất hiện trong giao thông DAT. Volvo hiện có trong mục Xem xe 3D. Tổng thể dùng mô hình 3D tạo trong mã nguồn. Volvo chưa có chế độ lái đầu kéo và điều khiển rơ-moóc.
- BMW có lẫy điện tử trên bệ giữa, Mercedes có cần DIRECT SELECT sau vô lăng. Hai cơ cấu bật về vị trí nghỉ sau thao tác và có chuyển động riêng khi bấm P. Xe số sàn đi qua rãnh mo, Volvo dùng mô hình bệ chọn số I-Shift. Mục Xem xe có thể thử cơ cấu khi xe đứng yên. [BMW Group](https://www.press.bmwgroup.com/global/article/detail/T0388273EN/the-new-bmw-3-series-sedan-and-the-new-bmw-3-series-touring?language=en) · [Hướng dẫn Mercedes-Benz GLC](https://www.mercedes-benz.com.vn/vi/passengercars/services/manuals.html/glc-suv-2022-08-x254-mbux/huong-dan-su-dung-truc-tuyen) · [Volvo FH Product Guide](https://www.volvotrucks.com/content/dam/volvo-trucks/markets/hong-kong/truck/product-guides/volvo-fh-product-guide-euro6-en-hk.pdf#page=5)
- VF 3 vàng nóc trắng có thân hai cửa, vòm bánh đen, một màn hình ngang và cần chọn số trên cột lái. VF 5 màu Xanh SM có đèn trước tách tầng, đèn cản sau và núm R–N–D. Cả hai có thể chọn khi tập lái và xuất hiện trong giao thông DAT. Các chuyến DAT dùng mã cũ `electric` chuyển sang VF 5. VF 3 chưa có mã tích lũy DAT riêng. Chuyến đang dở bằng Sedan bạc hoặc Hatchback đỏ vẫn dùng được xe cũ. [VinFast VF 3](https://vinfastauto.com/vn_vi/dat-coc-xe-dien-vf3) · [Hướng dẫn VF 5](https://vinfast.vn/video-huong-dan-mo-dun-chon-so-vf-5-huong-dan-gai-r-n-d-dung-cach-va-luu-y-an-toan/)
- BMW 330i M Sport màu trắng có màn hình ngang liền khung, cửa gió đa giác viền bạc, vô lăng M ba chấu, ốp cửa và bệ giữa riêng. GLC X254 có dáng SUV với mui cao kéo dài, cửa hậu dốc, ray nóc, đèn hậu thon và cản dưới viền bạc. Cabin GLC có ba cửa gió tròn ở giữa, cụm nút vô lăng hai tầng và viền sáng xanh. [Hình chiếu GLC X254](https://www.mercedes-benz.com.vn/content/dam/vietnam/passengercars/price-brochure/suv/GLC%20X254_Brochure_9x16_10.2024.pdf#page=14)

## Bản đồ DAT

Khung tuyến và quy tắc tạo biến thể nằm trong [dat.js](src/dat.js), bộ sinh theo mã chuyến nằm trong [dat-geometry.js](src/dat-geometry.js). Đèn, vỉa hè và lối đi bộ nằm trong [dat-streets.js](src/dat-streets.js). Chuyển động của ô tô và người đi bộ nằm trong [dat-traffic.js](src/dat-traffic.js). [dat-world.jsx](src/dat-world.jsx) dựng cảnh 3D trong trình duyệt.

Supabase lưu mã chuyến, mốc đã chạy và quãng đường tích lũy. Trình duyệt dùng lại mã chuyến để dựng cùng cảnh và nhánh khi chạy tiếp. Một mã chuyến mới tạo biến thể khác trên cùng tuyến chính đã đo. Bản đồ 3D và trạng thái giao thông được tạo trong phiên chạy, không tạo bản ghi bản đồ trong cơ sở dữ liệu.

**Khám phá liên vùng.** Trình duyệt duy trì sáu khu đô thị, cao nguyên và đồng bằng quanh đoạn đang chạy. Khi cách mép khu khoảng 220 m, bộ sinh giữ hai khu giao nhau và bổ sung bốn khu theo seed và số thứ tự. Quay lại sẽ dựng lại cùng hình học. Đường chính, độ dốc, số giao lộ và cách nối nhánh thay đổi giữa các khu. Nhà phố sinh theo bảng màu, số tầng và vị trí mặt đường. Vật thể ven đường chỉ gắn vào cảnh 3D theo cụm 180 m quanh xe. Các đường nhánh đô thị tạo vòng qua các dãy phố, còn đường nhựa cao nguyên và đồng bằng nối lại trục chính. Quãng đường khám phá đếm theo xe đã chạy và tách khỏi DAT tích lũy. [Roblox Creator Hub về tải cảnh theo khu vực](https://create.roblox.com/docs/workspace/streaming)

**Vòng chơi giao hàng.** Chuyến C1 đầu tiên nằm trong mục DAT. Đi theo dải GPS màu xanh từ kho đến chợ ven sông, tiến qua vạch căn lùi rồi lùi vào ô viền vàng. Xe phải nằm trọn trong ô, thẳng trong 12°, dừng hẳn, về N và kéo phanh tay. Phiếu bắt đầu từ 100 điểm. Cán vạch khi lùi trừ 10, căn lệch trừ 10 và va chạm trừ 15. Ô tô và xe máy chạy hai chiều trên đoạn đường chung, đi thẳng qua ngã rẽ vào chợ. Nhật ký giao hàng C1 hiển thị 30 phiếu gần nhất theo tài khoản. Phiếu chưa gửi được lưu tạm trên thiết bị để gửi lại khi mở nhật ký. Kết quả giao hàng tách khỏi tích lũy DAT hạng B. Sau chuyến C1 có thể thêm gara, điểm giao khác, điểm nhường đường và giữ tốc độ, phần thưởng mở tuyến và xe. Đo độ ổn định khung hình và độ trễ điều khiển trên điện thoại thật trước khi tăng mật độ giao thông. [Roblox Creator Hub về đo và tối ưu hiệu năng](https://create.roblox.com/docs/performance-optimization/improve)

Bản đổi xe DAT cho phép giữ mốc khi đổi sang xe cùng loại hộp số. B số tự động và B số sàn có chuyến đang dở riêng. Trên máy tính, dùng nút đổi hộp số ở đầu màn lái. Trên điện thoại, nút nằm trong Cài đặt. Khi đổi hộp số, lưu chuyến hiện tại rồi mở trang chọn chặng cho hộp số mới. Danh mục DAT bổ sung BMW, Mercedes và VF 3, bên cạnh Xforce, VF 5 và xe B số sàn. Migration đã kiểm tra ở PostgreSQL cục bộ, còn áp dụng lên dự án Supabase thật. Khi máy chủ vẫn dùng phiên bản cũ và đang có chuyến thuộc hộp số kia, trang chọn chặng hiển thị lý do cần cập nhật Supabase. [Migration đổi xe DAT](supabase/migrations/202612110007_dat_vehicle_choices.sql)

## Hướng cải thiện gameplay sa hình

- **Tùy chọn còn lại sau khi đối chiếu Lái Xe Hub.** Còn gán phím và hiệu chuẩn vô lăng, gương cầu lồi trước xe, bảng xếp hạng dùng chung và nội dung cẩm nang đa phương tiện. Hướng dẫn phím và từng bài hiện dùng nội dung của Trường Lái Ảo. [Mô phỏng Lái Xe Hub](https://laixehub.com/mo-phong-sa-hinh)
- **Nhận ra bài qua khung cảnh.** Đầu sân có mái chờ và vạch xuất phát. Cụm chữ S có đảo cỏ và bó vỉa chạy theo đường cong. Khu ghép là sân bê tông có ô sơn và rãnh thoát nước. Đường sắt có ray, tà vẹt và đèn cảnh báo. Dùng mũi tên mặt đường ở chỗ cần chọn lối, vạch vàng và tiếng báo vào bài. Ưu tiên làm mẫu cụm ngã tư, chữ S và ghép dọc vì ba khu này xuất hiện liền nhau trên tuyến.
- **Thi cùng xe bot.** Bot dùng cùng thứ tự bài và cùng tín hiệu giao thông. Khi ô ghép có xe, bot dừng ở làn chờ. Thử trước tình huống hai xe gặp nhau tại ngã tư và lối ra ô ghép. Cho người chơi chọn sân có bot hoặc thi một mình. [BeamNG, xe AI và giao thông mô phỏng](https://docs.beamng.com/tutorials/ai/quick_start/)
- **Điều khiển và quan sát.** Đã lái tự do hạng B trên Lái Xe Hub, thử nổ máy, vào D, tăng ga, phanh và đổi sang góc sau xe. Tham khảo cách dành diện tích cho khung lái và đặt các nút trong tầm tay. Trường Lái Ảo dùng giao diện riêng với vô lăng kéo, bàn đạp và cụm số. Hướng phát triển tiếp là gương dễ căn khi lùi và hướng dẫn thao tác theo từng bước trong chế độ tập. [Lái Xe Hub](https://laixehub.com/mo-phong-sa-hinh)

## Vật lý và bài tập DAT

- Nhựa khô, nhựa ướt, đường đất và cỏ có độ bám riêng. Phanh và đổi hướng chia sẻ độ bám khi làm đồng thời. Thân xe phản ứng khi phanh, vào cua và chạy trên mặt gồ ghề. Giữ góc nhìn ghế lái ổn định.
- Mô hình DAT dùng lực kéo theo số và độ ghép côn, có lực hãm khi nhả ga riêng cho xe số sàn và xe điện, cùng giới hạn lực phanh riêng cho xe tải. Va quệt giữ phần chuyển động dọc bề mặt tiếp xúc khi còn khoảng trống. Va trực diện dùng phản hồi bật lùi theo lực va chạm. Bot giảm tốc và chờ sau tiếp xúc.
- Bài tập trong cùng chuyến DAT gồm phanh trên đường ướt, đề-pa ngang dốc và theo xe chậm. Màn lái hiện quãng phanh, độ trôi lùi tối đa hoặc khoảng cách bám xe tính bằng giây. Còn hiệu chỉnh theo số đo xe thật và thử kéo dài trên điện thoại thật.

## Vô lăng cảm ứng

Xoay ngón tay quanh vành để cộng góc theo từng điểm. Vùng tâm bỏ qua chuyển động xuyên ngang vô lăng. Khi đến hết lái có thể đổi chiều ngay. Góc hiển thị trong cabin và vòng cảm ứng dùng cùng giới hạn. Mặc định Xforce có 1.404° từ hết trái đến hết phải, khoảng 3,9 vòng. Các xe con khác dùng mốc mô phỏng 1.080° khi chưa có số liệu theo mẫu. Xe tải dùng mốc mô phỏng 1.440°. Giữ tùy chọn tự trả lái và cho phép đặt góc riêng trong Cài đặt. [Số vòng của Mitsubishi Xforce](https://www.gridoto.com/read/224330256/ladies-pasti-senang-fitur-setir-di-mitsubishi-xforce-ini-sangat-memanjakan?page=2) · [Thông số Toyota Venza theo phiên bản](https://www.toyota.com/content/dam/toyota/brochures/pdf/2023/venza_ebrochure.pdf#page=18)

## Nhật ký

| Ngày | Phase | Đã làm và kiểm tra |
| --- | --- | --- |
| 14/12/2026 | 3 và 4 | Rút lối từ đường chung đến ô lùi B2 ngắn hơn 7 m trong mô phỏng. Đặt vạch vàng ngay sau góc bo miệng B2 và trùng mốc bắt đầu chấm. Nới sân căn C1 rộng từ 8,38 m lên 9,04 m, đồng thời nới ô lùi theo kích thước xe tải. Build và 113 kiểm thử Node đạt, gồm toàn tuyến B và C1. Chrome xác nhận vị trí vạch B2 và chụp xe tải trong ô C1. Chưa lái tay trọn lượt. |
| 14/12/2026 | 8, 9 và 17 | Nhận lại lệnh D/R của xe tự động khi trình duyệt báo phím lặp trong lúc đang giữ phanh. Giữ lệnh đang chờ đến khi xe dừng, tránh gửi lại cùng lệnh, và chặn hành vi mặc định khi nhả Space đã dùng để phanh. Chrome thử DAT và sa hình với F, I, D rồi đổi D/R nhiều lần trên cùng một lần giữ Space, cả lúc đứng yên và khi đang phanh từ 13 km/h. Build và 113 kiểm thử Node đạt. Chưa thử trên bàn phím của người dùng. |
| 14/12/2026 | 3 và 4 | Thu sân ghép dọc chữ T từ 9,85 m xuống 6,35 m ở hai ô B, khoảng 3,5 lần bề ngang Xforce, và áp dụng cùng tỷ lệ sân cho C1. Rút ngắn phần sân sau cửa ô và chiều sâu ô lùi. Bỏ mũi tên rẽ bên ngoài, giữ chữ B/C1 và vạch vàng. Bo và nối bó vỉa miệng vào, bỏ mặt nhựa và vạch thừa của đường dẫn. Căn lại điểm lùi, quỹ đạo quay ra và vùng kiểm tra theo bề rộng mới. Chrome xác nhận kích thước và chụp cả ba ô. Build và 113 kiểm thử Node đạt, gồm hoàn thành toàn tuyến B và C1. Chưa lái tay trọn lượt. |
| 14/12/2026 | 3 và 4 | Tăng độ ôm của hai khúc cua ngược chiều trên cả nhánh B và C1. Hướng xe ở giữa chữ S lệch khoảng 82° so với miệng bài. Giữ bề rộng và đoạn thẳng đặt vạch vàng ở hai đầu, căn lại lối ra và dời cây. Phần chữ S dài khoảng 42,65 m trên sân B và 56,30 m trên sân C1 theo tỷ lệ mô phỏng. Kiểm tra bó vỉa dọc hai mép và chụp trên Chrome. Build và 113 kiểm thử Node đạt, gồm hoàn thành toàn tuyến B và C1. Chưa lái tay trọn lượt. |
| 14/12/2026 | 3 và 4 | Làm lại hai nhánh chữ S thành hai khúc cong ngược chiều với đoạn thẳng tại vạch vào và ra. Mở thân đường lên 6,2 m ở B và khoảng 8,45 m ở C1 theo tỷ lệ mô phỏng, nối dần vào miệng rộng bằng đường dẫn. Phần chữ S ngắn hơn khoảng 40%. Dời cây và bồn hoa khỏi mép mới. Mặt đường, bó vỉa, vạch và chấm điểm lấy cùng hình học. Kiểm tra bó vỉa hai bên theo từng điểm, chụp B và C1 trên Chrome. Build và 113 kiểm thử Node đạt, gồm lượt thi tự động trọn tuyến của hai hạng. Còn lái tay trọn lượt và đối chiếu kích thước thực địa. |
| 14/12/2026 | 3 | Xóa vệt đen ở đoạn nối lên bài đường vòng quanh co bằng cách dựng mặt nhựa phẳng tại các đoạn chồng nhau. Đối chiếu ảnh Chrome trước và sau ở góc từ trên và góc sau xe, kiểm tra cả sân B và C1. Build và 113 kiểm thử Node đạt. |
| 14/12/2026 | 3 | Bỏ nửa trái của vạch vàng ngang ở nhánh ngã tư dẫn về bài Kết thúc. Vạch vàng chỉ phủ làn chờ đèn bên phải, từ tim đường đến sát mép. Chrome xác nhận vị trí vạch vàng, vạch dừng và vạch đích trên sân B và C1. Build và 113 kiểm thử Node đạt. |
| 14/12/2026 | 22 | Sửa lan can đường nhánh bị đứt giữa khúc cua. Thanh lan can bám theo đường mép tại từng điểm đổi hướng, nối góc phía trong và vẫn chừa lối tại miệng giao. Thử ba bán kính cua và kiểm tra lan can nằm ngoài lòng đường. Build và 113 kiểm thử Node đạt. Đã chụp góc trên tại đường làng Bùi Xá trong Chrome cục bộ. |
| 14/12/2026 | 8 và 22 | Đồng bộ vị trí hai làn ô tô và làn xe máy mỗi chiều giữa vạch, mũi tên và bot. Gỡ mũi tên ở đầu đường nhánh hai chiều, giữ vạch tim vàng đứt ở nhánh đủ rộng và ngắt vạch mép tại miệng giao. Dời vạch đi bộ cùng vạch dừng ra khỏi vùng giao nhau. Rà lan can qua nhánh xiên và theo cao độ. Thêm độ bám theo mặt đường và thời tiết, chuyển động thân xe, lực kéo theo hệ truyền động và trượt dọc khi va quệt. Thêm ba bài tập trong chuyến. Build và 112 kiểm thử Node đạt. Chrome cục bộ với RPC mô phỏng đã chụp ngã rẽ Bùi Xá, thử cả ba lựa chọn và lái bài phanh mưa từ 27 km/h với quãng dừng 5,1 m trong mô phỏng. Còn hiệu chỉnh theo xe thật và thử trên điện thoại thật. [QCVN 41:2024/BGTVT, Phụ lục G](https://datafiles.chinhphu.vn/cpp/files/vbpq/2024/11/51-bgtvt-kem.pdf#page=158) |
| 14/12/2026 | 8 và 22 | Lưu vị trí, hướng xe, đồng hồ và quãng đường đã lái theo tài khoản và hộp số trên trình duyệt. Tự lưu mỗi 4 giây, khi rời trang và khi bấm Lưu và dừng. Chạy tiếp khôi phục đoạn Bùi Xá trước mốc đầu và khu tự sinh sau khi DAT đã được ghi nhận. Nếu có mốc mới hơn trên Supabase thì dùng mốc đó. Quy tắc cộng km DAT trên Supabase giữ nguyên. Build và 107 kiểm thử Node đạt. Chrome với RPC mô phỏng đã lái bằng bàn phím, tải lại ở mốc 0, đối chiếu vị trí và quãng đường, dừng và mở lại chuyến đã ghi nhận. Chưa chạy trên Supabase thật sau thay đổi. |
| 14/12/2026 | 8, 17 và 22 | Khôi phục tiêu điểm khung lái khi đóng bản đồ và cài đặt, nhận phím ga đang giữ khi trở lại lái. Cỏ ngoài khu giao hàng C1 dùng cùng giới hạn 50 km/h như DAT thường, khu quay đỗ vẫn giữ tốc độ thấp. Thử trên cỏ ở tuyến Bùi Xá, giữ ga ở số D đạt khoảng 48 km/h trong 6 giây. Bản đồ lớn hiển thị nhà và công trình của các khu đang nạp kể cả ở Toàn cảnh. Giảm tốc độ phản hồi đánh lái DAT 28% và giảm góc bánh tối đa theo tốc độ. Đã thử phím ga sau khi đóng bản đồ và chụp toàn cảnh bằng Chrome cục bộ. Build và 105 bài kiểm thử đạt. |
| 14/12/2026 | 8 và 22 | Rà mép đường và miệng nhánh DAT. Kiểm tra toàn bộ mặt viên vỉa và bó vỉa với trục chính và các nhánh, loại đoạn lấn lòng đường. Vẽ nét trắng mép đường, tim đường ở đoạn đủ rộng và mũi tên trắng theo chiều tiếp cận, chừa khoảng tại giao lộ. Tham chiếu Phụ lục G của QCVN 41:2024/BGTVT. Thử kiến trúc Infinite Road Lab bằng ô phố có nút nối chung theo seed, nối với đường vòng DAT. Cảnh ven đường nạp tối đa 25 ô 160 × 160 m quanh xe theo hai trục. Chưa thay thế cửa sổ tuyến DAT hiện tại. Xác nhận đầu nối, hình lặp theo seed và vỉa tại nhánh xiên bằng test. Đã chụp ngã rẽ và bản đồ thử trên Chrome cục bộ. Build và 103 bài kiểm thử đạt. |
| 14/12/2026 | 8 và 22 | Nới trục chính DAT lên hai làn ô tô và một làn xe máy mỗi chiều, có vạch phân làn và chữ XE MÁY. Đoạn đường làng mở đầu Bùi Xá vẫn hẹp và chuyển dần vào trục lớn. Giữ bề rộng nhánh, thêm lan can hai bên và chừa lối ở các chỗ giao. Trục chính ngoài khu dân cư giới hạn 80 km/h. Trong làng, đô thị, đường nhánh, đường vòng và đi trên cỏ giới hạn 50 km/h. Chụp đường chính trên Chrome cục bộ, build và 101 bài kiểm thử đạt. |
| 14/12/2026 | 8 và 22 | Tách nạp khu tự sinh khỏi việc ghi nhận DAT để trục đường tiếp tục ngay cả khi người lái bỏ qua mốc. Hai đường vòng nối qua các ranh giới khu và nhập lại trục chính. Tăng lối nối ở làng, đồng bằng và phố, thêm nhà ven đường liên khu, giữ đoạn đèo thưa hơn. Sinh theo seed trên trình duyệt, giữ cửa sổ sáu khu và giữ nguyên mốc lưu DAT; không thêm bảng dữ liệu bản đồ. Bổ sung vỉa hè lát gạch, người đi bộ, cột điện và dây ở Bùi Xá và các cụm làng đồng bằng. Kiểm tra hai đường vòng nối kín và khu mới nạp trước khi ghi nhận DAT, chụp ảnh Chrome cục bộ. Build và 100 bài kiểm thử đạt. |
| 14/12/2026 | 8 và 22 | Cho kéo bản đồ DAT bằng chuột và một ngón tay, nút Về vị trí xe đặt lại góc nhìn. Thêm bốn nhánh vòng, nhà mái dốc kiểu mái ngói và các cảnh ao, giếng, cây đa, cổng làng ở Bùi Xá. Thêm ruộng lúa/ngô ven đoạn đồng bằng và tăng mật độ nhà hai bên đường nhánh khu phố. Bot ô tô vượt xe đạp hoặc xe máy chậm trên đoạn thẳng đủ rộng và thoáng, chờ khi có xe đối diện hoặc gần giao lộ, cầu và đường làng hẹp. Đã thử thao tác kéo bằng chuột và cảm ứng giả lập trên Chrome, chụp cảnh 3D và bản đồ làng. Build và 99 bài kiểm thử đạt, gồm nối đường, khoảng lùi nhà và điều kiện vượt. |
| 14/12/2026 | 8 | Xóa câu giới thiệu ở đầu trang DAT và bỏ tên Bắc Ninh khỏi mô tả khi lái chuyến cũ. Rà toàn bộ văn bản nguồn trong src và build thành công. |
| 14/12/2026 | 8 và 22 | Đưa nút Bắt đầu chạy DAT hoặc Chạy tiếp lên đầu trang, bỏ thẻ Liên tuyến Bắc Ninh. Tuyến Bùi Xá và đường tự sinh nối trong một chuyến. Thêm đường vòng sau xe tại Bùi Xá, kiểm tra cả hai đầu nhập tuyến. Bản đồ lớn mở bằng M hoặc chạm minimap, đóng bằng M hoặc Esc, hiển thị hướng xe, vệt đã đi trong phiên và có chế độ toàn cảnh. Xe, giao thông và đồng hồ mô phỏng tạm dừng khi mở bản đồ. Chrome cục bộ xác nhận nút bắt đầu, thao tác bàn phím, cảm ứng giả lập và giờ mô phỏng tạm dừng. Build và 98 bài kiểm thử đạt. |
| 14/12/2026 | 8 | Gỡ dòng ghi nguồn OpenStreetMap khỏi màn chọn chuyến DAT. Liên kết cho tuyến Bùi Xá – Cầu Gáy nằm trong Cài đặt mô phỏng, mục Nguồn dữ liệu. Kiểm tra trên Chrome cục bộ với RPC mô phỏng và chạy build thành công. |
| 14/12/2026 | 8 và 22 | Chuyến Liên tuyến Bắc Ninh xuất phát ở Bùi Xá, đi theo hình tuyến OpenStreetMap qua QL38, ĐT.281, Cầu Gáy rồi nối thẳng vào khu tự sinh. Tỷ lệ theo chiều dài 1/4, giữ bề rộng làn mô phỏng, có biển địa danh và minimap. Giữ vị trí tương đối của mốc DAT đã lưu và quãng đường ghi nhận 1 km 229 m. Phần Bùi Xá là đoạn dẫn nhập, quãng đường hiển thị trong phiên và chưa có mốc lưu. Kiểm tra nối đường, vào mốc đầu tiên và tiếp tục chuyến cũ bằng test. Chrome cục bộ với RPC mô phỏng xác nhận nút bắt đầu đưa xe tới Bùi Xá và vào D được. Build và 98 test đạt. |
| 14/12/2026 | 8, 17 và 22 | Gộp các lựa chọn DAT và lái khám phá vào Liên tuyến Bắc Ninh, giữ khả năng tiếp tục chuyến đã lưu. Tăng mật độ ngã giao bằng hai dãy phố nối ngang và nhánh vòng nông thôn theo seed. Kiểm tra hai đầu nhánh và tải khu lân cận. Thay biển chữ tự đặt bằng biển W.209 ở nơi có đèn giao thông và W.221a ở đoạn gập ghềnh. Thêm tên đường tham chiếu Ninh Xá và nâng góc Ghế lái DAT 10–12 cm. Build và 97 test đạt. Chrome cục bộ qua RPC mô phỏng đã xác nhận chỉ còn một điểm vào, xe giữ số D khi chạy tiếp sau ghi nhận, và đã chụp góc Ghế lái cùng ảnh toàn cảnh phố. Còn kiểm tra trên Vercel và Supabase thật. |
| 14/12/2026 | 6, 8 và 22 | Áp dụng ý tưởng từ cuộc trò chuyện Tạo PDF hướng dẫn sa hình. DAT Khám phá sinh đường chính, số ngã tư và cách ghép ô phố từ seed, vẫn giữ giới hạn sáu khu đang nạp. Các khu ghép liền về tọa độ, hướng và cao độ. Thêm mặt tiền nhà phố nhiều bảng màu, số tầng, cửa kính, gờ và mái che. Đường trường sinh tuyến khoảng 460 m cho mỗi lượt, có đoạn phù hợp cho bốn hiệu lệnh và đoạn thẳng tấp lề. Cảnh 3D, bản đồ 2D và chấm điểm dùng chung tuyến. Hình học sinh trong trình duyệt. Build và 96 kiểm thử qua, gồm ba seed đường trường đạt 100/100 cho cả B số tự động và số sàn. Chrome kiểm tra sơ đồ trước và sau khi vào thi, chụp nhà mặt phố và mạng đường. DAT hiện sinh tiếp theo hành lang đường chính. Chưa thử chuyến dài nhiều giờ trên điện thoại thật. |
| 14/12/2026 | 8, 16 và 22 | Mở thêm vòng đường qua các dãy phố và nhánh nhựa nối về trục chính ở cao nguyên, đồng bằng. Chế độ Khám phá sinh khu tiếp theo theo seed, giữ tối đa sáu khu đang nạp và dựng lại khu đã đi qua khi quay lại. Chặng DAT đăng ký giữ nguyên các mốc ghi nhận và quãng đường tính điểm. Xe số tự động nhả phanh ở D hoặc R tự bò lên khoảng 9 km/h trên đường bằng. Chrome thử hai số bằng bàn phím. 94 kiểm thử Node và build đã qua. Kiểm thử đã đi qua ba cửa sổ bản đồ và quay lại, xác nhận đường cũ khớp. Chưa lái thử nhiều giờ liên tục hoặc đo hiệu năng trên điện thoại thật. |
| 14/12/2026 | 3, 4 và 9 | Dùng khối nhựa mỏng cho đoạn thẳng và ngã tư. Căn bề rộng trong thân chữ S theo xe chuẩn của hạng đang thi, khoảng 3,98 m cho B và 4,51 m cho C1, với hai đầu nối dần vào đường chung. Mặt nhựa, vạch vàng, bó vỉa và vùng chấm dùng cùng bề rộng. Dốc tiếp tục dùng biên dạng cao độ chung với vật lý xe. Thêm Box3 theo tọa độ bài cho các vùng dừng và ghép xe, giữ ngưỡng và luật chấm hiện có. Chỉnh cụm STOP, cảnh báo và chữ thập đường sắt. Khi mở rộng sân, thanh HUD hiện bài, giờ, điểm và bản đồ thu nhỏ có thể bật tắt. Build và 91 kiểm thử Node đã qua, gồm bot chạy tuyến B và C1. Chrome xác nhận HUD không che chỉ dẫn ở 1366 px và 390 px, chụp lại khu chữ S. Chưa đo thực địa các đoạn nối, chữ Z và khu ghép. [QCVN 15:2026/BCA](https://vanban.bocongan.gov.vn/co-so-du-lieu-van-ban/thong-tu-ban-hanh-quy-chuan-ky-thuat-quoc-gia-ve-trung-tam-sat-hach-lai-xe-co-gioi-duong-bo-1784190875) · [QCVN 41:2024/BGTVT](https://congbao.chinhphu.vn/tai-ve-van-ban-so-51-2024-tt-bgtvt-43387-53152?format=pdf#page=29) |
| 12/12/2026 | 3 | Sửa nút xem bản đồ trên màn chuẩn bị thi sang nền xanh đậm và chữ sáng dễ đọc. Phóng to 2D mở ngay trong phần hướng dẫn, giữ danh sách và nội dung bài trong trang, kèm nút thu gọn, phóng, thu và xem toàn sân. Chrome kiểm tra ở 1366 px và 390 px, gồm nút cuộn đến hướng dẫn, chọn bài qua mốc và danh sách, phóng và thu bản đồ. Build đã qua. |
| 12/12/2026 | 2 và 3 | Trang chủ mở thẳng mục học lý thuyết. Thêm hướng dẫn 11 bài B và 10 bài C1 trên trang Sa hình và màn chuẩn bị thi, dùng ảnh sân hiện có và sơ đồ dựng từ tuyến đang chấm. Bấm số, tên bài hoặc mốc trên bản đồ để đồng bộ ảnh, nội dung và bài đã chọn. Có bản đồ 2D phóng to và nút nghe từng bài. Sân 3D chỉ khởi tạo khi bắt đầu thi. Tải trước các hiệu lệnh chính và ưu tiên âm báo nguy hiểm khi đang thi. Chrome kiểm tra trang chủ, chuyển bài, bản đồ, giọng đọc ở 1366 px và 390 px, cùng bước mở sân 3D trong lượt thử cục bộ. Build và 90 kiểm thử Node đã qua. Recording #166.mp4 dài 362 giây và chỉ có luồng hình. Cần bản gốc có tiếng hoặc tệp hiệu lệnh để thay giọng đang dùng. |
| 12/12/2026 | 3, 8, 11, 16, 19 và 22 | Giữ Space qua cả ba thao tác hạ phanh tay, nổ máy và vào D. Giảm gia tốc và tốc độ đánh lái khi dùng phím hoặc vô lăng kéo. Sa hình hiện và phát đúng câu “Dừng xe quá vị trí” khi ghi nhận dừng quá vạch. DAT có cầu qua sông, đoạn gập ghềnh ở cao nguyên, đường làng có cổng và đoạn lên đê ở đồng bằng. Dải đường mòn hạ dưới lớp nhựa tại miệng nối. Xe đối đầu né phải khi còn chỗ và chờ khi vướng, hai xe có chuyển động dội ra theo hướng va chạm. Bản đồ nhỏ trong khung lái dùng lớp mặt đường dựng sẵn. 90 kiểm thử Node và build đã qua. Chrome kiểm tra thao tác Space → F → I → D ở Lái tự do và DAT, hiển thị bản đồ nhỏ, xem cảnh cầu qua sông và cổng làng. Đã chụp tổng thể sân từ trên cao và góc chéo 3D. Còn lái tay trọn vòng sa hình và qua đủ cảnh DAT trên thiết bị thật. |
| 12/12/2026 | 3 và 4 | Triển khai sơ đồ đã duyệt. Hai làn chữ S dùng chung trục tiếp cận phía trên, có đầu đảo bo tròn và lối ra nhập đường thẳng tới ngã tư. Vòng ghép dọc và tuyến tăng tốc dùng chung mặt đường hai chiều ở cạnh trên và cạnh trái. Thu bề rộng toàn đoạn vào ghép dọc từ khoảng 14,6 m xuống 9,85 m theo tỷ lệ sân B, giữ bố trí ba ô và đưa chữ B, B, C1 ra ngoài cửa. Đồng bộ cách bot đánh lái và vùng va chạm theo bề rộng mới. Ghép ngang dùng cùng nhựa mặt đường, bỏ số ô và vạch trắng nét đứt, giữ chữ B, mũi tên và vạch vàng miệng ô. Bài tăng tốc dùng mốc 20 km/h cho biển, chữ sơn và chấm điểm. Vạch giữa nối từ trắng sang vàng, chạc Y đặt ở trục nối đường trên, tránh cửa chữ S. Bó vỉa dùng dải đỏ–trắng cùng chiều dài và cắt theo hình học ở điểm nối. Build và 86 kiểm thử đã qua, gồm bot hoàn thành cả tuyến B và C1. Chrome cục bộ chụp lại bốn khu. Chưa lái tay toàn vòng bản này. |
| 12/12/2026 | 3 và 4 | Đối chiếu bản ghi 165 dài 5 phút 18 giây. Xe trong video ra khỏi chữ S khoảng 02:08, đi thẳng đến vạch dừng ngã tư khoảng 02:16. Đã tách nhánh ra chữ S B và C1, thêm đoạn nhập làn và đoạn thẳng trước ngã tư, kẻ vạch giữa vàng theo đoạn và giữ vạch dừng trắng sát lối sang đường. Đặt xe xuất phát trong làn phải, nối bó vỉa và vạch mép sau dốc, dịch vệt bánh và vùng chấm về phía phải, làm chữ Z hạng C1 cùng thứ tự góc vuông với hạng B. Chỉnh vị trí, góc nghiêng và độ mở camera sa hình. Chrome cục bộ chụp các đoạn và hai góc máy. Build và 86 kiểm thử qua, gồm bot chạy toàn tuyến B, C1. Chưa lái tay toàn vòng trên bản sửa. |
| 12/12/2026 | 3 và 4 | Đối chiếu bản ghi chạy tự do dài 4 phút 39 giây. Ở 01:45–01:52 xe vào B1 và thấy ô lùi nhô bên trái, C1 sát bên phải nhưng mở về đường đối diện. Khoảng 02:27 xe quay ra đúng cửa B1. Đã đặt lại hình học hai sân căn, chuyển ô lùi dọc sang trái theo hướng vào, đồng bộ va chạm, chấm lùi và hướng đánh lái của bot. Giữ B2 phía ngoài cùng vòng và mỗi nhánh dùng chung một miệng vào ra. Chrome cục bộ chụp bản mới từ trên cao và góc chéo. Build và 86 kiểm thử Node đã qua. Chưa chạy tay trên bản sửa này. |
| 12/12/2026 | 3 và 4 | Xếp hai ô B trong cùng vòng ghép dọc. Từ ngã tư gặp B1 trước, sau đó đến B2 ở cạnh trái và C1 ở cạnh trên. Mỗi nhánh có sân căn và một miệng chung cho xe vào rồi quay ra. Bài ghép dọc kết thúc khi cả thân xe đã đi qua miệng nhánh theo hướng ra. Đã sửa tuyến bot theo cách quay đầu này và dời hai biển đỗ khỏi vùng xe chạy. Build và 86 kiểm thử Node đã qua, gồm hướng vào và hướng ra đối nhau tại cùng vị trí, cùng các lượt bot B và C1. Chrome cục bộ chụp lại riêng cụm ghép dọc. Chưa lái tay trọn vòng với bản này. |
| 12/12/2026 | 3 và 4 | Chuyển lối vào ghép dọc B1 đến nhánh rẽ phải đầu tiên sau lượt qua ngã tư từ chữ S. C1 vào từ nhánh tiếp theo. B2 giữ ô riêng ở phía ngoài vòng. Chrome cục bộ chụp cận cảnh khu ghép dọc. Build và 86 kiểm thử Node đã qua, gồm kiểm tra tuyến từ ngã tư nối thẳng đến lối vào B1 và bot chạy đủ tuyến B, C1. Chưa lái tay trọn vòng với bản này. |
| 12/12/2026 | 3 và 4 | Tách ghép dọc thành hai ô B và một ô C1 ở ba nhánh riêng. Bỏ ô C cũ, dãy ô ghép dọc liền nhau và vạch trắng ngang lối ra khu ghép. Giữ vạch vàng vào khu ghép và trong ô. Lùi bốn vạch đi bộ khỏi tâm ngã tư, đặt vạch trắng sát phía tiếp cận và dùng cùng vị trí khi chấm đèn. Ba hướng có vạch vàng kéo hết bề rộng, hướng về đích đã bỏ vạch vàng. Chrome cục bộ đã chụp toàn sân từ trên cao, góc 3D và hai ảnh cận cảnh. Build và 86 kiểm thử Node đã qua, gồm bot chạy hết B và C1 và chờ khi ô ghép đang có xe. Chưa lái tay trọn vòng với bản này. |
| 12/12/2026 | 3 | Ghi video hướng dẫn trọn vòng B bằng Xforce trên Chrome cục bộ. Bộ điều khiển tự động chạy đủ 11 bài và đạt 100/100 trong 6 phút 34 giây mô phỏng. Video 1280 × 720 tua 8 lần, có phụ đề từng bài. Đã mở file trong Chrome và tua đến giữa vòng và đoạn kết. |
| 12/12/2026 | 3 | Vạch trắng KẾT THÚC dài 7,3 m, ngang gần sát hai mép mặt đường tại mốc chấm điểm. Bỏ vạch vàng ngang ở hướng rẽ về đích. Sửa thứ tự vẽ nền và các dải nhựa để bỏ vệt đen ở mối nối. Kiểm tra cảnh trực tiếp trên Chrome tại chữ S, ghép dọc, ngã tư và vạch đích. |
| 12/12/2026 | 3 | Làm lại mép đường sa hình. Hai nhánh vệt bánh B/C1 có miệng bo tròn, nhãn ở đầu làn, vạch mép trắng liền và vạch vàng phủ bề rộng nhánh. Đoạn từ dốc đến gần chỗ rẽ có vạch phân làn. Chữ Z dùng góc vuông cho mặt đường và bó vỉa. Bỏ bảng tên và bảng hỗ trợ trên sân. Biển người đi bộ W.224 nằm bên phải, tam giác vàng viền đỏ. Vạch vàng bài người đi bộ và bài dốc kéo hết hai làn. [QCVN 41:2024/BGTVT, mục C.24](https://tuanthuluat.vn/document/6684/download-file#page=108) |
| 12/12/2026 | 3 | Sửa đường dẫn chữ S thành đoạn chung đi thẳng sau ngã tư, rẽ riêng vào hai làn B và C1. Nhãn và vạch vàng nằm trên từng làn chữ S. Tách dãy ô ghép dọc B/C1 và làm liền sân căn, ô lùi, bó vỉa và vạch mép. Ngã tư có vạch vàng trên làn vào, bỏ vạch ngang vàng ở nhánh về đích, nối lại bó vỉa góc giao lộ. Chrome cục bộ đã đối chiếu cảnh 3D, kiểm tra bề rộng và chụp ảnh các khu vừa sửa. Kiểm thử bot chạy hết tuyến B và C1 trong bộ 87 kiểm thử Node. Build đã qua. |
| 12/12/2026 | 16 và 19 | Bỏ mũi tên xuống khỏi điều khiển xe và hướng dẫn. Giảm tốc độ đánh lái tối đa khoảng 16–17% khi dùng phím hoặc vô lăng cảm ứng. Góc Sau xe trên sân cao và gần hơn. Góc Từ trên xoay theo hướng đầu xe với góc nhìn chếch nhẹ về phía trước. Ga và phanh có thanh lực dọc. Sa hình hiển thị mức giữ nút, DAT hiển thị mức lực đang mô phỏng. Thêm nút tròn START/STOP với đèn xanh báo máy chạy. Chrome xác nhận giữ Space nổ máy và vào R, thử S, thử ga, phanh và bật/tắt máy bằng cảm ứng ở khung 390 px. Còn kiểm tra trên điện thoại thật. |
| 12/12/2026 | 3 | Chạy trọn 11 bài B bằng Xforce và 10 bài C1 bằng xe tải số sàn trên Chrome cục bộ với bộ điều khiển tự động dùng cùng vật lý và luật chấm điểm. Hai hạng cùng đạt 100/100, lần lượt mất 6 phút 34 giây và 9 phút 14 giây theo đồng hồ mô phỏng. Chụp 27 ảnh từ sân 3D, gồm các bài và góc bổ sung ở chữ Z, nhánh rẽ đường sắt và hướng rẽ phải về đích. Sửa hướng nhánh mũi tên ở ô ghép ngang và dời cây ra khỏi làn chữ S C1. Đã chụp lại sau khi sửa. Build và 87 kiểm thử Node đều qua. Còn lái tay trọn tuyến và kiểm tra trên điện thoại thật. |
| 12/12/2026 | 3 và 16 | Kẻ lại vạch xuất phát, qua đường cho người đi bộ, dừng ngang dốc, vệt bánh và chữ Z, bốn lượt qua ngã tư, chữ S, ghép dọc và ghép ngang. Tách tuyến chấm điểm C1 tại vệt bánh, chữ Z, chữ S và ghép dọc. Thêm biển hiệu lệnh đi thẳng, rẽ trái tới đường sắt và rẽ phải về đích. Bổ sung vạch dừng, ray và biển cảnh báo đường sắt, biển bắt đầu tăng tốc và mốc theo hạng (B 24 km/h, C1 20 km/h), vạch và ký hiệu ô ghép ngang B, vạch đích ngang đường và bãi đỗ P1–P5 sau vạch. Đèn phanh sau bật khi đạp phanh chân. Chrome cục bộ kiểm tra cảnh 3D B và C1, vạch và biển bắt buộc, cùng đèn phanh Xforce khi giữ và nhả Space, mũi tên xuống và nút chạm ở 390 px. Build và 87 kiểm thử Node đã qua, gồm các bot chạy hết tuyến B và C1. Còn lái tay trọn tuyến và thử trên điện thoại thật. |
| 12/12/2026 | 16 và 23 | Đồng bộ phần tô thanh côn với hành trình côn thực tế. Giữ phím C hoặc nút côn thì thanh đầy ở 100%, nhả về mức đã đặt bằng thanh kéo. Trên mobile, nút Côn có vạch báo mức đạp. Chrome đã thử giữ C từ mức đặt 35% đến 100% rồi nhả về 35% ở Lái tự do, và chạm giữ côn đến 100% trong chuyến giao hàng C1 trên màn dọc 390 px. Build và 86 kiểm thử đều qua. |
| 12/12/2026 | 23 | Người dùng xác nhận đã chạy migration 202612120008 trên Supabase thật. Đã mở Chạy DAT trên Chrome tại Vercel và đối chiếu mã JavaScript đang phục vụ. Bản công khai còn dùng gói DAT cũ, chưa có nút nhận chuyến C1 hoặc nhật ký giao hàng. Mã tính năng vẫn có thay đổi chưa commit trong repo. Còn đưa bản có tính năng lên Vercel, chạy một chuyến bằng tài khoản thử, tải lại trang và xác nhận đúng một phiếu. |
| 12/12/2026 | 23 | Thêm ô tô và xe máy chạy hai chiều trên tuyến giao hàng C1. Xe lưu thông đi theo đường tiếp tục qua ngã rẽ chợ, giữ sân lùi trống. Thêm nhật ký giao hàng với ngày, thời lượng, điểm và chi tiết từng mục. PostgreSQL cục bộ kiểm tra quyền theo tài khoản, cách tính điểm và gửi trùng giữ nguyên phiếu đầu. Chrome kết nối tới PostgreSQL cục bộ qua API kiểm thử, chạy chuyến 100/100 bằng bộ điều khiển kiểm thử, mô phỏng mất phản hồi lúc lưu và tải lại trang. Nhật ký vẫn hiện đúng một phiếu và mở được chi tiết. Build và 86 kiểm thử qua. Còn áp dụng migration mới lên Supabase thật. [Migration phiếu giao hàng](supabase/migrations/202612120008_c1_delivery_results.sql) |
| 12/12/2026 | 23 | Thêm nhiệm vụ giao hàng C1 từ kho ra chợ ven sông trong DAT. GPS hướng dẫn phải, trái, tiến tới vạch căn và lùi vào ô giao hàng. Có phiếu 100 điểm và chi tiết từng lỗi. Chrome kiểm tra nổ máy và vào số bằng bàn phím, hoàn thành tuyến bằng bộ điều khiển kiểm thử dùng vật lý thật, hiện phiếu 100/100, thoát về danh sách và GPS ở khung dọc 390 px. Kiểm thử Node chặn đi tắt, chặn xác nhận ngoài ô và kiểm tra cách tính điểm lỗi. Build và 86 kiểm thử đều qua. Còn lưu kết quả, thêm giao thông và thử trên điện thoại thật. |
| 12/12/2026 | 8 và 19 | Đồng bộ ô chọn trong ba tab Cài đặt mô phỏng, ô chọn xe sát hạch và xe DAT. Ô cao tối thiểu 46 px, chữ 16 px, có mũi tên và viền khi dùng bàn phím. Nhãn Xe sát hạch nằm trên ô chọn. Ô Nội dung tem dùng cùng kiểu viền. Chrome đã kiểm tra kích thước, bố cục và đổi lựa chọn ở 1280, 390 và 320 px. Build đã qua. |
| 12/12/2026 | 8, 16 và 22 | Mở Khám phá liên vùng trong DAT với xe tải C1, Volvo FH 460 container và các xe con. Ba seed mẫu sinh tuyến từ 3 km 696 m đến 4 km 51 m, mỗi mẫu có 38 biển báo. Thêm biển tốc độ, cảnh báo dốc và người đi bộ. Gom vạch kẻ bằng instancing và tải cảnh ven đường gần xe. Xe số tự động bò tới 9 km/h ở R khi nhả cả hai phanh. Kiểm tra Chrome cho Volvo lùi đạt 9 km/h, C1 nổ máy và chạy ở khung mobile giả lập 390 px. Phiên khám phá không gọi RPC cộng km. Có kiểm thử giữ tốc độ bò ở D và R, nối nhánh và giữ nguyên tuyến tích lũy DAT. Còn kiểm tra FPS trên điện thoại thật và làm khớp nối rơ-moóc. |
| 11/12/2026 | 8 và 16 | Người dùng xác nhận bản cập nhật giao diện chọn hộp số DAT và thao tác lái đạt yêu cầu. Trạng thái triển khai migration 202612110007 trên Supabase thật vẫn chờ xác nhận riêng. |
| 11/12/2026 | 8 và 16 | Căn hai nút hộp số DAT bằng nhau và giữ ô chọn xe cố định chiều rộng. Chỉ hiện nút chạy ở chặng có thể mở. Thêm đổi hộp số từ màn lái và trong Cài đặt trên điện thoại, giữ chuyến cũ ở mốc Supabase gần nhất. Sửa thời điểm đăng ký phím và giữ trạng thái phanh DAT khi đăng ký lại. Chrome với RPC giả lập đã kiểm tra màn máy tính và điện thoại 390 px, gồm đổi sang số sàn rồi về chuyến số tự động và thông báo khi Supabase còn bản cũ. Đã giữ Space từ nổ máy bằng I đến vào D ở DAT, Lái tự do, Sa hình và Đường trường. Xe tự động bò tới 9 km/h trên đường bằng khi ở D và nhả hai phanh, có kiểm thử cả hai kiểu mô phỏng bàn đạp. Build và 83 kiểm thử Node đã qua. Còn áp dụng migration 202612110007 và xác nhận đổi hộp số trên Supabase thật. |
| 11/12/2026 | 8 | Sửa luồng chọn xe DAT lúc đang có chuyến. Kiểm tra PostgreSQL cục bộ xác nhận đổi xe giữ mốc, mở chuyến độc lập theo hộp số và chỉ cộng km một lần. Chrome với RPC giả lập đã thử đổi sang GLC, mở chuyến số sàn và quay lại chuyến số tự động. Còn áp dụng migration 202612110007 lên Supabase thật. |
| 11/12/2026 | 17 và 21 | Đưa Mitsubishi Xforce Ultimate lên đầu danh sách Xem xe, dùng cùng ngoại thất, cabin và cần số với bản lái. Bổ sung sàn, ốp cửa và khu vực bệ giữa trong cabin, chỉnh ánh sáng phòng xem. Chrome đã mở bốn góc của cả bảy mẫu và chụp 28 ảnh mô hình. Build và 82 kiểm thử Node đã qua. |
| 11/12/2026 | 9 và 16 | Sửa vô lăng mobile cộng góc qua nhiều vòng. Chrome giả lập 390×844 đã thử giữ ga, xoay đến hết phải, đảo tới hết trái và nhả cho vô lăng trả giữa. Còn đối chiếu cảm giác trên điện thoại thật. |
| 11/12/2026 | 5 và 21 | Sửa dáng SUV GLC X254 và dựng thêm chi tiết cabin BMW, Mercedes, VF 3 và VF 5 theo ảnh người dùng. Bỏ VF e34, thêm VF 3 và dùng VF 5 cho mã DAT xe điện có sẵn. Chrome đã chạy thử GLC, VF 3 và VF 5 trong Lái tự do, kiểm tra bộ xem xe ở 390 px và chụp 24 góc. Build và 82 kiểm thử Node đã qua. |
| 11/12/2026 | 5, 17 và 21 | Nâng cấp bệ giữa và ốp khoang lái BMW/Mercedes. Thêm chuyển động cần số theo từng mẫu và hai xe Xanh SM VF e34, VF 5. Rút Sedan bạc và Hatchback đỏ khỏi danh mục chọn mới và giao thông DAT, giữ mã để tiếp tục chuyến cũ. Chrome giả lập mobile đã thử P/R/N/D trong Khoang lái của BMW, Mercedes và hai VinFast. Đã thử cần Isuzu và Volvo trong Xem xe và chụp ảnh bản dựng mới. Build và 81 kiểm thử Node đều qua. Còn xem trên điện thoại thật. |
| 11/12/2026 | 9 và 17 | Thêm chuyển động cần số Xforce và đèn chỉ số cạnh P/R/N/D. Dời góc Khoang lái trên màn dọc để thấy tay nắm cần số. Chrome giả lập 390×844 đã thử giữ phanh và chạm đổi P → R → N → D → P, xác nhận cần đi qua các vị trí trung gian và tay nắm nằm trong khung. Thử chọn D khi chưa giữ phanh, xe vẫn ở P và cần số đứng yên. Build và 78 kiểm thử Node đều qua. Còn xem trên điện thoại thật. |
| 11/12/2026 | 9 và 19 | Căn ô chọn góc nhìn trên màn lái mobile cao 44 px, ngang hàng với nút Cài đặt và nút toàn màn hình. Chrome giả lập trong Lái tự do đã đo cả ba nút ở 390×844, 320×568 và 568×320, đồng thời kiểm tra đổi sang góc Từ trên. Build đã qua. Còn xem lại trên Safari iPhone thật. |
| 11/12/2026 | 9 và 16 | Ưu tiên sửa xi nhan và cảnh báo trên điện thoại. Nút nhận một lần khi chạm xuống. Bỏ qua click chuột tương thích đến sau lần chạm, kể cả khi trình duyệt báo sự kiện là chuột hoặc thiếu thông tin thiết bị. Chrome giả lập dọc đã thử ba nút qua nhiều nhịp, chạm lại để tắt, giữ phanh bằng ngón khác, click chuột và dùng Enter trên desktop. Còn xác nhận trên Safari iPhone thật. |
| 11/12/2026 | 21 | Dựng bốn xe và cabin. Thêm mục Xem xe 3D và chụp 12 góc từ Chrome. Đã thử giao diện ở 390 px. Chrome đã chọn BMW và Mercedes trong Lái tự do, mở Khoang lái, nổ máy, vào D và tăng tốc. Build và 78 kiểm thử Node đều qua. Volvo hiện dùng để xem mô hình. |
| 11/12/2026 | 20 | Ghi phạm vi móp và trầy xe cho toàn bộ mẫu xe DAT. Đã rà lại mục lộ trình và tiêu chí kiểm tra trong tài liệu. Chờ phase ưu tiên tiếp theo hoàn thành rồi mới triển khai. |
| 11/12/2026 | 8, 11–13 | Sửa kẹt xe trong DAT bằng cách cho phép chuyển động thoát khỏi vùng tiếp xúc và chặn xe bot tiến lấn vào thân xe người chơi. Va chạm mạnh làm xe người chơi bật lại nhẹ, với độ rung theo tốc độ va chạm. Xe đạp và xe máy ngã, người lái tách khỏi xe và trượt theo quỹ đạo riêng. Va quệt ở tốc độ thấp giữ người lái trên xe. Chrome đã kiểm tra cảnh 3D xe đạp và người lái ngã ở hai vị trí riêng trên đường DAT thử nghiệm. Build và 78 kiểm thử Node đều qua, gồm tái hiện lỗi kẹt, vào R lùi ra và so sánh va chạm nhẹ với mạnh. Còn đối chiếu cảm giác rung trên điện thoại thật. [Tài liệu va chạm Box2D](https://box2d.org/documentation/md_simulation.html) |
| 11/12/2026 | 9, 16 và 19 | Xi nhan trái, phải và đèn cảnh báo nhận ngay khi chạm xuống. Thả ngón chỉ kết thúc thao tác chạm, mỗi lần chạm tiếp đổi trạng thái đúng một lần. Chặn chọn chữ và menu Sao chép trên nút lái, kể cả khi giữ ga hoặc phanh. Chrome giả lập màn dọc đã thử chạm nhanh từng nút đèn, chạm cảnh báo bằng ngón thứ hai khi vẫn giữ phanh và giữ phanh 750 ms. Đã kiểm tra lại nút xi nhan bằng chuột trên desktop. Build và 75 kiểm thử Node đều qua. Đã gỡ trang kiểm thử tạm. Còn đối chiếu menu giữ chạm trên Safari iPhone thật. |
| 11/12/2026 | 9 và 19 | Bỏ điều kiện xoay ngang và bỏ tạm dừng lượt thi theo hướng cầm máy. Trên mobile, đưa vô lăng, tín hiệu, cụm số thu gọn và bàn đạp lên khung lái. Phanh tay hiện Hạ khi đang kéo và Kéo khi đã hạ. Vô lăng cảm ứng có vùng chết nhỏ và tăng góc từ từ theo hướng kéo. Desktop dùng bộ nút đầy đủ. Chrome giả lập đã mở lượt đường trường dọc, xem chặng DAT mẫu dọc và thử giữ ga khi kéo vô lăng sang cả hai hướng trong Lái tự do ở 390×844. Đã kiểm tra bố cục 320×568 và 568×320, nút Hạ/Kéo, số D và vô lăng trả giữa sau khi nhấc ngón. Chrome desktop đã xem góc Trước xe của Xforce và thấy hai đèn hổ phách nháy cùng lúc. Build và 75 kiểm thử Node đều qua. Đã gỡ trang kiểm thử tạm. Còn đối chiếu cảm giác kéo trên điện thoại thật. |
| 11/12/2026 | 9 và 17 | Kiểm tra Chrome giả lập điện thoại từ 427×952 sang 952×427. Đường trường khóa nút bắt đầu khi dọc và mở khi ngang. Trong Lái tự do với tùy chọn Nút trái và phải, giữ ga bằng một ngón và bấm lần lượt trái, phải bằng ngón còn lại. Cả hai nút nhận đồng thời, nhả ngón đánh lái vẫn giữ ga và vô lăng trả dần về giữa. Góc vô lăng lấy mẫu lúc mới bấm khoảng 6–7°, khi giữ tăng lên khoảng 180°. Hủy cử chỉ nhả ga. Sửa nút nổ máy và phanh tay lấy thao tác từ điểm chạm để dùng được khi một ngón khác đang giữ phanh. Đã thử nổ máy, vào D và hạ phanh tay trong cùng thao tác hai ngón. Còn kiểm tra Safari iOS và Chrome Android trên máy thật. |
| 11/12/2026 | 18 | Dựng ngoại thất Xforce Ultimate màu đen ánh xám từ sáu ảnh. Thêm mặt ca-lăng lưới, ốp bạc, LED và xi nhan màu hổ phách ở đầu xe. Dựng hốc bánh, mâm hợp kim hai tông, ô kính, nẹp cửa, đèn hậu gập góc và cánh gió. Giữ kích thước, vị trí trục bánh và mô phỏng lái của mẫu Xforce. Đã xem đầu, hông, đuôi và xi nhan trên Chrome, rồi mở góc Sau xe trong game. Build và 74 kiểm thử Node đều qua. Đã gỡ trang kiểm thử tạm. |
| 11/12/2026 | 17 | Dựng chi tiết khoang lái Xforce và dùng chung giữa sa hình, đường trường và DAT. Làm mượt tốc độ đổi góc bánh khi dùng phím mũi tên hoặc nút trái/phải. Chrome đã kiểm tra Ghế lái và Khoang lái trên Lái tự do, thử nổ máy, vào D, hạ phanh tay, bật xi nhan và đánh lái ngắn. Đã xem độ rõ của vô lăng và đồng hồ ở Hoàng hôn và Ban đêm. Build và 74 kiểm thử Node đã qua, gồm bấm nhanh, giữ hết lái, trả lái, tắt tự trả lái và điều khiển theo góc. Còn kiểm tra hiệu năng và thao tác cảm ứng trên điện thoại thật. |
| 11/12/2026 | 16–17 | Dùng chung gương, góc nhìn, vô lăng, chân ga, phanh, côn và cụm số cho sa hình, đường trường và DAT. Đánh lái bằng mũi tên, P/R/N/D dùng trực tiếp trên số tự động, 1/2 bật xi nhan trái/phải, Shift+1/Shift+2 vào số 1/2 trên xe số sàn. Thêm máy ON/OFF với chấm xanh, phanh tay kéo sẵn và hướng dẫn khi thao tác sai. Ngã tư lượt 3 hướng về đường sắt và lượt 4 hướng về đích trừ 5 điểm nếu thiếu hoặc bật sai xi nhan. Hai lượt đi thẳng không bị tính lỗi này. Chrome đã thử lái tự do, mở đường trường và chạy ngắn trên chặng DAT mẫu, kiểm tra máy, phanh tay, số và xi nhan. Build và 73 kiểm thử Node đã qua. Khoang lái Xforce chi tiết theo sáu ảnh đã được ghi vào phase kế tiếp. |
| 11/12/2026 | 14–15 | Thêm lối Hồ sơ học B số sàn trong Chạy DAT. Supabase xác nhận 710 km số tự động và kiểm tra kết quả đủ ba phần trên cùng loại hộp số. Hồ sơ chỉ tạo một lần theo tài khoản. Thêm luồng bổ sung cho người có kết quả B cũ gồm hai hộp số. Đủ 810 km số sàn thì mở kỳ sát hạch riêng, cố định xe số sàn cho sa hình và đường trường và lưu phiếu kết quả mô phỏng. Đã áp dụng migration 202612110006. Kiểm tra SQL với dữ liệu mẫu đã hoàn tác xác nhận dưới ngưỡng bị chặn, đủ ngưỡng tạo một hồ sơ và tài khoản khác không xem được. Chrome kiểm tra lối từ DAT và mở trực tiếp sa hình khi tài khoản chưa đủ km vẫn về hồ sơ. Build và 70 kiểm thử Node đã qua, gồm tách kết quả hai luồng và mở lần lượt ba phần. Còn chạy trọn kỳ B số sàn trên một tài khoản đã đủ mốc DAT. |
| 11/12/2026 | 10–13 | Triển khai theo thứ tự đồng hồ và thời tiết, ô tô, xe máy, xe đạp và nhân vật. Đồng hồ góc phải hiển thị ngày giờ Việt Nam mô phỏng, mỗi giây lái tương ứng 90 giây mô phỏng. Ánh sáng đổi theo buổi và có đèn đường, đèn đầu xe ban đêm. Chọn được nắng, mưa hoặc tuyết trong lúc lái. Giao thông DAT có 9 nhóm ô tô, 4 nhóm xe máy và 4 nhóm xe đạp, sinh theo mã chuyến. Chân và tay quay xe đạp chuyển động đồng bộ với bàn đạp. Người đi bộ có trang phục và hình dáng đa dạng hơn, đánh tay và bước chân theo chuyển động thực. Chrome đã xem nắng, mưa, tuyết phủ, bốn buổi trong ngày và đổi ngày lúc 00:00. Trên cùng tuyến thử, ghi nhận 26 xe và 6 người ban ngày, 9 xe và 3 người ban đêm. Đã xác minh hoạt ảnh bàn đạp và gỡ trang kiểm thử tạm. Build và 68 kiểm thử Node đã qua. Còn đo hiệu năng giao thông và mưa tuyết trên điện thoại thật. |
| 11/12/2026 | 6 và 8 | Nối tuyến đi chơi từ phố trung tâm qua núi, ruộng bậc thang và đồng bằng đến phố ven sông. Bỏ biển Chặng DAT và giữ biển chỉ đường. Các đường mòn nối lại tuyến chính. Thêm ô tô hai chiều biết giữ khoảng cách và dừng đèn đỏ, vỉa hè, người đi bộ né vật cản và chờ khi có xe chắn lối qua đường. Người đi bộ chỉ băng qua trong pha đèn xe đỏ. Bổ sung phản hồi rung khi leo vỉa hè hoặc va vật cản ở DAT và đường trường. Chrome đã xem giao lộ ở hai pha, ô tô lưu thông, phố đến, đồng bằng và ruộng bậc thang, rồi lái lên bó vỉa để kiểm tra sự kiện rung. Build và 65 kiểm thử Node đã qua, gồm chạy hết hai bản đồ sinh theo hai mã chuyến, đi hết các đường mòn, né chân cột, xe dừng đèn đỏ và người chờ khi có xe chắn. Đã gỡ trang kiểm thử tạm. |
| 11/12/2026 | 8 và 9 | Xe DAT vào chặng hoặc chạy tiếp với máy tắt và phanh tay đã kéo. Nổ máy cần phanh chân, xe số sàn cần thêm côn và số N. Xe tự động cần phanh chân và dừng hẳn để rời P hoặc đổi D ↔ R. Khi đang nổ máy, HUD có chấm xanh. Giữ ga hoặc phanh tăng lực theo thời gian. Xe có quán tính khi nhả ga, trôi theo độ dốc và vẫn có thể trôi ở N khi nhả cả hai phanh. Điện thoại phải xoay ngang mới mở chuyến. Xoay dọc giữa chuyến thì tạm dừng xe. Chrome đã thử nổ máy hai hộp số, khóa số, chấm xanh, lực bàn đạp, trôi dốc ở N, phanh tay và xoay dọc/ngang giả lập. Build và 59 kiểm thử Node đã qua, gồm trôi lùi trên dốc lên, tiếp tục lăn khi xuống dốc và giữ xe bằng phanh. Còn kiểm tra cảm ứng đa điểm trên điện thoại thật. Đã gỡ trang kiểm thử tạm. [Hướng dẫn Xforce](https://microsite.mitsubishi-motors.co.id/owner-manual/media/file/originals/post/2025/02/19/owners-manual-xforce-24my-updated-190225.pdf#page=175) [Hướng dẫn khởi động xe số sàn Hyundai](https://ownersmanual.hyundai.com/full_webhelp/NX4/2025/en_GN/ida8191cb0895.html) |
| 11/12/2026 | 8 | Dùng cùng dữ liệu dựng hình và va chạm cho nhà, cột đèn, thân cây, chân biển báo và lan can trên ba chặng DAT và liên tuyến. Xe dừng ở mép vật cản, rung khi chạm và hiện tên vật cản trong khung lái. Giữ ga khi đang tì không rung lặp. Đã thử trong Chrome bằng mô phỏng DAT đặt xe gần nhà, cột đèn và lan can. Xe dừng ở 0 km/h và hiện cảnh báo. Thử lùi khỏi nhà và cột đèn đều được. Đã gỡ trang kiểm thử tạm. Build và 55 kiểm thử Node đã qua, gồm va chạm với cả năm loại vật cản, lùi ra và hoàn thành các chặng DAT. |
| 11/12/2026 | 7 | Thêm ảnh hồ sơ Google ở thanh điều hướng và hộp tài khoản. Tài khoản email và tài khoản Google thiếu ảnh hoặc tải ảnh lỗi có avatar tròn nền xám xanh với chân dung trắng. Chrome đã tải được ảnh thật từ phiên Google hiện có ở cả hai vị trí và kiểm tra ba trường hợp thay thế bằng dữ liệu mẫu. Build và 54 kiểm thử Node đã qua. |
| 11/12/2026 | 8 | Nối ba khu thành một mặt đường liên tục, giữ giao lộ, dốc, đường mòn và cao tốc. Thêm Lưu và dừng, Chạy tiếp từ mốc Supabase gần nhất theo cụm 20 m. Supabase xác nhận mốc theo thứ tự và ấn định số mét từ danh mục tuyến. Các chuyến thử cũ vẫn có trong nhật ký với định dạng như 1 km 195 m. Đã chạy migration 202612110005 trên Supabase và kiểm tra từ Chrome rằng tải lại trang khôi phục đúng mốc 160 m. Kiểm tra SQL đã xác nhận chuyến mở được dùng lại, mốc đến sai thứ tự bị từ chối và tài khoản khác không đọc hoặc lưu được chuyến. Chrome chạy hết liên tuyến bằng Xforce tự động, rồi chạy 361 m đô thị bằng xe số sàn với bộ điều khiển kiểm thử qua mô hình lái. Sau khi tải lại, hai mốc lần lượt hiện 1 km 229 m / 710 km và 361 m / 810 km. Gửi lại mốc cuối giữ nguyên tổng và số chuyến. Vai trò đăng nhập không có quyền ghi trực tiếp vào bảng DAT. Đã gỡ bộ điều khiển tạm. Build và 54 kiểm thử Node đã qua, gồm chạy liên tuyến bằng cả hai hộp số. Hồ sơ nâng hạng và kiểm tra thực tế khi đạt đủ mốc tích lũy làm sau. |
| 11/12/2026 | 8 | Chạy đủ ba chặng DAT trong Chrome bằng bộ điều khiển kiểm thử và mô hình lái thật. Chặng đô thị ghi 361 m, cao nguyên ghi 407 m và đồng bằng ghi 427 m. Ở cao nguyên, xe chạy khoảng 20 m sâu vào đường mòn rồi lùi về tuyến chính, mất khoảng 63 m di chuyển cho cả thao tác rẽ và quay lại. Tiến độ không tăng khi ở ngoài tuyến và chuyến vẫn chỉ ghi 407 m. Nhật ký của tài khoản tăng từ 0 lên 1,195 km. Đọc trực tiếp Supabase theo mã ba chuyến xác nhận đúng ba bản ghi, tổng 1.195 m. Mở lại trang vẫn hiện đủ ba chuyến. Đã gỡ công cụ kiểm thử tạm. Hạn mức 710/810 km chưa mở. |
| 11/12/2026 | 8 | Tăng tương phản cho ba nút góc nhìn và cụm điều khiển DAT. Các nút cao tối thiểu 44 px, có chỉ báo góc đang chọn và viền khi dùng bàn phím. Bổ sung nhãn phím và khung hướng dẫn, làm rõ thông báo lỗi thao tác. Chrome đã thử cả ba góc, chọn số, bật tắt phanh tay và chạy một đoạn. Đo tương phản chữ của nút góc nhìn từ 9,66:1 đến 10,50:1. Dời các khối núi khỏi đường chính và hai đường mòn cao nguyên, dùng cùng vị trí cho hình dựng và va chạm. Kiểm thử xác nhận xe chạy hết hai đường mòn, dừng khi chạm sườn núi và lùi ra được. Build và 52 kiểm thử Node đều qua. |
| 11/12/2026 | 8 | Thêm mục Chạy DAT cho xe hạng B số tự động và số sàn. Ba tuyến thử gồm đô thị 361 m có giao lộ, vạch đi bộ và đoạn nhập cao tốc, cao nguyên 407 m có nhiều cua, dốc lên xuống và đường mòn, đồng bằng 427 m có ruộng, kênh, đường làng và đoạn cao tốc. Xe có thể rẽ vào nhánh và quay lại. Chỉ ghi quãng đường của tuyến chính khi đã qua đủ các mốc theo thứ tự. Mỗi chuyến hoàn thành lưu tuyến, xe, quãng đường và thời gian bằng kho tiến độ theo tài khoản. Chrome đã mở cả ba tuyến, lái tay một đoạn cao nguyên và xác nhận bỏ chặng giữa đường không ghi nhật ký. Build và 51 kiểm thử Node đã qua, gồm hoàn thành ba tuyến bằng xe tự động, chạy cao nguyên bằng số sàn, cộng km sau khi mở lại và chống ghi trùng. Còn xác nhận chuyến hoàn thành đồng bộ sang Supabase thật, thêm tuyến dài và kích hoạt hai mốc tích lũy. |
| 11/12/2026 | 7 | Kiểm tra toàn kỳ sát hạch trên Chrome với phiên Google đang có và đồng bộ Supabase. Mở thẳng đường trường ở 0/3 bị chặn. Nộp đề qua giao diện đạt 30/30, mở sa hình và giữ khóa đường trường. Bấm Bắt đầu thi sa hình một lần, hạn mức từ 1/5 xuống 0/5 như xác nhận trên tab khác. Bộ điều khiển kiểm thử chạy qua hệ thống chấm đủ 11 bài sa hình và bốn hiệu lệnh đường trường, mỗi phần đạt 100/100 và 0 lỗi. Sau sa hình, đường trường mở. Phiếu kết quả có đủ ba mục và vẫn hiện khi mở lại. Đã gỡ bộ điều khiển tạm. |
| 11/12/2026 | 3 và 7 | Chỉnh màn hình chuẩn bị thi. Ô Thời tiết và Bối cảnh sân cao 46 px, chữ 16 px, có biểu tượng và tự đổi bố cục theo chiều rộng. Đặt chọn xe bot, Lái tự do và Lịch sử thi thành hàng thao tác tương phản rõ. Chrome đã thử đổi hai ô chọn, mở lịch sử và khôi phục lựa chọn ban đầu. |
| 11/12/2026 | 7 | Thêm mục Kỳ sát hạch hạng B. Đạt lý thuyết mới mở sa hình, đạt sa hình mới mở đường trường. Đề lý thuyết của kỳ sát hạch có thể làm tiếp và được lưu riêng với đề luyện. Kết quả dùng kho tiến độ theo tài khoản, giữ điểm đạt khi người chơi thi lại phần chưa đạt. Phiếu tổng hợp hiện sau khi đạt đủ ba phần. Nút Bắt đầu thi sa hình tiếp tục dùng RPC hạn mức hiện có. Build và 48 kiểm thử Node đã qua, gồm nộp lý thuyết, mở phần kế tiếp, giữ kết quả và tách tiến độ giữa tài khoản. Chrome không truy cập được trong phiên này nên chưa kiểm tra luồng mới với tài khoản thật. |
| 11/12/2026 | 3 và 5 | Bỏ đường nhánh, ô ghép và ký hiệu hạng D, E khỏi sân 3D và sơ đồ hiển thị. Giữ nhánh C và các lượt thi B, C1. Dải dự báo dài và sáng hơn khi nhìn qua kính lái, xuất hiện cả khi xe nổ máy ở N. Dải lùi màu hổ phách. Làm lại khoang Xforce theo ảnh nội thất với vô lăng đáy phẳng, tâm tròn có logo nổi, táp-lô vân vải, cửa gió, cụm nút và bệ cần số. Đồng hồ đọc tốc độ, vòng tua, số, quãng đường, xi nhan, phanh tay, dây an toàn và cảnh báo. Màn hình bên phải hiển thị hướng xe và trạng thái. Đã xem trên Chrome các trạng thái N, D1 có cảnh báo và R từ trên cao. Build và 45 kiểm thử Node đã qua, gồm bot chạy đủ tuyến B và C1. [Ảnh nội thất Xforce Ultimate](https://vov.vn/o-to-xe-may/o-to/can-canh-mitsubishi-xforce-ultimate-phien-ban-cao-nhat-tai-dai-ly-post1102582.vov) |
| 11/12/2026 | 3 và 5 | Sửa tuyến theo sơ đồ bốn lượt qua ngã tư. Sau ghép dọc, vòng phía trên bên trái rồi quay xuống để rẽ trái sang đường sắt. Sau ghép ngang, đi tới ngã tư, rẽ phải rồi ôm cua về vạch đích. Giữ ba ô ở mỗi khu ghép. Một tình huống nguy hiểm chọn ngẫu nhiên trước bài 8, sau bài 9 hoặc trước bài 11. Thêm dải hướng xe xanh khi tiến và hổ phách khi lùi, uốn theo góc vô lăng. Thêm Mitsubishi Xforce Ultimate làm xe mặc định cho người chưa lưu lựa chọn, có đồng hồ số và logo ba kim cương nổi. Chrome chạy ba lượt tự động bằng Xforce, mỗi lượt đủ 11 bài và đạt 100/100, lần lượt dùng ba ô và xử lý đủ ba vị trí nguy hiểm. Đã xem logo, đồng hồ và hai màu dải hướng trong Chrome. Build và 45 kiểm thử Node đã qua. Ba lượt tự động dùng trang kiểm tra local và không tính lượt tài khoản. |
| 11/12/2026 | 3 | Dựng lại mặt bằng theo mũi tên trên sơ đồ hạng B người dùng gửi. Các nhánh chữ Z nằm song song, bài chữ S vào từ phía bắc và ra phía nam. Xe đi qua ngã tư theo thứ tự nam–bắc, đông–tây rồi tây–đông. Nối lại đường qua hai khu ghép và đưa vạch đích lên đoạn đi về phía tây. Đổi đèn và biển theo các hướng mới. Theo QCVN 15:2026/BCA, dốc lên hạng B dài 15 m, độ dốc 10%, và vạch dừng đường sắt cách ray gần nhất ít nhất 5 m. Bổ sung nút phanh tay F khi lái tự do bằng xe tự động. Kiểm thử xác nhận xe về N và nhả cả hai phanh thì trôi dốc, kéo phanh tay hoặc giữ phanh chân thì đứng. Đã xem toàn sân và dốc trên Chrome. Build và 44 kiểm thử Node đã qua, gồm các bot hoàn thành tuyến B và C1. Còn đo vệt bánh, chữ Z, chữ S và ô ghép theo kích thước từng mẫu xe, và lái tay trọn lượt trên Chrome. [QCVN 15:2026/BCA](https://cdn.thuvienphapluat.vn/phap-luat/2022-2/PTA/04-7-2026/107-2026-TT-BCA.pdf) |
| 11/12/2026 | 3 | Nối mặt nhựa ở lối vào vệt bánh với đường nhánh C để bỏ khe cỏ và mảng nhựa lệch màu. Đưa ký hiệu B hoặc C1 lên gần chỗ rẽ và tăng cỡ chữ trên mặt đường, cùng ký hiệu C của đường bên cạnh. Xem cảnh 3D từ trên cao trên Chrome cho B và C1, xác nhận khe đã kín. Build và 43 kiểm thử Node đã qua. Chưa lái tay qua chỗ nối sau lần chỉnh này. |
| 11/12/2026 | 3 | Sửa ngã tư lần đầu cho cả B và C1. Sau vệt bánh và chữ Z, xe đi thẳng qua ngã tư rồi vào bài chữ S. Uốn lại đường chữ S và tách chiều đi về phía bắc khỏi chiều quay lại ngã tư. Đổi mũi tên dẫn hướng và vạch vệt bánh sang trắng, giữ vạch vàng tại các mốc vào bài, giảm số mũi tên lặp và bỏ lớp tô xanh trên vệt bánh. Hạ mặt cỏ để tránh chồng hình với mặt nhựa. Chrome đã xem cảnh 3D ở góc nhìn người lái và từ trên cao. Build và 43 kiểm thử Node đã qua, gồm hướng đi thẳng và bot hoàn thành cả tuyến B và C1. Chưa lái tay trọn lượt trên Chrome sau lần sửa này. |
| 11/12/2026 | 3 | Lái tự do trên Lái Xe Hub qua khu xuất phát, vạch nhường người đi bộ và dốc. Đối chiếu đủ 11 mục trong cẩm nang. Trên bố cục riêng của Trường Lái Ảo, đánh số biển lối vào cả 11 bài, chỉ hướng riêng cho ba lượt ngã tư, thêm vạch phân làn đoạn dùng chung, mũi tên trước các khu ghép và chữ sơn dừng, tăng tốc, giảm tốc. Nối các mép nhựa ở góc chuyển bài, bỏ mũi tên đè chữ xuất phát và chuyển cây, cột đèn ra khỏi làn. Xem các cảnh lối vào của 11 bài trên Chrome và kiểm tra lại xuất phát, tăng tốc sau khi chỉnh. Build và 42 kiểm thử Node đã qua. Các bot hoàn thành lượt B và C1. |
| 11/12/2026 | 3 | Làm rõ lối vào bài vệt bánh. Thêm biển báo rẽ trái trước cua, biển xác nhận ở cửa bài và ký hiệu hạng B hoặc C1 theo xe. Kẻ vạch mép đường tại các đoạn dẫn, thêm mũi tên vàng và tô vàng hai vạch hiện có của vệt bánh. Nối mặt nhựa ở chỗ nhánh C, D, E nhập vào cua và đồng bộ vị trí cột biển với vùng va chạm. Chỉnh màu mặt nhựa dịu hơn trong sân. Chrome đã kiểm tra cả hai biển từ ghế lái, ký hiệu C1 từ cabin xe tải và đoạn nhựa nối từ trên cao. Build và 40 kiểm thử Node đã qua, gồm kiểm tra cột biển nằm ngoài làn chạy và bot hoàn thành cả lượt B, C1. |
| 11/12/2026 | 3 | Cắt vạch biên và dời ký hiệu C, D, E ra khỏi các đoạn mặt đường dùng chung với tuyến thi. Thu hẹp vạch vàng vào đúng phần làn và bỏ vạch trắng ra bài dễ bị nhầm ở các bài dừng. Dời mũi tên ngã tư khỏi vạch vàng, đặt vạch dừng vuông góc với hướng vào và dùng cùng vị trí cho hiển thị, bot và chấm điểm. Đã xem lại cụm vệt bánh và chữ Z, lối vào chữ S, dốc và ngã tư trên Chrome. Tuyến vẫn giữ bố cục riêng và thứ tự 11 bài hạng B. Build và 39 kiểm thử Node đã qua, gồm kiểm tra vạch nhánh không lấn tuyến và bot hoàn thành cả lượt B, C1. |
| 11/12/2026 | 3 và 5 | Tăng ga tối đa khi Lái tự do lên 40 km/h ở số tiến, tùy giới hạn từng số của xe số sàn. Đồng hồ xe tự động hiện D2 khi vượt 24 km/h và về D1 khi giảm tốc. Bài tăng tốc hạng B cho xe tự động lên khoảng 32 km/h trên 25 m đầu. Đoạn nối vẫn chấm lỗi quá 24 km/h. Đã chỉnh bot phanh ở nửa sau bài tăng tốc. Chrome xác nhận sedan đạt 40 km/h ở D2 và phanh về D1. Build và 38 kiểm thử Node đã qua, gồm chạy bài tăng tốc lên khoảng 32 km/h, về D1 và nhận bài đủ điểm, cũng như lượt thi trọn tuyến của các bot. |
| 11/12/2026 | 3 | Kẻ lại cửa vào chữ S bằng mũi tên vàng rẽ trái, vạch đứt dẫn đường và vạch vào giới hạn trong làn. Lùi vạch, ký hiệu và mũi tên ở các nhánh giao gần đó để giảm nhầm hướng. Nối mặt nhựa đoạn cuối thành một dải liền và xoay chữ Kết thúc theo chiều xe. Đã xem lại hai vị trí trên Chrome. Sau khi thử leo bó vỉa và chạm tường trong chế độ Lái tự do của Lái Xe Hub, bổ sung rung camera ngắn khi xe chạm bó vỉa hoặc vật cản. Thân xe chạm lan can dốc bị chặn ở cả hai chế độ. Chrome xác nhận xe dừng ở 0 km/h trước lan can, lùi ra được và vẫn đi qua bó vỉa thấp trong Lái tự do với 0 lỗi. Build và 36 kiểm thử Node đã qua. Còn lái lại toàn tuyến bằng tay sau chỉnh sửa. |
| 11/12/2026 | 3 và 7 | Chrome đã xác nhận phiên Google của game và trạng thái đồng bộ. Lái tự do vào D, tăng tới 14 km/h rồi phanh, hạn mức vẫn 5/5. Bấm Bắt đầu thi một lần, tab khác cùng tài khoản thấy 4/5 và sau khi hoàn thành vẫn 4/5. Chạy đủ 11 bài bằng Sedan bạc số tự động, không có bot giao thông, dùng bộ điều khiển kiểm thử tạm và dừng quan sát ở 14 mốc. Kết quả 100/100, 0 lỗi, 07:36 theo đồng hồ mô phỏng. Đã xem vạch đi bộ, biển STOP, đèn và mũi tên ngã tư, khu ghép, giao cắt đường sắt và vạch kết thúc. Vạch các nhánh gần cửa vào chữ S còn dễ lẫn. Mép nhựa tại đoạn nối vào bài kết thúc có khe ở góc. Điểm kiểm thử tự động không ghi vào lịch sử tài khoản. |
| 11/12/2026 | 3 | Xem lại khu xuất phát và vạch nhường người đi bộ trên Lái Xe Hub trong chế độ Lái tự do và góc cao. Trên sân Trường Lái Ảo, kẻ vạch sang đường qua toàn mặt đường, tách vạch dừng, thêm lối lên vỉa hè cùng biển người đi bộ, STOP và cảnh báo đường sắt. Chỉnh ray để không kéo qua nhánh bên cạnh. Thêm mũi tên thẳng, rẽ tại ngã tư và hướng đi trên sơ đồ. Sửa vị trí nhà điều hành 3D khớp vùng va chạm. Chrome đã kiểm tra cảnh 3D tại cụm qua đường và đường sắt. Build và 34 kiểm thử Node đã qua, gồm kiểm tra các đoạn tuyến B và C1 nối liền nhau. Còn lái thử toàn tuyến trong phiên đăng nhập. |
| 11/12/2026 | 7 | Áp dụng migration cập nhật Before User Created trên Supabase. Email đã có định danh Google trả mã 409 khi đăng ký mật khẩu, form hướng dẫn bấm Tiếp tục với Google. Đã chạy kiểm tra có hoàn tác cho email Google, email chưa dùng, dữ liệu đăng ký bị sửa, quyền gọi hook và luồng tạo Google. Dashboard xác nhận hook đang hoạt động. Quy tắc áp dụng khi Google đã có trước và không gộp các hồ sơ cũ. Còn xác nhận thông báo qua trình duyệt bằng tài khoản Google thật. |
| 11/12/2026 | 7 | Sửa form đăng nhập. Lỗi sai thông tin hiện dòng “Email hoặc mật khẩu chưa đúng.” màu đỏ sẫm trên nền hồng. Nút Google có logo nhiều màu. Liên kết Tạo tài khoản gạch chân, nằm ở dòng riêng và mở đúng form đăng ký. Chrome đã thử đăng nhập sai, kiểm tra màu, logo, gạch chân và chuyển giữa hai form. Build và 33 kiểm thử Node đều qua. Chrome đã mở bộ chọn Google. Còn người dùng chọn tài khoản để xác nhận phiên khi quay lại game, chạy Lái tự do và đối chiếu hạn mức trước và sau khi bấm Bắt đầu thi. |
| 11/12/2026 | 3 và 7 | Đã xem chế độ Lái tự do của Lái Xe Hub từ cabin và sau xe. Cập nhật sân Trường Lái Ảo với chữ sơn xuất phát và kết thúc, biển hướng tuyến, đảo cây đầu sân và sơ đồ vẽ theo tuyến 3D. Bỏ lối chơi bài lẻ và điểm nhảy giữa sân. Khách học lý thuyết, đăng nhập để thi liên hoàn hoặc lái tự do. Đã áp dụng migration giới hạn 5 lượt thi theo tài khoản và ngày Việt Nam. Trên Supabase, kiểm tra lượt thứ sáu bị chặn, yêu cầu gửi lại không trừ hai lần, hạn mức tách theo tài khoản, lượt ngày trước không ảnh hưởng ngày hiện tại và khách không gọi được RPC. Chrome xác nhận khách mở lý thuyết được, còn link bài lẻ cũ và Lái tự do đều yêu cầu đăng nhập. Build và 33 kiểm thử Node đều qua. Còn kiểm tra sau đăng nhập trên Chrome bằng tài khoản Google. |
| 11/12/2026 | 7 | Sau khi người dùng lưu cấu hình OAuth, tải lại dashboard Supabase và xác nhận Google đã bật. Đặt `VITE_SUPABASE_GOOGLE_ENABLED=true` trong cấu hình local. Trên Chrome tại `http://localhost:5173/`, nút Tiếp tục với Google mở màn hình chọn tài khoản của đúng dự án Supabase. Còn chọn tài khoản thử và xác nhận phiên đăng nhập, đồng bộ tiến độ sau khi quay lại game. |
| 11/12/2026 | 7 | Phiên Codex hiện tại đã kết nối được Chrome. Đã đối chiếu origin `http://localhost:5173` và callback Supabase trên client Trường Lái Ảo – Web. Google Cloud chỉ hiện secret cũ ở dạng che. Supabase xác nhận Google provider đang tắt và hai ô thông tin OAuth còn trống. Cả 33 kiểm thử Node đều qua. Còn tạo secret trên client hiện có, lưu trực tiếp trong dashboard Supabase và thử đăng nhập Google từ game. |
| 11/12/2026 | 7 | Đã tạo OAuth client Web riêng tên Trường Lái Ảo – Web trong dự án Google Cloud Mango New Tab Studio do tài khoản đã chạm hạn mức tạo dự án. Client có origin `http://localhost:5173` và callback Supabase đúng dự án. Google xác nhận đã tạo client. Supabase chưa lưu Client ID và Client Secret vì mất quyền truy cập Chrome trước khi hoàn tất. Còn nhập khóa trực tiếp trong dashboard, bật Google và thử đăng nhập đầu cuối. |
| 11/12/2026 | 7 | Sau khi người dùng xác nhận giới hạn đăng ký email qua game, đã bật hook Before User Created `truong_lai_validate_signup` trên Supabase. Chrome xác nhận tạo tài khoản email qua game và kết nối đồng bộ thành công. Thử trực tiếp Auth API bằng địa chỉ giả, Supabase từ chối đăng ký ngoài luồng game. Cả 33 kiểm thử Node đều qua. OAuth client đã được người dùng tạo trong Google Cloud. Hai trường Client ID và Client Secret trên Supabase còn trống. Chờ người dùng nhập trực tiếp để thử đăng nhập Google đầu cuối trên Chrome. |
| 11/12/2026 | 7 | Xác nhận dự án Supabase chỉ dùng cho Trường Lái Ảo. Đã thêm redirect thử nghiệm `http://localhost:5173/` và đối chiếu callback `https://jqyjrneumdyddcieiyxj.supabase.co/auth/v1/callback`. Chrome mở mục Tài khoản, thấy đăng nhập email khả dụng và nút Google báo chưa được bật. Còn tạo OAuth client loại Web, nhập thông tin trực tiếp trên Supabase và kiểm tra luồng Google đầu cuối. Tự động duyệt tiếp tục từ chối bật hook giới hạn đăng ký mật khẩu theo định danh nội bộ vì tác động đến đăng ký email qua API. Hook vẫn chưa bật. |
| 11/12/2026 | 7 | Áp dụng hai migration vào dự án Supabase. Bật đồng bộ tiến độ và lịch sử theo tài khoản với RLS, có lưu cục bộ khi mất kết nối và tùy chọn nhập tiến độ khách. Đã tắt Confirm email theo yêu cầu. Chrome tạo tài khoản thử và đăng nhập ngay bằng mật khẩu. Phiên Chrome trên origin khác tải lại một câu ôn, kết quả đề cố định và kết quả đường trường từ Supabase. Đăng xuất ẩn lịch sử tài khoản. SQL xác nhận người chưa đăng nhập không có quyền đọc và tài khoản khác không thấy dữ liệu thử. Build và 33 kiểm thử Node đã qua. Còn cấu hình Google OAuth. Tự động duyệt đã từ chối kích hoạt hook Before User Created do có thể chặn các luồng đăng ký email khác trên dự án. Hàm hook đã tạo và chưa kích hoạt. |
| 11/12/2026 | 9 | Tối ưu thi ngang trên điện thoại cho sa hình và đường trường. Cụm số có nút từ 44 px. Ga, phanh và côn theo dõi từng ngón riêng. Xe số sàn hiển thị mức côn và nhả côn từ từ. Xoay dọc giữa lượt thi dừng mô phỏng và đồng hồ, xoay ngang tiếp tục. Chrome giả lập 390×844 xác nhận nhắc xoay trước khi thi. Ở 844×390, thử sa hình B số sàn với hai ngón để vào số, giữ ga trong khi kéo vô lăng, phanh khi đang giữ ga, hủy thao tác và tạm dừng đồng hồ. Ở 568×320, thử B số tự động vào D, lên ga và phanh trên tuyến đường trường, các nút nằm trong màn hình. Build và 30 kiểm thử Node đã qua. Còn kiểm tra trên điện thoại thật. |
| 11/12/2026 | 6 | Thêm trang Đường trường hạng B, tuyến hai chiều khoảng 460 m có cua, biển 40 km/h và ô tấp lề. Bốn hiệu lệnh gồm khởi hành, tăng tốc, giảm tốc, dừng xe. Có giọng tiếng Việt, nhật ký và kết quả. Các dải 25–38 và 13–22 km/h, giới hạn 3 phút và hình học tuyến là cấu hình luyện tập của game. Xe số sàn kiểm tra số 2 khi tăng, số 1 khi giảm và số N sau khi dừng. Xe số tự động về P. Chrome chạy với bộ điều khiển kiểm thử đạt 100/100, 0 lỗi trong 01:15 và đạt 90/100 với hai lỗi bỏ hiệu lệnh tốc độ. Thử bằng bàn phím, đạp ga trước hiệu lệnh bị đình chỉ. Build và 30 kiểm thử tự động đã qua, gồm lượt hoàn thành bằng B số tự động và số sàn, dừng sai vị trí và lấn làn. Quy trình sát hạch thực tế quy định tuyến trên đường công cộng tối thiểu 2 km. [Phụ lục IV Thông tư 12/2025/TT-BCA](https://congbao.chinhphu.vn/tai-ve-van-ban-so-12-2025-tt-bca-44366-55281?format=pdf#page=68) |
| 11/12/2026 | 4 và 8 | Thêm hai xe tải số sàn làm bot trong lượt C1. Dùng chung quy tắc giữ thứ tự với hạng B. Bot chỉ vào bài khi xe trước đã cách ít nhất hai bài, tự đạp côn, sang số 2 → 3 → 2 ở đoạn tốc độ, dùng ô ghép 2 và 3. Bot chạy tiếp sau khi người chơi về đích và hiển thị điểm riêng. Chrome chạy trọn lượt với bộ điều khiển kiểm thử, xác nhận người chơi, Xe tải 01 và Xe tải 02 lần lượt hoàn thành đủ 10 bài, mỗi xe đạt 100/100. Khoảng cách nhỏ nhất khi các xe còn thi là hai bài, số lượt vượt là 0. Build và 24 kiểm thử tự động đã qua. |
| 11/12/2026 | 8 | Thêm xe tải C1 số sàn với cabin cao, hai gương bên và kích thước thân xe, trục bánh riêng. Chọn “Xe tải C1 số sàn” trong màn hình Thi liên hoàn để chạy 10 bài. Bố trí sân hiện tại được mở rộng cho xe tải. Tuyến có ghép dọc và đi thẳng qua đoạn ghép ngang hạng B để về đích. Chấm trong 20 phút, đạt từ 80/100, quá 20 km/h ngoài bài thay đổi số trừ 1 điểm mỗi 3 giây, vượt đèn đỏ trừ 10 điểm. Bài tốc độ dài 50 m, lên 2 → 3 và vượt 20 km/h ở nửa đầu, giảm dưới 20 km/h và về số 2 ở nửa sau. Kiểm thử Chrome bằng bộ điều khiển thử đạt 100/100 qua đủ 10 bài, 0 lỗi, thời gian mô phỏng 08:34. Xem được cabin và hai gương. Build và 23 kiểm thử tự động đã qua, gồm kiểm tra tuyến, quá giờ, tốc độ, số thực và lỗi đèn đỏ. C1 hiện thi một xe. [Phụ lục IV Thông tư 12/2025/TT-BCA](https://congbao.chinhphu.vn/tai-ve-van-ban-so-12-2025-tt-bca-44366-55281?format=pdf#page=65) |
| 11/12/2026 | 3 và 5 | Thêm sedan B số sàn vào bài tập, khảo sát sân và lượt thi liên hoàn có hai bot. Có bàn đạp côn, thanh giữ mức côn, cần số 1–5, R và N. Giữ C đạp hết côn, giữ V khi nhả để nhả chậm, I bật tắt máy, X đổi giữa ghế lái và sau xe. Chấm chết máy 5 điểm mỗi lần và yêu cầu về N hoặc đạp hết côn để khởi động lại. Bài thay đổi số kiểm tra số thực đang gài và tốc độ trong hai đoạn 25 m. Chrome đã xác nhận từ chối vào số khi chưa đạp côn, trừ đúng 5 điểm khi chết máy, nổ máy lại và đi tiếp. Lượt chạy đủ 11 bài trên Chrome bằng bộ điều khiển kiểm thử với hai bot đạt 100/100, không lỗi, 07:57 thời gian mô phỏng. Build và 19 kiểm thử tự động đã qua. Còn kiểm tra đa chạm trên điện thoại thật. [Phụ lục IV Thông tư 12/2025/TT-BCA](https://congbao.chinhphu.vn/tai-ve-van-ban-so-12-2025-tt-bca-44366-55281?format=pdf#page=65) |
| 11/12/2026 | 5 và 9 | Thêm hatchback đỏ, thân và cabin riêng cho ba mẫu B tự động. Dùng kích thước xe cho va chạm, vạch dừng, bánh và vạch cảm biến. Tính lại mốc căn ghép theo bán kính quay. Lưu xe đã chọn và hiện kích thước, bán kính tính đến tâm trục sau. Đối chiếu tùy chọn của Lái Xe Hub. Thêm bốn thời tiết, ba bối cảnh, góc chéo bên, camera qua vai, khung phụ từ trên, chỉnh ghế và gương, vệt dự đoán bánh khi tập, trả lái, góc xoay, vị trí cụm điều khiển, chất lượng đồ họa, tiếng động cơ, tem tùy chỉnh, bật tắt máy và lịch sử thi cục bộ. Thêm đọc tay cầm chuẩn Gamepad, còn thử trên thiết bị thật. Trong mô phỏng, cả ba xe đạt 100/100 qua đủ 11 bài, gồm hai bài ghép, khi thi cùng hai bot. Chrome đã kiểm tra đổi xe, cảnh nội thành ban đêm, nhiều camera, chế độ tắt máy, lưu thiết lập và ghi lịch sử lượt thi. [Mô phỏng Lái Xe Hub](https://laixehub.com/mo-phong-sa-hinh) |
| 11/12/2026 | 3 và 4 | Chạy lượt đủ 11 bài có hai bot trong Chrome bằng bộ điều khiển kiểm thử tạm, dùng cùng mô phỏng và chấm điểm với lượt thi thường. Người chơi đạt 100/100, không có lỗi, thời gian mô phỏng 07:53. Lúc người chơi về đích, Xe 01 ở bài 8 và Xe 02 ở bài 6. Thử va chạm riêng ở cùng làn, một xe đứng yên và một xe tiến tới. Người chơi đâm vào Xe 01 thì chỉ người chơi bị đình chỉ và có lỗi “Va chạm trong sân thi”. Xe 01 đâm vào người chơi thì chỉ Xe 01 bị đình chỉ, người chơi vẫn 100/100 và nhật ký trống. Hiện lý do đình chỉ cạnh tên bot và bổ sung kiểm thử hồi quy. Build và 12 kiểm thử tự động đã qua. |
| 11/12/2026 | 3 và 4 | Bổ sung đình chỉ khi bánh xe leo bó vỉa trên toàn sân hoặc thân xe va chạm với xe đang hiện, hàng rào, nhà điều hành, thân cây hoặc cột đèn. Hình bó vỉa và vùng nhận lỗi dùng chung dữ liệu. Vạch sơn vẫn chấm riêng. Lỗi có mục nhật ký và câu báo tiếng Việt. Bổ sung trừ 1 điểm mỗi 3 giây chạy liên tục trên 24 km/h ngoài bài thay đổi số và tốc độ, cùng lỗi quá 4.000 vòng/phút với sedan. Xe xăng có đồng hồ vòng tua. Chưa mô phỏng chết máy vì bản B tự động hiện chưa có trạng thái tắt máy hoặc ly hợp. Build và 11 kiểm thử đã qua. Chrome xác nhận lỗi vòng tua trừ 5 điểm, lỗi leo vỉa hè đình chỉ, Xe 01 được xuất phát khi người chơi đến dốc rồi dừng chờ đủ khoảng cách, Xe 02 vẫn chờ lượt. Va chạm với xe và vật cản được kiểm chứng tự động. |
| 11/12/2026 | 3 và 4 | Đổi bó vỉa sơn ở đường xuất phát, chữ Z, chữ S và khu ghép ngang sang đỏ–trắng. Bot giữ thứ tự người chơi → Xe 01 → Xe 02 và chỉ vào bài khi các xe đi trước còn thi đã đi xa ít nhất hai số bài. Bot chờ trước bài, giữ riêng điểm và nhật ký, đồng thời nhường xe đang qua phần giao nhau của ba lượt ngã tư. Build và sáu kiểm thử đã qua. Kiểm thử xác nhận thứ tự, khoảng cách, chờ hơn 90 giây rồi đi tiếp, hai bot hoàn thành đủ tuyến và lỗi người chơi không ảnh hưởng điểm bot. Đã xem bó vỉa đỏ–trắng trên Chrome ở đường chữ S và đối chiếu bảng lỗi của Thi Lái Xe. Còn mô phỏng vòng tua, chết máy, va chạm và leo vỉa hè ngoài ngã tư. |
| 11/12/2026 | 3 và 5 | Làm lại ngã tư với bốn vạch đi bộ, đảo góc trồng cây và bốn đèn hướng về xe đang tiến tới. Tăng cỡ số đếm 15 giây, kể cả khi xe đang đứng trong Khảo sát sân. Bổ sung bó vỉa ngoài làn chữ S và chữ Z, bồn cây và đèn sân. Mỗi khu ghép có ba ô đánh số, mặt sân tách khỏi làn đi qua và lối vào để trống. Dịch ô nhánh E ra khỏi ô ghép dọc số 3 của hạng B. Dựng thân xe, kính, đèn, bánh và cabin với ba gương, đồng hồ kim và vô lăng quay theo góc lái. Chrome đã xem các khu ở ba góc, chạy và phanh ở chữ S, xác nhận đồng hồ thi bắt đầu sau hiệu lệnh và ghi lỗi 5 điểm do chưa tắt xi nhan. Build và bốn kiểm thử Node đã qua. Còn tách hình dáng riêng cho các cấu hình xe và kiểm thử trực quan trọn 11 bài. |
| 11/12/2026 | 3 | Xem lại khu dốc và mặt sân trong chế độ lái tự do của Lái Xe Hub. Dựng cầu nguyên khối có mặt nhựa, thành bê tông, lan can và vạch theo độ dốc. Dùng cùng biên dạng cao độ cho xe và mặt cầu, thêm đường dẫn liền mặt, chỉnh camera sau sát hàng rào. Làm rõ bề mặt cỏ, các ô ghép, mũi tên và mép các nhánh. Đã lái bài dốc trên Chrome, dừng đúng vạch và hoàn thành 100/100. Đã xem cảnh thi liên hoàn và nhánh C. Build và bốn kiểm thử luồng thi đã qua. Còn hoàn thiện từng khu chuyên biệt và mô hình xe. |
| 11/12/2026 | 3 và 9 | Thêm vô lăng kéo ngang có độ đánh lái theo lực kéo và tự trả khi nhả, tách ga/phanh và số thành các cụm, thêm nút đèn cảnh báo gần xi nhan. Lượt thi tự mở rộng ở kích thước điện thoại. Kéo dài mặt đường phía sau vạch xuất phát để đuôi xe nằm trên nhựa, thêm bó vỉa và vạch mép. Đã kiểm tra Chrome ở 844×390 và 390×844, thử ga, kéo vô lăng, phanh và xem cảnh xuất phát 3D. Chưa kiểm tra đồng thời hai ngón trên điện thoại thật. |
| 10/12/2026 | 3 và 4 | Thêm ba ô ghép dọc, ba ô ghép ngang và một làn đi qua mỗi khu. Người chơi dùng ô 1, hai bot lần lượt dùng ô 2 và ô 3. Giãn lượt xuất phát ít nhất 20 giây và chờ xe trước đi xa khỏi điểm bắt đầu. Dựng các nhánh C, D, E theo sơ đồ tham chiếu và thêm Khảo sát sân để chọn điểm đặt xe, lái tự do. Chấm thi hiện áp dụng cho B số tự động. Build đã qua. Kiểm thử người chơi đạt 100/100 khi có bot cùng sân, hai bot dùng ô riêng và hoàn thành đủ tuyến. Safari đã thử chuyển điểm đặt xe sang nhánh C. Chưa kiểm tra trực quan sân 3D vì môi trường thiếu WebGL 2. |
| 10/12/2026 | 4 | Thêm tùy chọn thi cùng hai xe bot đi lần lượt qua cùng tuyến 11 bài. Xe chờ ngã tư và ô ghép, có vị trí và trạng thái trên sơ đồ. Tách làn hai chiều sau ngã tư để giảm gặp xe đối đầu. Bốn hướng dùng chung chu kỳ đèn 15 giây so le, đếm trong cả pha đỏ lẫn pha xanh trên cột đèn và giao diện. Hai bot hoàn thành 11 bài trong kiểm thử, đợi ô ghép có xe và dùng tín hiệu đổi đúng ở mốc 15 và 30 giây. Build đã qua. Safari hiển thị tùy chọn và trạng thái hai xe. WebGL 2 chưa khả dụng trong môi trường kiểm tra để xác nhận hiển thị 3D. |
| 10/12/2026 | 3, 4 và 5 | Khóa xe và đồng hồ ở bài xuất phát cho đến khi bật xi nhan trái. Bỏ cọc và bảng tên bài trong lượt thi, thêm bề mặt nhựa đường, giữ vạch và âm báo. Đã thử xi nhan trái, phải, trạng thái chờ và chạy đủ 11 bài đạt 100/100. Build đã qua. Chưa kiểm tra trực quan phần bề mặt 3D. Thêm phase thi cùng xe bot, phase chọn loại xe và ghi hướng cải thiện gameplay. |
| 10/12/2026 | 3 | Dựng lại tuyến thi hạng B thành vòng có đường chữ Z và chữ S, ghép đủ 11 bài và ba lần qua cùng ngã tư. Thêm cột đèn 15 giây, chấm xi nhan, dừng sai vị trí, leo vỉa hè, vượt đỏ, quá giờ, cán vạch và tình huống nguy hiểm ngẫu nhiên. Tách cấu hình sedan bạc và xe điện xanh có đáp ứng ga khác nhau, dùng chung kích thước để giữ các mốc căn. Kiểm thử mô phỏng lái trọn tuyến đạt 100/100, thiếu xi nhan trừ đúng 5 điểm và vượt đèn đỏ dẫn đến thi trượt. Build đã qua. Safari xác nhận bộ chọn xe và giao diện 11 bài. WebGL 2 của môi trường kiểm tra chưa khả dụng để đối chiếu cảnh 3D bằng mắt. |
| 10/12/2026 | 3 | Đổi tiêu đề ảnh thành “Sơ đồ sân sa hình” và hiển thị ảnh ở trang Thi liên hoàn trước khi bấm Bắt đầu thi. Ảnh có thể mở lớn và ghi rõ đây là bố trí dự kiến cho 11 bài. Phím C đổi trực tiếp giữa góc nhìn thứ nhất (ghế lái) và thứ ba (sau xe). Góc từ trên vẫn có nút riêng. Build đã qua. Đã thử trong Safari màn hình trước thi, nút bắt đầu và đổi qua lại bằng C. |
| 10/12/2026 | 3 | Ghi rõ yêu cầu trừ 5 điểm khi rẽ ở ngã tư mà thiếu xi nhan theo hướng rẽ, kể cả sau khi dừng chờ đèn đỏ. Áp dụng cho cả ba lượt qua ngã tư trên tuyến Miêu Nha. |
| 10/12/2026 | 3 | Cập nhật lời báo và màn hình kết quả thi trượt thành “Bạn đã thi trượt phần thi lái xe trong hình. Bạn cần luyện tập thêm nhé.” Đã kiểm tra luồng sai trình tự, điểm dưới 80 và file âm thanh trong bản build. |
| 10/12/2026 | 3 và 6 | Tạo ảnh mặt bằng nhìn từ trên cao, giữ các nhánh và ký hiệu B, C, D, E của sơ đồ gốc. Bảng bên cạnh ghi 11 bài hạng B và ba lượt qua ngã tư. Bổ sung góc bám sau xe, nút chọn góc nhìn, xi nhan trái/phải và lời báo sai trình tự cho lượt thi sáu bài. Build đã qua. Đã thử chọn góc nhìn, phím C, Q, E và thứ tự hai âm báo khi đi sai đường vào hoặc ra. Môi trường kiểm tra trình duyệt thiếu WebGL 2 nên phần hiển thị 3D chưa được kiểm tra trực quan. |
| 10/12/2026 | 3 | Chốt ba lượt qua ngã tư trên tuyến Miêu Nha, cột đèn đếm 15 giây, vạch vàng kích hoạt bằng bánh xe và tình huống nguy hiểm ngẫu nhiên. Đối chiếu cách chấm với Phụ lục IV và ghi riêng yêu cầu mô phỏng đình chỉ khi vượt đèn đỏ. |
| 10/12/2026 | 3 | Lưu sơ đồ, video sân Miêu Nha và thứ tự sẽ dùng cho lượt thi đủ 11 bài hạng B số tự động. Đã xác nhận video mở được và ghi các vị trí chính trên sơ đồ để dựng sân 3D. |
| 10/12/2026 | 3 và 7 | Thêm bài nhường người đi bộ, ngang dốc và dừng trước đường sắt, nối thành lượt sáu bài. Hai bài ở đường bằng trừ 5 điểm cho dừng non, dừng quá hoặc bỏ dừng. Trên dốc, dừng non trừ 5 điểm. Dừng quá vạch, bỏ dừng, tụt quá 50 cm hoặc quá 30 giây chưa qua vạch bị đình chỉ. Đã chạy trọn tuyến đạt 100 điểm và thử riêng các ngưỡng lỗi. Hiện phím vào số, thêm bàn phím số và nhận lệnh chuyển số khi đang giữ phanh. Thêm Phase 7 điện thoại vào lộ trình. |
| 10/12/2026 | 3 | Thêm lượt thi liên hoàn vệt bánh, ghép dọc, ghép ngang. Đặt mốc thời gian 18 phút và ngưỡng đạt 80/100. Có chuông vào bài, tiếng tút nhận bài, lời báo lỗi, quá giờ và kết quả. Kiểm thử mô phỏng chạy trọn tuyến đạt 100 điểm, đồng thời xác nhận lỗi bỏ vệt, rời bài khi chưa ghép xong, đè vạch, quá giờ và điểm dưới 80. Build và kiểm tra dữ liệu âm báo đã qua. |
| 10/12/2026 | 3 | Đối chiếu thứ tự, điểm đạt, thời gian và lỗi đình chỉ của 11 bài theo Phụ lục IV Thông tư 12/2025/TT-BCA, Điều 41 Thông tư 108/2026/TT-BCA và yêu cầu thông báo thiết bị ở QCVN 15:2026/BCA. Lượt thi và âm báo đang ở bước thiết kế. |
| 10/12/2026 | 3 | Thêm ghép ngang với mốc bắt đầu lùi và đổi lái, qua vệt bánh với đường căn và vùng đích. Dùng chung xe B tự động, ba gương và chấm cán vạch. Build đã qua. Kiểm thử mô phỏng đã ghép dọc, ghép ngang và qua vệt đạt 100 điểm, ghi lỗi trừ 5 điểm và xác nhận chạy vòng ngoài vệt không hoàn thành bài. |
| 10/12/2026 | Lộ trình | Tạo nhật ký tiến độ, chia lộ trình thành 6 phase và ghi cách nạp môi trường Node của máy trong AGENTS.md. |
| 10/12/2026 | 2 | Đề cố định có hai cách chấm. Ôn 600 câu chấm ngay. Thi ngẫu nhiên chấm cuối bài. Nhãn điểm liệt chỉ hiện ở phần ôn. Kiểm tra build, logic nộp đủ câu, tự nộp khi hết giờ và quy tắc điểm liệt đã qua. |
| 10/12/2026 | 2 | Nhập 600 câu, 60 câu điểm liệt và hình cho 318 câu. Thêm tìm kiếm, lọc chủ đề, làm lại câu sai, 20 đề cố định, đề ngẫu nhiên và lưu tiến độ trên trình duyệt. Đã thử trên Chrome luồng làm tiếp sau khi tải lại, nộp bài và mở đề mới. |
| 10/12/2026 | 1 | Hoàn thành sân 3D, xe B tự động, góc nhìn ghế lái và từ trên cao, ba gương, điểm căn và chấm lỗi ghép dọc. Đã kiểm tra một lượt đỗ đúng đạt 100 điểm và phát hiện lỗi ở cả ba vạch. |

## Thứ tự và bố trí lượt thi đủ 11 bài

Lượt thi hạng B số tự động dùng thứ tự dưới đây từ sơ đồ do người dùng gửi. Sân 3D hiện tái hiện gần đúng các khu và thứ tự đi qua. Video sân Miêu Nha là tài liệu đối chiếu các đoạn nối và những gì người lái nhìn thấy từ trong xe. Sơ đồ 11 bài đã gỡ cùng chế độ sa hình · [Video sân Miêu Nha của Trung tâm Đào tạo lái xe Học viện Cảnh sát](https://www.youtube.com/watch?v=TmDNZEwm_Kk)

Mặt bằng hiện có tuyến B và nhánh C. Sơ đồ trước khi thi được vẽ từ chính mặt bằng đang chạy. Mỗi bài ghép có ba ô, được phân theo xe. Có lượt thi B số tự động, B số sàn và C1. Ảnh mặt bằng tham chiếu đã gỡ cùng chế độ sa hình.

1. Xuất phát.
2. Dừng xe nhường đường cho người đi bộ.
3. Dừng và khởi hành xe ngang dốc.
4. Qua vệt bánh xe và đường vòng vuông góc (hàng đinh chữ Z).
5. Đi thẳng qua ngã tư có đèn tín hiệu.
6. Qua đường vòng quanh co (chữ S) ở phía bên kia ngã tư.
   - Đi thẳng qua ngã tư lần 2 từ đông sang tây để sang bài ghép dọc.
7. Ghép xe dọc vào nơi đỗ.
   - Vòng lên phía trên bên trái, đi xuống ngã tư lần 3 rồi rẽ trái sang bài đường sắt.
8. Dừng xe trước đường sắt.
9. Thay đổi số và tốc độ trên đường bằng.
10. Ghép xe ngang vào nơi đỗ.
   - Đi từ phía tây tới ngã tư lần 4 rồi rẽ phải vào trục phía nam.
11. Đi về phía tây qua vạch kết thúc.

Theo hướng nhìn trên sơ đồ, ba bài đầu nằm dọc cạnh dưới. Cụm chữ Z nằm phía dưới bên phải, ngã tư ở giữa và cụm chữ S ở nửa trên bên phải. Ô ghép dọc ở phía trên bên trái, đường sắt ở mép phải, đoạn tăng tốc ở cạnh trên, ô ghép ngang ở phía trái gần ngã tư và vạch kết thúc ở mép trái gần góc dưới. Khi dựng sân, cần đối chiếu lối vào và lối ra của các làn hạng B trong video, cũng như vị trí vạch dừng, biển, đèn và bó vỉa nhìn từ ghế lái. Sơ đồ và video cho phép dựng gần đúng bố trí. Kích thước thực địa vẫn cần nguồn có tỷ lệ hoặc số đo.

### Yêu cầu mô phỏng sân Miêu Nha

- **Vạch vàng vào bài.** Ở mỗi lối vào, lần đầu một bánh xe chạm vạch vàng của lượt đó, phát tiếng bính boong rồi đọc “Bài thi tiếp theo” và tên bài. Một lượt chỉ phát một lần, kể cả khi bánh khác chạm vạch hoặc xe lùi qua. Vạch dừng và vạch giới hạn dùng cảm biến riêng. Khi hệ thống nhận bài, phát tiếng tút.
- **Quyền xuất phát.** Sau khi bấm bắt đầu thi, xe đứng yên cho đến khi bật xi nhan trái. Đồng hồ và hiệu lệnh xuất phát bắt đầu tại thời điểm được cấp quyền. Quy tắc này là cách triển khai theo yêu cầu game.
- **Sai trình tự.** Khi hệ thống xác định sai trình tự và đình chỉ, phát “Bạn đã đi sai trình tự bài thi” rồi báo thi trượt. Câu thoại là lựa chọn của game.
- **Ngã tư qua bốn lượt.** Sau chữ Z đi thẳng từ dưới lên, sau chữ S đi thẳng từ phải sang trái, sau ghép dọc rẽ trái sang đường sắt và sau ghép ngang rẽ phải về đích. Cả bốn lượt dùng chung điểm và nhật ký của 11 bài. Hai hướng đèn Bắc–Nam và Đông–Tây đổi pha mỗi 15 giây. Quá 20 giây được phép đi mà chưa qua vạch ra trừ 5 điểm, quá 30 giây đình chỉ. Khi rẽ ở lượt 3 hoặc 4, thiếu xi nhan đúng hướng trừ 5 điểm. [Phụ lục IV, bài qua ngã tư](https://bocongan.gov.vn/KND/vb/vbqp/Lists/VBQP/Attachments/2822/Thong%20tu%2012.2025.TT.BCA.pdf#page=55)
- **Dừng và lỗi ở ngã tư.** Khi dừng chờ đèn, đo từ cản trước tới vạch dừng như ở bài nhường người đi bộ. Dừng trong phạm vi 50 cm trước vạch là đạt. Dừng non hơn thì báo “Dừng xe chưa đúng vị trí”. Dừng quá vạch thì báo “Dừng xe quá vị trí”. Mỗi lỗi trừ 5 điểm. Leo vỉa hè hoặc vi phạm vạch kẻ khiến thiết bị ghi nhận sai trình tự thì đình chỉ. Theo Phụ lục IV, vượt đèn đỏ trong sa hình trừ 10 điểm. Yêu cầu riêng cho lượt mô phỏng Miêu Nha là vượt đèn đỏ thì đình chỉ ngay. [Phụ lục IV, bài qua ngã tư](https://bocongan.gov.vn/KND/vb/vbqp/Lists/VBQP/Attachments/2822/Thong%20tu%2012.2025.TT.BCA.pdf#page=55)
- **Tình huống nguy hiểm.** Mỗi lượt thi chọn ngẫu nhiên một đoạn trước bài 8, sau bài 9 hoặc trước bài 11. Khi có tín hiệu, phanh dừng trong 3 giây, bật đèn cảnh báo trong 5 giây, rồi chờ hết hiệu lệnh và tắt đèn trước khi đi tiếp. Ghi lỗi 10 điểm nếu thao tác trễ hoặc thiếu. [Phụ lục IV, yêu cầu chung](https://bocongan.gov.vn/KND/vb/vbqp/Lists/VBQP/Attachments/2822/Thong%20tu%2012.2025.TT.BCA.pdf#page=52)

## Căn cứ cho lượt thi sa hình

- Đối chiếu bảng lỗi theo từng bài của Thi Lái Xe. Bản hạng B tự động đã chấm xi nhan và dây an toàn, dừng sai vạch, lỗi ngang dốc, bỏ vệt bánh, cán vạch, quá giờ, sai trình tự, lỗi ghép xe và tình huống nguy hiểm. Bảng tham khảo ghi vượt đèn đỏ trừ 10 điểm. Lượt mô phỏng tiếp tục áp dụng yêu cầu riêng là đình chỉ ngay. [Bảng lỗi Thi Lái Xe](https://thilaixe.com/blog/loi-bi-tru-diem-sa-hinh/)
- Các lỗi chung bổ sung gồm leo vỉa hè, va chạm, quá tốc độ và quá vòng tua. Trên đoạn nối, giữ ga liên tục 4,5 giây sẽ cho xe tăng vượt tốc độ chạy chậm mặc định. Người chơi có thể nhả ga hoặc phanh để giữ dưới 24 km/h. Sedan có thể vượt vòng tua nếu giữ ga ở P hoặc N. Xe điện không có đồng hồ vòng tua động cơ đốt trong. [Bảng lỗi Thi Lái Xe](https://thilaixe.com/blog/loi-bi-tru-diem-sa-hinh/#loi-chung-ap-dung-suot-luot-thi)
- Quy tắc đang áp dụng đến hết 28/02/2027 lấy từ mục C Phụ lục IV Thông tư 12/2025/TT-BCA. Hạng B thi 11 bài, thang điểm 100, đạt tối thiểu 80 và thời gian chuẩn 18 phút. Quá giờ toàn lượt trừ 1 điểm mỗi 3 giây. Quá 2 phút ở các bài có giới hạn riêng trừ 5 điểm theo từng mốc 2 phút. Từ 01/03/2027 chuyển sang Phụ lục III Thông tư 108/2026/TT-BCA, vẫn có 11 bài và bổ sung chấm xi nhan khi rẽ hoặc chuyển làn, cũng như dừng sai vị trí giữa các bài. [Phụ lục IV](https://dangcongsan.vn/upload/2007075/20250616/b8398940e6ffa4067ae85269916b3af7Thong_tu_12.2025.TT.BCA.pdf#page=51) · [Thông tư 108/2026/TT-BCA](https://chinhphu.vn/?docid=218725&pageid=27160)
- Ba bài dừng đo khoảng cách từ cản trước tới vạch. Với ghép xe, dừng đúng vị trí để nhận bài rồi lái qua vạch ra. Nếu rời bài khi chưa nhận, áp dụng lỗi theo tình trạng xe trong ô. Bỏ qua vệt bằng một trong hai bánh phải dẫn đến đình chỉ. Đoạn tăng tốc mô phỏng hộp số tự động lên D2 khi vượt 20 km/h trong 25 m đầu, rồi về D1 khi giảm dưới 20 km/h ở 25 m sau. [Dừng nhường đường và ngang dốc](https://dangcongsan.vn/upload/2007075/20250616/b8398940e6ffa4067ae85269916b3af7Thong_tu_12.2025.TT.BCA.pdf#page=53) · [Bài qua vệt bánh](https://dangcongsan.vn/upload/2007075/20250616/b8398940e6ffa4067ae85269916b3af7Thong_tu_12.2025.TT.BCA.pdf#page=55) · [Bài ghép xe và đường sắt](https://dangcongsan.vn/upload/2007075/20250616/b8398940e6ffa4067ae85269916b3af7Thong_tu_12.2025.TT.BCA.pdf#page=58) · [Bài thay đổi số](https://bocongan.gov.vn/KND/vb/vbqp/Lists/VBQP/Attachments/2822/Thong%20tu%2012.2025.TT.BCA.pdf#page=60)
- Game phát **bính boong + tên bài** khi vào vùng chấm, **tút** khi cảm biến ghi nhận, thông báo lỗi và điểm trừ khi vi phạm, rồi báo lý do và kết quả khi đình chỉ hoặc kết thúc. Quy chuẩn quy định thông tin phải báo sau mỗi bài và báo ngay khi bị truất quyền. Âm sắc và câu thoại cụ thể là lựa chọn mô phỏng. [QCVN 15:2026/BCA, mục 2.3.4.2](https://thuvienphapluat.vn/tcvn/giao-thong/qcvn-15-2026-bca-trung-tam-sat-hach-lai-xe-co-gioi-duong-bo-922406.aspx) · [Ví dụ âm xe chip từ cơ sở đào tạo](https://dayotobinhduong.vn/cam-bien-cham-diem-sa-hinh/)

### 15/12/2026 · Phase 3 · Sân mới thử nghiệm

- Thêm tab #san-moi có mặt bằng riêng, lái tự do B/C1, bản đồ, va chạm, dốc cầu, đèn, biển và vạch. Giữ nguyên tuyến và cách chấm sân cũ.
- Đã mở lái thử miễn phí LaixeHub, chụp góc xuất phát và dùng ảnh tham chiếu để ước lượng tỷ lệ. Chụp toàn cảnh và góc sau xe trên Chrome qua trang kiểm thử riêng.
- 115/115 kiểm thử đạt, npm run build thành công, git diff --check sạch. Vite cảnh báo kích thước gói.
- Còn kiểm chứng kích thước và biển theo hồ sơ kỹ thuật, chạy đủ một vòng B và C1. Sân mới chưa chấm điểm.

### 15/12/2026 · Phase 3 · Gỡ sân thử nghiệm

Đã gỡ tab Sân mới, mã thử nghiệm, kiểm thử riêng và thư viện polygon-clipping vì bố cục chưa sát mẫu. Khôi phục nguyên trạng sân cũ. Build thành công và 113/113 kiểm thử đạt. Không còn việc cần làm cho yêu cầu gỡ sân.

### 15/12/2026 · Phase 3 · Hiệu chỉnh sân sa hình hiện có

- Giữ bố cục và thứ tự bài. Căn kích thước đường cong, chuồng và vệt bánh theo xe B/C1. Giữ hai mép song song từ đầu vệt bánh qua hai góc Z, chỉ mở rộng ở chỗ rẽ tách nhánh. Đồng bộ vạch, bó vỉa và kiểm tra bánh xe.
- Chỉnh biển, đèn và xe mô phỏng, vạch dừng và vạch đi bộ. Vạch vàng vào ngã tư chỉ nằm bên chờ đèn.
- Đã xem ảnh trực giao sân, chữ Z và ngã tư. Đạt 114/114 kiểm thử, gồm kiểm tra bề rộng hai nhánh và mép góc vuông. Build đạt, Vite cảnh báo gói trên 500 kB. Còn kiểm tra cảm giác lái thực tế với từng xe.

### 15/12/2026 · Phase 3 · Bỏ đoạn thắt trước chữ Z

Khôi phục mặt đường gốc 7,4 m suốt lối vào, vệt bánh và chữ Z ở cả B và C1, bỏ chuyển tiếp thu hẹp. Trả bề rộng chữ S về 6,2 m và 6,4 m. Đây là số đo mô hình gốc, cần đối chiếu thêm khi xác nhận quy chuẩn. Đã kiểm tra ảnh toàn sân và cận cảnh Z, chạy lại 114/114 kiểm thử đạt, build thành công.

### 15/12/2026 · Phase 3 · Đồng đều chiều rộng hai đường chữ S

Bỏ nội suy thu hẹp ở hai đầu. Giữ tim đường và mở phần cong B, C1 bằng mặt đường vào 7,4 m suốt bài. Kiểm tra chiều rộng tại từng điểm dựng đường, bó vỉa hai bên và ảnh trực giao. Đạt 114/114 kiểm thử và build thành công. Kích thước theo mô hình sân hiện tại.

### 15/12/2026 · Phase 3 · Tách cụm chữ S khỏi đường tàu

Dịch cả B và C1 sang trái 11 m, điều chỉnh cây, đèn và bồn hoa. Giữ bề rộng 7,4 m và độ cong. Hai mép mặt đường C1 và đường qua ray cách nhau khoảng 11,6 m. Đã xem ảnh chụp trực giao, bổ sung kiểm thử khoảng trống, đạt 42/42 kiểm thử sa hình và build thành công.

### 15/12/2026 · Phase 3 và DAT · Xe sẵn sàng khi vào lái

Sa hình, tập lại và DAT kể cả tiếp tục chuyến đã nổ máy và hạ phanh tay sẵn. Giữ P cho số tự động, N cho số sàn và giữ quy trình riêng của sát hạch đường trường. Cập nhật hướng dẫn và kiểm thử thao tác khởi động, đỗ xe, tiếp tục chuyến. Đạt 115/115 kiểm thử, build thành công.

### 15/12/2026 · Phase 3 và DAT · Vạch vàng C1 và đổi chiều

Kết thúc vạch vàng đường dẫn tăng tốc ngang mép ngoài cửa S C1. Đã xem ảnh trực giao. Chặn tự lặp phím số ghi đè lệnh mới khi giữ Space, giữ điều kiện dừng xe. Kiểm thử đổi D/R liên tục và lệnh chờ, 115/115 đạt, build thành công. Chưa kiểm tra trực tiếp bàn phím của người dùng.

### 15/12/2026 · Phase 3 · Căn vạch giữa đường dẫn tăng tốc

Đặt vạch trắng giữa đường từ sau đường tàu qua cua, chuyển nhẹ theo tim phần đường mở rộng ở C1 rồi nối vạch vàng. Căn mũi tên vào giữa làn. Giữ bố cục sân. Kiểm tra ảnh trực giao, 43/43 kiểm thử sa hình đạt và build thành công.

### 15/12/2026 · Phase 3 · Nắn thẳng vạch qua cửa C1

Cắt lùi đảo cỏ 3,6 m, đồng bộ mặt đường, va chạm bó vỉa và vạch mép. Vạch trắng nối thẳng vạch vàng, hai làn đoạn thẳng rộng 5,5 m theo mô hình. Căn mũi tên và kiểm tra khoảng cách đến hai bó vỉa. Đã xem ảnh trực giao, 43/43 kiểm thử sa hình đạt, build thành công.

### 15/12/2026 · Phase 3 · Góc đường tàu và đường tăng tốc

Mở rộng nhánh đường tàu về phía trong để cả hai nhánh cùng rộng 11 m, giữ quỹ đạo lái, chỉnh góc vuông và bo nhẹ mép vỉa. Ngắt vạch giữa trước góc cua, căn ray, vạch dừng và mũi tên, dời cột đèn. Khoảng cỏ bên C1 còn khoảng 8 m. Hạ camera trên cao sa hình từ 24,5 xuống 21 m. Kích thước ước lượng theo ảnh. Đã xem ảnh phối cảnh với xe và ảnh trực giao, 117/117 kiểm thử đạt, build thành công với cảnh báo gói lớn.

### 15/12/2026 · Phase 3 · Nối vạch vàng tại ngã tư

Nối liền vạch tim đường từ ba hướng ghép ngang, đường tàu và đường chữ S đến vạch dừng. Giữ nguyên lối đi bộ và vạch ngang. Đã kiểm tra hai ảnh trực giao, 44/44 kiểm thử sa hình đạt, build thành công.

### 15/12/2026 · Phase 3 · Cửa ghép dọc, đèn, kết thúc và vạch ghép ngang

Căn điểm tiếp nối vỉa cong và vạch mép ở các cửa ghép dọc. Dời bốn bệ đèn, cột và vùng va chạm vào cỏ. Đưa vạch đích và mốc tính điểm sớm 20 m, giữ lối vào bãi. Chuyển vạch vàng ngắn về phía đuôi xe ở ba ô ghép ngang, giữ cách chấm theo thân xe và góc đỗ. Đã kiểm tra ảnh trực giao và chạy 119/119 kiểm thử đạt, build thành công với cảnh báo gói lớn. Chưa lái thử thủ công từng hướng rẽ.

### 15/12/2026 · Phase 3 · Dừng xe nhường người đi bộ

Bỏ vạch dọc ở giữa bài 2, giữ chữ DỪNG, vạch dừng ngang và vạch sang đường. Nối bó vỉa đỏ trắng và vạch mép hai bên qua lối đi bộ, bổ sung cho sân tập riêng. Đã kiểm tra ảnh trực giao, kiểm tra vỉa và vạch mỗi 5 cm, đạt 46/46 kiểm thử sa hình và build thành công.

### 15/12/2026 · DAT · Dựng trước đường liên vùng

Áp dụng cách ưu tiên cảnh gần xe từ Sunwind. Trong phạm vi 650 m trước ranh giới, chuẩn bị từng khu theo chiều tới hoặc quay lại, giữ tối đa một cửa sổ dự phòng và chuyển ở 220 m. Thêm đường vòng theo seed nối hai nút ngoài khu dân cư tự sinh. Giữ tuyến Bùi Xá và định dạng lưu chuyến. Đạt 120/120 kiểm thử gồm thứ tự tải hai chiều và kết nối đường, build thành công với cảnh báo gói lớn, git diff --check sạch. Còn đo thời gian khung hình khi ghép mạng đường trên thiết bị thật.

### 15/12/2026 · DAT · Năm vùng địa lý

Giữ đô thị, đồng bằng nông thôn, vùng cao và thêm thảo nguyên, sa mạc đá đỏ. Chuyển màu địa hình trong 65 m, giảm mật độ cây ở vùng khô, thêm xương rồng. Xuất sơ đồ sáu khu từ tọa độ tuyến mẫu. Kiểm thử 120/120 đạt, build thành công với cảnh báo gói lớn. Chưa kiểm tra trực quan toàn tuyến 3D.

### 15/12/2026 · DAT · Mở rộng mạng đường theo bốn hướng

Nối tuyến Bùi Xá và vành đai với mạng đường sinh theo seed và tọa độ tuyệt đối, tải tối đa 5 × 5 nút ngoại vi quanh xe. Dùng chung dữ liệu cho mặt đường, vạch, lan can, bản đồ M, minimap và khôi phục chuyến. Giới hạn vùng dựng cảnh và lọc lan can gần xe. Giữ chấm mốc trên tuyến DAT gốc. Kiểm thử 121/121 đạt, gồm đổi hướng, quay lại và khôi phục vị trí cách gốc 22,4 km. Build thành công có cảnh báo gói lớn, git diff --check sạch. Đã xuất sơ đồ từ tọa độ. Chưa lái thử 3D liên tục hoặc đo FPS, xe NPC vẫn theo tuyến chính.

### 15/12/2026 · DAT · Rà soát vạch kẻ đường

Dừng vạch tim và phân làn giữa hai vạch dừng, tránh mũi tên và ký hiệu xe máy trong nút giao. Ngắt đồng thời hai nét vàng ở miệng đường nhánh, nối mép qua ranh giới đường tự sinh, dùng chung cách tính mặt đường và vạch ở cua. Kiểm tra hình học 34 nút giao trên 3 tuyến mẫu, không còn đoạn vạch tim hoặc phân làn trong vùng giữa hai vạch dừng. Đạt 123/123 kiểm thử, build thành công có cảnh báo gói lớn, git diff --check sạch. Chưa lái thử trực quan trong cảnh 3D.

### 15/12/2026 · DAT · Gỡ giao hàng C1 khỏi giao diện

Bỏ mục nhận chuyến, GPS giao hàng, phiếu kết quả và nhật ký giao hàng C1. Ngừng tải và đồng bộ phiếu giao hàng khi vào DAT. Giữ nhật ký DAT và dữ liệu đã lưu. Đã kiểm tra mã giao diện, build thành công với cảnh báo gói lớn và git diff --check sạch.

### 15/12/2026 · DAT · Khám phá theo vùng

Thêm mục Khám phá cho phép chọn một, nhiều hoặc tất cả năm vùng. Tuyến chính lặp theo thứ tự lựa chọn, vùng ngoại vi sinh trong tập đã chọn. Mỗi chuyến dùng seed mới, không cộng km và không ghi đè chuyến DAT. Đã thử sinh từng vùng riêng, kiểm tra tải tiếp, quay lại, rẽ xa và bảo toàn dữ liệu DAT. Đạt 124/124 kiểm thử, build thành công với cảnh báo gói lớn, git diff --check sạch. Chưa thử giao diện trên trình duyệt.

### 15/12/2026 · DAT · Hoa thảo nguyên và đường vùng cao

Thêm hoa dại năm màu, lá và thân đung đưa theo đồng hồ mô phỏng. Sinh thông, đá, dốc và dải xóc trên tuyến chính, đường nhánh và vùng ngoại vi cao nguyên. Dùng chung độ cao cho xe và mặt đường, tăng rung thân xe ở đoạn xóc. Bỏ đoạn nối dài 0 m. Đã chụp hai cảnh trong Chrome, sửa lỗi cỏ xuyên đường và chụp lại đoạn xuống dốc. Đạt 125/125 kiểm thử, build thành công có cảnh báo gói lớn, git diff --check sạch. Chưa đo FPS hoặc lái liên tục trên thiết bị di động.

### 15/12/2026 · DAT và Phase 3 · Đường đèo và khởi động xe

Bỏ hiệu ứng xóc nhân tạo và biển báo tương ứng. Đường tự sinh vùng cao có bốn cua đổi hướng, lên dốc dài, qua đỉnh rồi xuống dốc. Giữ tim đường và mốc tính điểm tuyến DAT đã đăng ký. Khi mở DAT, khám phá, sa hình hoặc tập lại, xe người lái tắt máy và kéo phanh tay. Cập nhật hướng dẫn xuất phát. Đã xuất sơ đồ tim đường và độ cao từ tuyến mẫu, chạy 125/125 kiểm thử đạt, build thành công có cảnh báo gói lớn, git diff --check sạch. Chưa lái thử toàn tuyến đèo trong trình duyệt.

### 15/12/2026 · Phase 3 · Vạch tim đường sau dốc

Đổi vạch nét đứt sau chân dốc hướng tới bài vệt bánh xe sang màu trắng cùng màu vạch trên cầu. Giữ kích thước và khoảng cách các nét. Đạt 27/27 kiểm thử an toàn sa hình, build thành công với cảnh báo gói lớn, git diff --check sạch. Chưa kiểm tra trực quan trong trình duyệt.
