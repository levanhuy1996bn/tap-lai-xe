# Việt Nam Life

[Nhạc trên xe · Bản 55](docs/update-55.md) · Nhấn **P** trong chuyến để mở trình phát, **[** và **]** để chuyển bài.

[Đo WebGL và thử khôi phục cảnh trong Bản 54](docs/update-54.md)

Trước khi phát hành 13.6, chạy [SQL 037](supabase/migrations/202612160037_vehicle_prices.sql) sau 036 trên Supabase. Kiểm tra kết quả `prices_ready = true`. Hồ sơ cũ giữ Xforce khởi đầu và các xe đã có. Gara thu mua xe được phép bán theo 60% giá mới. Tin chợ giá cũ dưới một triệu hết hạn, đề nghị bạn bè sai giá cần rút rồi gửi lại.

Tiếp theo chạy [SQL 038](supabase/migrations/202612160038_traffic_tickets.sql) và kiểm tra `tickets_ready = true`. Không cần chạy lại 037 nếu đã có `prices_ready = true`. SQL 038 giữ nguyên phí và các khoản tồn trước đây, chỉ ghi chi tiết từ lúc cập nhật. Trong Nghề nghiệp, dừng xe rồi mở Điện thoại → Cứu hộ để thanh toán và xem lịch sử.

Sau 038, chạy [SQL 039](supabase/migrations/202612160039_service_jobs.sql) và kiểm tra `services_ready = true` trước khi triển khai frontend. Trong Nghề nghiệp → Bảng việc, chọn xe con để chở bệnh nhân (200 XP), xe tải C1 để cứu hỏa (300 XP), hoặc xe con hay tải C1 để thay lốp lưu động (150 XP). Dừng cách mỗi mốc tối đa 10 m, chạm nút nhiệm vụ và đợi thao tác kết thúc. Trang bị chỉ xuất hiện trong ca. Công viên không cần SQL riêng.

Trong game, vào Cài đặt → Hiển thị và âm thanh để chọn kênh radio, chỉnh xe lưu thông và môi trường riêng. Nếu có thanh đang ở 0%, chọn Bật âm thanh đường phố rồi đóng cài đặt. Để nghe nhạc tại quán cà phê, tắt radio và đến gần quán từ 6h đến trước 22h trong game. Trình duyệt cần một thao tác chạm hoặc nhấn phím. Báo trạm xe khách và buýt sông dùng chữ kèm chuông tùy chọn.

[Kiểm thử, triển khai và quay lui bản ứng viên 13.0.0](docs/phat-hanh-13.md)

Đăng nhập và mở **Khám phá → Chơi cùng bạn bè → Bang hội vận tải** để lập hội hoặc tham gia bằng mã mời. Chạy [SQL 036](supabase/migrations/202612160036_guilds.sql) sau 035 rồi [kiểm tra 036](docs/sql/check-036.sql) trước khi triển khai.

Khách có thể ôn lý thuyết, lái tự do trên sân sa hình, khám phá thế giới tự sinh và xem xe 3D. Khám phá chỉ hiển thị quãng đường trong chuyến hiện tại. Xem [tiến độ và lộ trình triển khai](TIEN-DO.md) hoặc [kế hoạch tổng thể](Vietnam-Driving-Online-Master-Plan.md).

## Rửa xe và vận tải

Dừng ô tô tại điểm **Gara · Rửa xe** trên bản đồ để làm sạch miễn phí. Mở **Nghề nghiệp → Kinh doanh → Công ty vận tải** để tuyển tài xế, chọn tuyến và giao xe dự phòng. Xem [bảng lãi, điều kiện mở và SQL 032](docs/duong-pho-12.md#123--công-ty-vận-tải).

## Luật đường phố và dịch vụ xe

Trong Nghề nghiệp, mở **Điện thoại → Cứu hộ** để kiểm tra uy tín, nộp phạt, mua bảo hiểm, sửa xe hoặc gọi xe kéo. Mở **M → Chọn địa điểm** để xem đơn giá xăng hoặc sạc và tiền nạp đầy. Xem [hướng dẫn 12.1–12.2.1 và SQL 031](docs/duong-pho-12.md).

## Chụp ảnh điện ảnh

Trong Nghề nghiệp, mở điện thoại (T) → Máy ảnh → Chụp ảnh điện ảnh. Trong Khám phá và Đoàn xe, mở Cài đặt → Camera → Chụp ảnh điện ảnh. Kéo để xoay và nâng góc máy, chỉnh tiêu điểm, độ mờ nền, giờ và thời tiết rồi tải JPG theo độ phân giải khung hình hiện tại. Ảnh không có HUD. Bấm X hoặc Esc để trở về góc lái.

Xe tạm ngừng điều khiển khi chụp. Thời hạn giao hàng vẫn chạy. Giờ và thời tiết chụp chỉ áp dụng cho ảnh của bạn.

## Sảnh chính

Từ sảnh 3D, chọn Nghề nghiệp, Khám phá, Gara hoặc Cộng đồng. Chạm tên tài xế để xem hồ sơ và đổi ngoại hình. Kéo để xoay góc nhìn. Mở cài đặt sảnh để tắt chuyển động hoặc bật nhạc và âm thanh môi trường.

- Khám phá có ba chế độ. Chọn Chơi một mình để tự thiết lập bản đồ. Chọn Thế giới trực tuyến để ghép theo vùng. Trong Chơi cùng bạn bè, tạo phòng hoặc dán liên kết mời. Phòng công khai hỗ trợ cả mã phòng, phòng riêng cần đầy đủ liên kết.
- Trường lái ẩn khỏi menu, vẫn mở lý thuyết, sân tập B và C1. Liên kết cũ `#ly-thuyet`, `#lai-tu-do`, `#sa-hinh` và `#xem-xe` vẫn hoạt động.
- Gara quản lý xe Nghề nghiệp. Showroom xem 3D, đổi màu xem thử, quan sát khoang lái và mở sân tập với mẫu xe phù hợp. Dừng tại phòng trưng bày trên bản đồ để xem xe rồi quay lại đúng chuyến.
- Sảnh ưu tiên công việc đang làm. Khám phá dùng bản lưu trên trình duyệt. Nghề nghiệp dùng trạng thái chuyến và trạm đã lưu, không lưu từng mét di chuyển. Điểm danh theo ngày Việt Nam. Ba ngày liên tiếp mở huy hiệu Chăm chỉ.

## Đồ họa và cảm giác lái · Phase 6.4.5

Trong Khám phá hoặc Nghề nghiệp, mở **Cài đặt mô phỏng → Hiển thị và âm thanh**. Chọn Thấp để tắt hậu kỳ, Trung bình cho một tầng bloom, Cao cho hai tầng, Ultra cho ba tầng và khử răng cưa đa mẫu. Máy thiếu hỗ trợ bộ đệm HDR dùng đường render trực tiếp. Chọn Mưa và 21 giờ để xem ánh đèn trên đường ướt. Camera đuổi theo thay đổi nhẹ theo tốc độ, tôn trọng tùy chọn giảm chuyển động của hệ điều hành.

- Xe tự do dùng giới hạn trên đường để cảnh báo. Vòng tốc độ chuyển đỏ khi vượt mức trong game. Sức kéo giảm dần gần 120 km/h với xe con và 100 km/h với xe tải, còn phụ thuộc số, dốc và hư hỏng. Các bài DAT vẫn giữ giới hạn riêng.
- Góc lái và tốc độ đánh lái giảm khi chạy nhanh. Nhả phím để trả lái nếu đang bật tự trả lái. Khi quay đầu chậm vẫn có thể đánh hết lái.
- Trên trục chính, R.420 và R.421 đánh dấu vào và ra khỏi khu đông dân cư theo từng chiều. Thông số và cách bố trí là mô phỏng trong game.

## Điện thoại trong Nghề nghiệp · Phase 11.1.1

Vào **Nghề nghiệp → Vào thế giới** hoặc tiếp tục nhiệm vụ. Bấm **T** hoặc biểu tượng điện thoại trên thanh lái. Dùng mũi tên hoặc Esc để quay lại, nhấn × để đóng. Phím T không đóng điện thoại khi đang nhập tin nhắn. Xe tạm dừng, thời hạn đơn vẫn chạy. Nút Bảng việc trong thế giới mở thẳng ứng dụng Việc làm.

- **Việc làm, GPS, Tin nhắn** cho phép chọn đơn hợp với xe, nhận việc, xem vị trí khách, trả lời nhanh theo mẫu và dẫn đường. Trả lời khách theo mẫu là mô phỏng.
- **Danh bạ** dùng mã kết bạn và tin nhắn riêng của Cộng đồng khi đăng nhập. Mở từ màn hình chính hoặc Tin nhắn → Tin nhắn bạn bè.
- **Thời tiết** xem thời gian, khu vực, điều kiện lái trong game.
- **Cứu hộ** tìm xưởng và trạm năng lượng trên bản đồ. Lên xe, dừng hẳn và xác nhận nếu muốn về gara. Đơn đang làm vẫn giữ thời hạn cũ.
- **Đặt xe** di chuyển nhanh cùng phương tiện tới một trong 8 trạm. Dừng hẳn xe khi không có nhiệm vụ và xác nhận phí 10.000 ₫. Trạm đến là nơi nhận việc tiếp theo.
- **Ngân hàng, Hồ sơ** hiển thị số dư, tối đa 20 giao dịch gần đây, cấp, XP, tài sản và lượt nhận quà. Sao kê khách được ghi từ phiên bản này.
- **Nhà đất** xem giá và chỉ đường đến nhà để mua tại chỗ. **Chợ xe** mua xe gửi về gara hoặc bán xe dự phòng khi không có nhiệm vụ. Giữ nguyên xe đang lái.
- **Máy ảnh** chụp khung hình 3D hiện tại và cho tải JPG về máy.

## Xe hai bánh có động cơ · Phase 6.3

Chọn **Khám phá → Xe hai bánh** để chạy thử miễn phí. Dừng hẳn để sạc hoặc đổ xăng. Trong **Gara**, cả hồ sơ mới và cũ có thể mua xe đạp điện (cấp 3, 1 triệu), xe số (cấp 5, 3 triệu) và tay ga (cấp 8, 6 triệu). Về bảng việc để lưu mức tiêu hao trước khi vào gara nạp lại. Hết pin hoặc xăng có cứu hộ miễn phí lên 10%.

- W tăng ga, A/D rẽ, F/S phanh trước/sau, Space phanh cả hai. Xe số có 4 số, C giảm và V tăng. L bật tắt đèn, Z/X bật xi nhan trái/phải, bấm lại để tắt. Khi dừng, Enter chuyển giữa dắt và lái, trừ lúc đang chở khách.
- Cả ba xe nhận đơn bưu kiện 18 kg và đồ ăn 7 kg. Xe số và tay ga có thêm cuốc xe ôm 65 kg. Chở nặng tăng tiêu hao, giảm gia tốc và kéo dài quãng phanh. Thông số phục vụ gameplay.

## Khởi nghiệp và điểm danh · Phase 6.2

- Hồ sơ mới nhận 20.000 ₫, xe đạp cũ và phòng trọ miễn phí tại nhà mái ngói. Trong Nghề nghiệp, nhận đơn báo hoặc bánh mì, bấm Nhận hàng khi dừng tại điểm nhận, theo GPS rồi dừng trong 10 m để giao. Xe đạp thể thao mở đơn giao theo lô. Gara ước tính số chuyến cho mẫu tiếp theo theo cước cao nhất trên bảng việc, chưa tính thưởng và thay đổi tuyến.
- Vào **Sảnh → Điểm danh** để xem lịch và nhận tiền vào ví Nghề nghiệp. Mỗi ngày nhận một lần, theo giờ Việt Nam. Mỗi tháng có quà 4.000 ₫ mỗi ngày, 12.000 ₫ vào ngày 7, 14, 21, 28 và 25.000 ₫ vào ngày cuối tháng, ưu tiên mức cuối tháng. Bảy lần nhận đầu kể từ khi có tính năng này được thêm tổng cộng 100.000 ₫. Không cần liên tiếp. Phần thưởng lưu cùng hồ sơ khách hoặc tài khoản tương ứng.
- Hồ sơ cũ giữ xe, nhà, cấp, chuyến, giá mua bán và cước cũ. Xe khởi đầu của hồ sơ mới không được bán.

## Xe đạp · Phase 6.1

Chọn **Khám phá → Xe hai bánh** để mượn xe cũ hoặc xe thể thao. Khi đang đi bộ trong Khám phá hoặc lái tự do Nghề nghiệp, có thể dùng menu **Mượn xe đạp**. Ô tô giữ ở điểm đỗ. Đạp xe trong phạm vi bản đồ đang tải quanh ô tô.

- W đạp, giữ thêm Shift để tăng sức. A/D rẽ, Q/R hoặc kéo màn hình để xoay camera. Thả W để trôi và hồi sức.
- F phanh trước, S phanh sau, Space phanh cả hai. Dừng rồi bấm Enter để dắt xe. W/S dắt tiến hoặc lùi, A/D xoay. Bấm Enter lần nữa để lên xe.
- Dừng và chọn **Trả xe** để đi bộ. Theo mũi tên về ô tô. Khám phá lưu vị trí xe mượn, chế độ dắt, quãng đường và sức bền. Lái tiếp luôn bắt đầu ở trạng thái đứng yên.

## Khám phá · Phase 1

Mở `/kham-pha` trên máy chạy Vite. Cùng mã thế giới, cùng thứ tự vùng và phiên bản bộ sinh sẽ dựng lại cùng mạng đường. Để trống mã nếu muốn tạo ngẫu nhiên. Chuyến mới thay thế vị trí cũ. Lái tiếp khôi phục xe dừng tại vị trí đã lưu. Mỗi trình duyệt có một ô lưu `vdo:explore` trong localStorage, ghi mỗi 5 giây và lúc rời chuyến. Chỉ lưu mã, phiên bản, vùng, gốc cửa sổ đường, tọa độ, hướng xe, mẫu xe và thời tiết. Khi bộ nhớ bị chặn hoặc phiên bản không khớp, vẫn có thể mở chuyến mới.

Nhấn M để tạm dừng. Kéo bản đồ để di chuyển, bấm gần đường để chọn đích, nhấn M để lái tiếp. Nét cam là GPS, xanh ngọc là đường đã đi. Nút Về điểm xuất phát tạo lại xe ở đầu cùng thế giới và đặt lại quãng đường phiên. GPS chia các đường đồng mức tại giao điểm bằng lưới 32 m, tìm đường A* trên vùng đã tải và tính lại khi đổi ô 4 m. Đích ngoài vùng hoặc cách đường hơn 35 m có thể chưa định tuyến được.

Kiểm tra bằng `node --test tests/explore.test.js` và `npm run build`. Triển khai bản build tĩnh như hiện tại, không cần migration. Quay lại bản build trước nếu cần, dữ liệu DAT cũ độc lập với ô lưu mới.

## Khám phá · Phase 2

Chạy `npm run dev`, mở `/kham-pha`, nhập mã `bien`, chọn Ven biển rồi Khu công nghiệp để thử hai cảnh mới. Chọn các vùng này trực tiếp để dùng chúng ngay. Tất cả dùng bảy vùng cho chuyến mới. Lái tiếp và cứu hộ giữ cách sinh năm vùng ban đầu nếu bản lưu cũ không chỉ định vùng.

- Nhấn M rồi chọn địa điểm trong danh sách hoặc bấm biểu tượng trên đường. Danh sách xếp theo khoảng cách thẳng, GPS tính đường đi thực tế trong vùng đã tải. Chỉ dẫn rẽ ước lượng theo độ cong tuyến trong 150 m tiếp theo.
- Dừng gần trạm ⚡ để đổ nhiên liệu hoặc sạc, gần G để sửa xe. Các điểm này miễn phí. Các biểu tượng khác là mốc định tuyến. Khi xe hết năng lượng hoặc hỏng hoàn toàn, dùng cứu hộ để trở về đầu bản đồ. Cứu hộ đặt lại tình trạng xe và quãng đường chuyến.
- Mở Cài đặt mô phỏng → Hiển thị và âm thanh để đổi giờ, bật tắt xe lưu thông hoặc chọn sương mù. Mức tiêu hao và hư hỏng là thông số trò chơi với tầm hoạt động rút ngắn. Xăng, pin và độ bền lưu cùng vị trí trên trình duyệt. Bản lưu cũ thiếu hai trường này nhận xe đầy năng lượng và nguyên vẹn.
- Cảnh bổ sung được dựng bằng hình học Three.js trong dự án. Không thêm mô hình, dịch vụ hay thư viện bên ngoài. Chạy `node --test tests/living-world.test.js tests/explore.test.js` để thử riêng. Triển khai và quay lui như bản tĩnh Phase 1. Không đổi schema hoặc gửi dữ liệu lên Supabase.

## Chạy thử

Cần Node.js 22 trở lên và trình duyệt có WebGL 2. Trên máy phát triển hiện tại, chạy `source "$HOME/.bash_profile"` trong cùng phiên shell trước khi dùng `npm` hoặc `nvm`.

```sh
npm install
npm run dev
```

Mở địa chỉ Vite in trong terminal. Dùng `npm run build` để tạo bản tĩnh trong `dist/`.

## Tài khoản và đồng bộ Supabase

1. Tạo `.env.local` từ [.env.example](.env.example). Điền Project URL và **Publishable key** trong Supabase. Khởi động lại Vite sau khi đổi biến môi trường.
2. Với dự án Supabase mới, áp dụng các [migration trong thư mục Supabase](supabase/migrations) theo thứ tự bằng SQL Editor hoặc Supabase CLI. Tiến độ, lịch sử và hạn mức được lưu theo tài khoản.
3. Trong **Authentication → Auth Hooks**, gắn `public.truong_lai_validate_signup` với **Before User Created**. Hook kiểm tra định danh nội bộ và chặn tạo tài khoản mật khẩu khi email đã có tài khoản Google. Trong **Authentication → Sign In / Providers**, cho phép tạo tài khoản, bật Email và tắt **Confirm email** cho luồng đăng ký mật khẩu. Chế độ mật khẩu hiện chưa có khôi phục qua email.
4. Để bật Google, tạo OAuth client loại Web trong Google Cloud. Dùng URL callback hiển thị trong nhà cung cấp Google của Supabase làm **Authorized redirect URI**. Nhập Client ID và Client Secret trong Supabase. Thêm URL gốc của game vào **Authentication → URL Configuration → Redirect URLs**, ví dụ `http://localhost:5173/` cho bản thử. Đặt `VITE_SUPABASE_GOOGLE_ENABLED=true` và chạy lại Vite. [Thiết lập Google OAuth cho Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)

### Bản 53 · Facebook và thiết bị lái

Xem [cấu hình Facebook, SQL 062, tay cầm, vô lăng và cảm biến](docs/update-53.md).

### Google OAuth cho dự án hiện tại

Trong [Google Auth Platform](https://console.cloud.google.com/auth/clients), tạo OAuth client loại **Web application**. Nếu chưa thiết lập, điền **Branding** và chọn **External** trong **Audience**. Khi ứng dụng ở chế độ thử nghiệm, thêm tài khoản Google sẽ dùng để thử vào **Test users** nếu Console yêu cầu.

| Trường trong Google Cloud | Giá trị khi chạy thử |
| --- | --- |
| Authorized JavaScript origins | `http://localhost:5173` |
| Authorized redirect URIs | `https://jqyjrneumdyddcieiyxj.supabase.co/auth/v1/callback` |

Nhập Client ID và Client Secret trực tiếp vào nhà cung cấp Google trong [Supabase Authentication](https://supabase.com/dashboard/project/jqyjrneumdyddcieiyxj/auth/providers). Client Secret chỉ lưu tại Supabase. Địa chỉ quay về app `http://localhost:5173/` đã được thêm trong **Redirect URLs** của dự án. Giữ Google tắt cho đến khi hoàn thành bước tách định danh ở mục 3.

Mục **Tài khoản** hiển thị lịch sử lý thuyết, sa hình và đường trường. Sau khi đăng nhập, có thể nhập tiến độ khách từ trình duyệt hiện tại. Ứng dụng lưu thay đổi cục bộ khi mất kết nối và thử đồng bộ lại khi kết nối trở lại.

## Lý thuyết hạng B

Chọn **Lý thuyết** trên thanh điều hướng. Có thể ôn đủ 600 câu, lọc theo 6 chủ đề hoặc 60 câu điểm liệt, tìm theo số câu hoặc từ khóa và làm lại câu sai. 20 đề luyện cố định giữ nguyên câu và thứ tự qua các lần làm. Đề ngẫu nhiên lấy câu theo tỷ lệ từng nhóm của hạng B.

Phần ôn chấm ngay khi chọn đáp án và đánh dấu câu điểm liệt. Trước khi mở đề cố định, chọn **Chấm từng câu** để xem đúng sai ngay hoặc **Chấm cuối bài** để xem kết quả sau khi nộp. Ở chế độ chấm từng câu, câu đã chấm giữ nguyên đáp án đã chọn. Đề ngẫu nhiên luôn chấm cuối bài. Mọi đề đều ẩn nhãn điểm liệt, kể cả khi xem lại từng câu sau khi nộp.

Cả hai loại đề có 30 câu, 20 phút, đạt từ 27 câu đúng và phải trả lời đúng câu điểm liệt. Ở chế độ chấm cuối bài, phải trả lời đủ 30 câu để tự nộp. Khi hết giờ, hệ thống tự nộp và chấm cả các câu còn bỏ trống. Tiến độ ôn tập, lượt đang làm và kết quả được lưu trong trình duyệt và đồng bộ khi đăng nhập.

### Nguồn dữ liệu

Bản này dùng ngân hàng Cục CSGT áp dụng từ ngày 01/06/2025 và cấu trúc đề 30 câu áp dụng đến hết ngày 28/02/2027. Đề cố định do ứng dụng biên soạn từ ngân hàng. [Bộ 600 câu hỏi](https://xaydungchinhsach.chinhphu.vn/600-cau-hoi-dung-cho-sat-hach-lai-xe-co-gioi-duong-bo-119250513095211625.htm) · [Công văn 2262/CSGT-P5](https://xaydungchinhsach.chinhphu.vn/huong-dan-su-dung-bo-600-cau-hoi-dung-de-sat-hach-lai-xe-co-gioi-duong-bo-119250513110514585.htm) · [Mốc chuyển tiếp 01/03/2027](https://xaydungchinhsach.chinhphu.vn/nhung-diem-moi-trong-sat-hach-lai-xe-119260703113320777.htm).

Tệp [questions-2025.json](src/theory/questions-2025.json) giữ số câu và trang PDF gốc. Hình minh họa được cắt và lưu trong `public/theory/csgt-2025/`. Chạy lại trình nhập với Python có `pdfplumber`, `pypdfium2` và `Pillow`, dùng [bản sao bộ câu hỏi](https://taplai.app/tai-lieu/bo-600-cau-hoi-sat-hach-lai-xe-cuc-csgt.pdf) và [bản sao công văn đầy đủ phụ lục](https://taplai.app/tai-lieu/cong-van-2262-csgt-p5-huong-dan-bo-600-cau.pdf).

```sh
python3 tools/import-theory.py questions.pdf rules.pdf
```

## Sa hình hạng B

Chọn bài trong menu **Sa hình**. Mỗi lượt bắt đầu với 100 điểm và trừ 5 điểm khi bánh cán một vạch. Bảng lỗi ghi thời điểm và sơ đồ đánh dấu vị trí cán vạch.

Chọn **Thi liên hoàn** để đi qua sáu bài theo thứ tự **Nhường người đi bộ → Ngang dốc → Qua vệt bánh → Ghép dọc → Ghép ngang → Đường sắt**. Lượt thi ẩn điểm căn, dùng một đồng hồ 18 phút và đạt từ 80/100 khi hoàn thành cả sáu bài. Nút **Âm báo** bật hoặc tắt chuông và giọng báo.

### Ba bài dừng xe

Dừng với cản trước nằm trước vạch trong khoảng **0–50 cm**. Ở bài ngang dốc, giữ phanh đến lúc sẵn sàng khởi hành, nhả phanh và lên ga ngay. Lái qua vạch trong 30 giây và tránh tụt dốc quá 50 cm. Ở bài đi bộ và đường sắt, tiếp tục sau khi đã dừng, rồi lái qua vạch ra.

### Ghép xe dọc

1. Vào số **D** (phím **1**) và tiến thẳng. Dùng đồng hồ khoảng cách và sơ đồ để dừng khi trục bánh sau ngang mốc vàng.
2. Giữ phanh, vào **R** (**2**) và giữ **D** để hết lái sang phải. Thả phanh cho xe tự bò lùi.
3. Khi xe gần song song với vạch ô, thả phím đánh lái. Dùng gương hoặc góc nhìn từ trên để lùi tiếp, chỉnh lái nhẹ khi cần.
4. Khi cả xe đã nằm trong ô, dừng và về **P** (**4**).

### Ghép xe ngang

Tiến thẳng đến khi trục bánh sau ngang mốc vàng, rồi giữ phanh và vào **R**. Đánh hết lái phải, thả phanh cho xe lùi chậm đến mốc **Đổi lái** trên sơ đồ. Giữ phanh khi đánh hết lái trái, rồi thả phanh để lùi tiếp. Dừng và về **P** khi xe song song với lề và nằm gọn trong ô.

### Qua vệt bánh

Vào **D** và bò chậm. Căn giữa xe theo đường chấm vàng để bánh trước và bánh sau bên phải đi giữa hai vạch. Bấm **C** để nhìn từ trên cao khi cần. Khi cả hai bánh phải đã qua vệt, đưa đuôi xe qua vạch đích, dừng trong vùng đánh dấu và về **P**. Nếu bỏ qua vệt, lùi về trước vệt để căn lại.

Giữ **W** hoặc **↑** để tăng ga, **S** hoặc **Space** để phanh, và **←/→** để đánh lái. Khi xe tự động đã nổ máy, giữ **Space** đến khi xe dừng rồi chọn **D** để tiến, **R** để lùi, **N** về mo hoặc **P** để đỗ. Mỗi lần bấm **X**, góc nhìn chuyển một bước theo vòng Ghế lái → Sau xe → Từ trên → Chéo bên → Trước xe → Khoang lái → Ghế lái. Trong bài luyện riêng, bấm **G** để bật hoặc tắt điểm căn.

### Phase 5.10 · Ánh sáng và cảnh quan

Trong Khám phá, chọn Đô thị với mã `street`. Vào Cài đặt mô phỏng → Hiển thị và âm thanh, đổi giờ giữa 8h, 18h và 21h để so sánh bóng cây, màu trời, đèn đường và ánh sáng cửa sổ. Chọn chất lượng Chuẩn hoặc Cao để xem bóng nắng quanh xe. Ở nông thôn có nhà mái ngói và cửa chớp.

### Phase 5.9 · Sinh hoạt ven đường

Mở Khám phá, nhập mã `village` và chọn riêng Nông thôn để thử chợ làng. Mã `street` với riêng Đô thị có cửa hàng tiện lợi và bãi đỗ. Bấm M, chọn địa điểm để dẫn đường. Trong Cài đặt mô phỏng → Hiển thị và âm thanh, đổi giờ trong game để xem chợ mở 05–12h và 15–19h, cửa hàng mở 06–23h. Chợ và cửa hàng là cảnh sinh hoạt, chưa có mua bán. Bãi đỗ công cộng kiểm tra thân xe trong ô giữa khi xe dừng.

Giờ cao điểm tăng mật độ xe theo vùng và số người đi dạo. Nhân viên trạm chào khi người lái tới gần và giảm tốc. Ở bến xe, khách xuống trước khi người chờ lên. Không cần migration.

### Phase 5.8 · Giao thông tự động

Trong Khám phá và Nghề nghiệp, xe trên đường chính tính khoảng cách bám theo tốc độ xe trước và thời tiết. Xe đang ở làn ngoài có thể chuyển sang làn trong để vượt và trở về khi đủ khoảng trống. Trên đường hai chiều, xe kiểm tra tầm nhìn, xe đối diện, cầu và nút giao trước khi vượt. Xe máy có thể lách qua xe đạp trong cùng nửa đường nếu đủ rộng.

Khi lối ra bị tắc, xe chờ trước vạch dù đèn đã xanh. Người đã bước xuống vạch sang đường tiếp tục đi khi đèn đổi nếu lối đi trống. Xe trên các vòng đường nhánh kiểm tra cả xe khác và người đi bộ. Các quyết định này chạy tại máy người chơi, không cần migration. Dùng `node --test tests/traffic-ai.test.js` để chạy riêng sáu tình huống.

### Phase 5.7 · Cảm giác lái trên đường

Trong Khám phá và Nghề nghiệp, thử cùng một khúc cua trên đường khô rồi chuyển sang mưa. Độ bám đổi dần trong vài giây. Ở tốc độ thấp xe vẫn phản hồi trực tiếp để dễ đỗ. Khi đi nhanh, xe tải đổi hướng chậm hơn xe con. Quệt nhẹ dọc vật cản có thể trượt tiếp nếu đường trống. Mức va đập tính theo tốc độ hướng vào vật cản.

Chọn Sau xe để xem nước hoặc tuyết bắn sau bánh. Tùy chọn giảm chuyển động của hệ điều hành ẩn hiệu ứng này. Bật **Âm thanh xe, lốp và môi trường** trong cài đặt rồi thao tác lái để nghe tiếng động cơ và mặt đường. Đây là mô phỏng đơn giản cho trò chơi. Phase này không yêu cầu migration.

### Nghề nghiệp · Phase 5.6

Mở `/nghe-nghiep`. Khách dùng localStorage riêng `vdo:career:guest:1`. Tài khoản dùng RPC Supabase sau khi áp dụng lần lượt `202612150009_vdo_career.sql`, `202612150010_career_stops.sql`, `202612150011_career_garage.sql`, `202612150012_career_jobs.sql`, `202612150013_career_branches.sql`, `202612150014_career_start.sql`, `202612150015_powered_bikes.sql`, `202612150016_career_phone.sql`, `202612150017_career_routes.sql`, `202612150018_career_estate.sql`, `202612150019_career_business.sql` và `202612150020_career_social.sql`. Không nhập tiền, XP hoặc xe khách vào tài khoản. Khám phá và sân tự do vẫn độc lập.

Mở **Nghề nghiệp → Kinh doanh** hoặc **Gara → Kinh doanh** khi không có chuyến. Mỗi cơ sở cần vốn và XP. Quán ăn, cửa hàng, gara sửa xe và trạm xăng có thể tự vận hành. Công ty giao hàng cần tài xế và xe dự phòng. Chọn xe đúng sở trường của tài xế để tăng doanh thu. Xe ban đầu, xe đang lái, xe hết năng lượng, hỏng hoàn toàn hoặc đã phân công không thể nhận ca.

Ca kéo dài 4 giờ thực kể cả khi đóng game. Sau ca, mở cơ sở và chọn **Nhận lãi** để cộng tiền, trả xe và kết thúc hợp đồng tài xế. Sổ thu chi hiển thị ca gần nhất và tổng thu chi từ khi mở cơ sở. Phần lãi đã nhận chưa trừ vốn đầu tư. Hồ sơ khách dùng đồng hồ thiết bị. Tài khoản online dùng thời gian máy chủ để xác nhận thanh toán. Migration 019 giữ RPC cũ ở chế độ riêng tư để dùng lại các thao tác trước 6.8.

Trong Khám phá và Nghề nghiệp chơi đơn, nhấn **M → Chọn địa điểm → Đang diễn ra** để tìm sự kiện. Biểu tượng ★ xanh chỉ hoạt động ven đường, dấu ! đỏ chỉ sự cố. Chọn sự cố sẽ dẫn đến điểm quan sát cách đó khoảng 30 m. GPS ưu tiên đường vòng khi tuyến đi cắt qua sự cố.

Chợ sáng từ 5–10h, tan học từ 11–12h và 16–18h, lễ hội từ 18–20h, phố đêm từ 20–2h. Đổi giờ trong **Cài đặt mô phỏng → Hiển thị và âm thanh**. Mỗi khu vực có tối đa một hoạt động và một sự cố. Sự cố thay đổi theo vùng và từng khung 4 giờ. Mưa ở ven biển hoặc nông thôn ưu tiên ngập đường. Rời xa khu vực đang đứng để cảnh mới có thể xuất hiện an toàn.

Trong **Nghề nghiệp → Nhà ở**, vào phòng trọ hoặc nhà đã mua. Cũng có thể dừng ở địa chỉ tương ứng khi lái tự do để vào nhà. Chọn món đồ rồi chọn ô + để mua hoặc di chuyển. Mỗi nhà có một bộ đồ riêng. Ngủ đặt giờ thức dậy tiếp theo và đổi điểm xuất phát. Trong **Sân xe**, chọn xe từ gara và ô đỗ, sau đó chọn **Lái xe này**. Mỗi xe chỉ được giữ một ô.

Chỉ cho thuê nhà đã mua khi sân trống và nhà không phải điểm xuất phát. Một hợp đồng kéo dài 24 giờ thực. Mở lại hợp đồng để lấy nhà và nhận 5% giá nhà một lần. Thời gian trong game không ảnh hưởng đến hạn thuê.

Ở bảng việc hoặc điện thoại, mở **Ghép đơn** để xem hai điểm giao gần trạm nhận cùng tiền từng chặng. Nhận hàng một lần, giao xong đơn đầu có thể về bảng việc và tiếp tục từ trạm vừa giao. Với đơn giao tận tay bằng ô tô, đỗ trong ô bên phải theo mũi tên rồi nhấn Enter để bê hàng tới người nhận trong phạm vi 3 m. Chọn tải C1 tại gara để nhận tuyến xe buýt từ bảng việc chính khi đủ 250 XP.

Gara lưu nâng cấp, mâm, tem, màu sơn, năng lượng và hư hỏng theo từng xe. Tình trạng xe được ghi khi đón hoặc nhận hàng, hoàn thành chuyến và chủ động về bảng việc. Bảo dưỡng trong gara dùng tiền ảo. Cứu hộ xe hết năng lượng hoặc hỏng hoàn toàn chỉ khôi phục mức tối thiểu. Nếu bán xe đang chọn, hệ thống chuyển về xe ban đầu. Biển số vẫn lưu riêng trên thiết bị.

Trong **Gara → Phối thử 3D**, chọn ô trống trước khi chỉnh xe rồi bấm **Lưu bản**. Chọn một bản đã lưu để xem lại. Nút **Áp dụng cấu hình** dùng kiểu mâm, gầm, đèn nội thất, chế độ sang số và hệ thống treo cho lần lái Nghề nghiệp tiếp theo, tùy mẫu xe. Dùng các nút lưu riêng cho sơn, màu mâm và tem. Dự toán tính tổng giá các bậc còn thiếu. Chỉ nút mua ở **Nâng cấp hiệu suất** mới mua phụ tùng.

Ba ô phối và cấu hình đang áp dụng lưu trong localStorage theo tài khoản và mẫu xe (`vdo:builds:1:`), không đồng bộ sang máy khác. Trò chơi chỉ đọc các tùy chọn có sẵn khi lái. Tiền, XP, xe sở hữu và bậc nâng cấp online vẫn do Supabase xác nhận.

Để thử âm thanh định hướng, bật âm thanh động cơ và xe lưu thông trong Khám phá, chỉnh âm lượng đường phố rồi xoay góc nhìn khi xe khác đi ngang. Âm thanh xe AI trong bán kính 52 m thay đổi theo hướng nhìn, vận tốc tương đối và khoảng cách. Nhấn L hoặc J để nghe công tắc đèn và gạt mưa.

Khi chọn ô tô, giao bưu kiện và giao đồ ăn mở ngay. Taxi mở ở 50 XP, giao nhanh ở 100 XP, cứu hộ kích bình ở 150 XP và khách VIP ở 300 XP. Taxi và VIP yêu cầu xe con, tính từ 5 sao, trừ 1 khi trễ, 1 khi dừng cách đích trên 3 m và 2 khi phát sinh hư hỏng. Giao nhanh đúng giờ thêm 30.000 đồng. Đồng hồ chạy từ lúc nhận đến khi bàn giao xong kể cả thời gian tạm dừng. Hoàn thành 3 chuyến trong ngày thưởng 60.000 đồng, 12 chuyến trong tuần thưởng 250.000 đồng. Tự cộng một lần mỗi kỳ theo giờ Việt Nam, tuần bắt đầu thứ Hai.

 Mỗi 100 XP lên một cấp và nhận thêm 50.000 đồng ảo. Nhận việc rồi theo GPS, dừng trong 10 m và bấm nhận. Với đơn không cần xuống xe, dừng ở đích rồi bấm giao. Nếu cách đích tối đa 3 m sẽ được thêm 10 XP. Đúng giờ và không tăng hư hỏng từ lúc nhận thêm 5 XP. Tiếp tục chuyến từ đầu chặng gần nhất hoặc nhận việc mới từ nơi vừa giao. Gara cho mua, bán lại với 60% giá, chọn và đổi màu xe giữa các chuyến. Xe ban đầu không bán được. Các khoản tiền là tiền ảo.

Kiểm thử SQL độc lập bằng cách cài `@electric-sql/pglite` vào thư mục tạm, sao chép `tests/integration/career-pg.mjs` vào thư mục đó và chạy tệp với Node từ thư mục gốc repo. Bài thử tạo database trong bộ nhớ và giả lập auth.uid(). Không cần khóa Supabase. Nếu thay đổi seed hoặc điểm dịch vụ cần đồng bộ tọa độ và thời gian tối thiểu trong RPC. Vị trí do trình duyệt báo nên chưa dùng thưởng cho xếp hạng cạnh tranh.

### Bạn bè và chuyến nhóm · Phase 6.9

Trong **Cộng đồng → Bạn bè**, chia sẻ mã 12 ký tự và chấp nhận lời mời. Hai bên đã kết bạn có thể nhắn riêng, chia sẻ quyền xem nội thất từng nhà và chào bán xe. Danh sách tự cập nhật sau mỗi 8 giây khi trang đang hiển thị. Hủy kết bạn xóa cuộc trò chuyện của hai bên, quyền thăm nhà và đề nghị chưa hoàn tất. Không thể xem nhà đang cho thuê.

Xe dự phòng có giá giao dịch bằng 75% giá mới. Người mua phải có đủ XP, tiền và chưa sở hữu mẫu xe đó. Hai bên dùng cùng bảng giá và không có chuyến nghề nghiệp đang làm. Đề nghị hết hiệu lực nếu hồ sơ người bán thay đổi. Xe chuyển cùng tình trạng, màu sơn và nâng cấp. Xe ban đầu, xe đang lái hoặc đã phân công cho tài xế không được bán.

- Trong bảng đoàn, hai xe dừng cách nhau tối đa 15 m. Một người chọn **Xin đi cùng**, người kia chọn **Đồng ý chở**. Dừng xe để trả khách. Hành khách không tích lũy quãng đường xếp hạng.
- Trưởng đoàn và ít nhất một tài xế bấm **Sẵn sàng** và dừng trong vòng 120 m. Chọn **Phượt 3 chặng** hoặc **Giao hàng nhóm**. Tất cả tài xế tham gia phải cùng dừng trong 12 m ở từng điểm. Khi mất mạng, máy chủ giữ chỗ 35 giây. Nếu một tài xế rời hẳn khi đang chạy, chuyến nhóm bị hủy.
- Giao hàng nhóm trả mỗi tài xế đã đăng nhập 277.200 đ khi có 2 xe, 240.000 đ khi có 3 xe và 220.000 đ khi có 4 xe. Nếu có tài xế khách, cả nhóm chạy tập. Mỗi tài khoản phải chờ 10 phút sau lần nhận thưởng trước.

### Đoàn xe trên Vercel và Supabase · Phase 6.9.1

1. Khi cơ sở dữ liệu đã ở 020, chạy một lần toàn bộ [migration 021](supabase/migrations/202612150021_convoy_realtime.sql) trong Supabase SQL Editor. Kiểm tra kết quả có phiên bản 021 và ba cột còn lại đều có giá trị.
2. Trên Vercel, đặt `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` của cùng dự án rồi triển khai lại. Chỉ bật `VITE_SUPABASE_GOOGLE_ENABLED` khi đã cấu hình Google. Không đưa service role vào frontend. Không cần VPS hay chạy `npm run convoy`.
3. Mở `/doan-xe` trên hai trình duyệt với hai tài khoản khác nhau hoặc khách. Tạo phòng riêng, chọn **Mời bạn**, mở liên kết ở trình duyệt kia. Thử di chuyển, đi chung xe và ngắt mạng ngắn rồi nối lại trong cùng tab. Phòng công khai tự ghép tối đa 4 người.
4. Kiểm tra `/cong-dong` sau khi đăng nhập và chọn đội. Top 10 theo tháng tính từ dữ liệu PostgreSQL mới. Không tự nhập lịch sử SQLite cũ. Ngày đổi lúc 07:00 Việt Nam, mục tiêu 1 km ngày thường và 3 km cuối tuần.

Realtime dùng Broadcast tối đa 5 lần/giây và Presence. Khi kênh lỗi, xe cập nhật chậm qua RPC mỗi 3 giây. PostgreSQL kiểm tra phiên, thời gian, dịch chuyển và trả thưởng. Vị trí vẫn đến từ trình duyệt nên chưa thể loại trừ gian lận. Theo dõi lưu lượng Realtime và tải RPC khi tăng số người chơi.

### Biển số cá nhân · 11.8.1

1. Sau migration 029, chạy [030](supabase/migrations/202612160030_personal_plates.sql) trên Supabase trước khi phát hành giao diện. Kết quả cần có `version = 030`, `plates_ready = true` và `convoy_verified = true`. Các biển cũ do trình duyệt gửi vào phòng sẽ bị xóa khỏi ghế đang kết nối, phòng vẫn giữ nguyên.
2. Chạy [kiểm tra 030](docs/sql/check-030.sql). Cả ba cờ phải là `true`, hai bộ đếm phải bằng 0. Không có biến môi trường mới.
3. Đăng nhập, chọn ô tô sở hữu trong **Gara cá nhân** khi không có đơn đang chạy. Nhập biển, kiểm tra số chuẩn hóa và phí, chọn **Đăng ký biển** rồi xác nhận. Ví dụ `99a12345` thành `99A-123.45`. Trạng thái còn trống chỉ được xác nhận khi ghi giao dịch.
4. Chọn **Đang dùng** để đổi giữa các biển đã mua cho cùng mẫu xe miễn phí. Biển vẫn thuộc tài khoản khi bán xe, có thể dùng lại khi mua lại mẫu đó. Vào lại đoàn để nhận biển đang dùng. Khách hoặc xe chưa đăng ký hiện VDO. **Lưu bản thử** chỉ lưu trên trình duyệt để xem trong Showroom, không giữ chỗ.

Phí bằng tiền trong game, xét năm chữ số cuối theo mức cao nhất. Ngũ quý 5.000.000 ₫, đuôi tứ quý hoặc năm số tiến liên tiếp 1.500.000 ₫, đuôi tam hoa hoặc số đối xứng 500.000 ₫, còn lại 150.000 ₫. Máy chủ tính phí trong `vdo_career`. Chỉ mục duy nhất trên `vdo_ledger.kind` với hành động `plate` bảo vệ quyền sở hữu. Giữ các giao dịch này khi bảo trì dữ liệu. `vdo_profiles.plates` lưu danh sách từng mẫu xe, biển đang dùng ở đầu danh sách.

### Thế giới mở · Phase 7.3–7.5

- Trong cài đặt lái, bật **Âm thanh xe, lốp và môi trường** rồi chỉnh **Âm lượng khi lái**. Nhấn phím lái để kích hoạt âm thanh. Chuyển từ góc lái sang góc ngoài để nghe khác biệt khi trời mưa.
- Xe AI tính khoảng vượt theo tốc độ, giảm vượt gần người đi bộ và chờ đủ khoảng trống khi hàng xe bắt đầu di chuyển.
- Mở bản đồ bằng **M**, chọn **Chọn địa điểm → Điểm đến vùng miền**. GPS dẫn đến điểm dừng ngoài công trình. Địa điểm xuất hiện khi vùng đang tải có mặt bằng phù hợp. Các công trình mới chưa có nội thất hoặc giao dịch.

### Nhân vật, nội thất và kinh doanh · Phase 7.6–7.8

- Sau 021, chạy toàn bộ [migration 022](supabase/migrations/202612150022_regional_business.sql) trong Supabase SQL Editor trước khi triển khai lại Vercel. Kiểm tra dòng 022 có vdo_profiles và vdo_ledger. Đây là bản cập nhật hàm vdo_career. Không cần thêm biến môi trường.
- Khi dừng xe nhấn **Enter** để xuống hoặc dắt xe rồi chọn **Tủ đồ**. Khi đi bộ trong đoàn có thể vẫy tay trong bán kính 40 m quanh xe. Nhân vật của người khác cần Realtime Broadcast hoạt động.
- Trong lái đơn, đi bộ hoặc dắt xe đến cách công trình dưới 7 m. Chọn **Vào** để nhận kỷ vật ở 7 loại điểm vùng miền, chợ và cửa hàng đang mở. Kỷ vật và trang phục lưu riêng trên trình duyệt. Mở **Nghề nghiệp → Vào phòng → Xem nhà 3D** để xem đồ đã bố trí và kệ kỷ vật.
- Trong **Nghề nghiệp → Kinh doanh**, đầu tư tiệm hoa từ 120 XP hoặc nhà trà từ 300 XP. Thuê nhân viên tại chỗ không cần xe dự phòng. Chọn đúng chuyên môn để tăng doanh thu. Sau 4 giờ thực, nhận lãi để trả lương và kết thúc ca. Công ty giao hàng vẫn cần tài xế và xe.

### Gặp người chơi và đồng bộ tài khoản từ bản 023

Sau khi xác nhận đã chạy 022, chạy toàn bộ [migration 023](supabase/migrations/202612150023_world_sync.sql) trong Supabase SQL Editor. Kiểm tra dòng kết quả có 023, vdo_cloud, vdo_avoid và vdo_worlds(uuid), rồi triển khai lại Vercel. Giữ nguyên cấu hình Supabase và Realtime của bản 021.

- Trong Khám phá, chọn Thế giới trực tuyến và chọn một trong 7 vùng. Mỗi phòng tối đa 4 xe. Dùng danh sách đoàn để chào, định vị, báo cáo hoặc chặn. Khi hai bên đã đăng nhập, chặn sẽ ẩn người đó trên máy này và ngăn ghép chung lần sau. Có thể bỏ chặn ở sảnh Đoàn xe.
- Trong Gara hoặc Nghề nghiệp, mở trạng thái đồng bộ. Chọn Nhập bản lưu cũ nếu cần lấy ngoại hình còn thiếu, kỷ vật và dấu khám phá từ phiên khách. Từ 024, bảo dưỡng xe tài khoản do máy chủ quản lý. Khi hai máy sửa cùng một mục, so sánh và chọn bản muốn giữ. Tiền, XP và tài sản do máy chủ quản lý riêng.
- Sau triển khai, thử hai tài khoản vào chung vùng, chặn rồi vào lại bằng liên kết. Dùng cùng một tài khoản trên hai máy để thử đổi áo khi mất mạng rồi kết nối lại. Kiểm tra sổ giao dịch sau khi gửi lại yêu cầu nhận thưởng. Giới hạn quãng đường theo thời gian và tốc độ chỉ giúp giảm gian lận vì máy khách vẫn gửi dữ liệu di chuyển.

### Chuyến đầu và điều khiển cảm ứng

Từ sảnh, mở **Hướng dẫn cho người mới** rồi chọn **Bắt đầu tập lái**. Làm theo sáu bước trên màn hình. Trên điện thoại, giữ Phanh bằng một ngón và dùng ngón còn lại để nổ máy, chọn số D rồi hạ phanh tay. Chuyến tập không thay thế vị trí Khám phá đã lưu.

Nhấn bánh răng ở góc trên khi lái.

- **Điều khiển** cho phép chọn vô lăng hoặc nút trái phải, tự trả lái, góc xoay và số vòng theo xe. Cấu hình này dùng chung cho Trường lái và Khám phá.
- **Camera** dùng để đổi góc nhìn, bật gương hoặc thu phóng khung lái.
- **Hiển thị và âm thanh** có chất lượng đồ họa, tự điều chỉnh độ phân giải và hiện FPS. Khi khám phá, đèn xe và gạt mưa mặc định chạy tự động. Có thể chuyển từng mục sang luôn bật hoặc luôn tắt tại đây. Còi ô tô mặc định bật riêng. Nhấn K để bấm ngắn hoặc giữ K để kéo dài trong Khám phá và Trường lái. Kiểm tra **Còi xe (K)** và **Âm lượng khi lái** nếu không nghe thấy.

- **Xi nhan và cảnh báo** có tiếng tích tắc mặc định cho ô tô trong Khám phá và sa hình. Bấm 1 hoặc 2 để báo rẽ trái hoặc phải, H để bật cảnh báo. Bấm lại để tắt. Có thể tắt riêng trong Hiển thị và âm thanh.

### Bản 024 · Bảo vệ tiến độ và kinh tế game

Đọc [hướng dẫn triển khai và phục hồi](PHASE-8.3.md) trước khi nâng cấp. Sau 023, sao lưu rồi chạy [migration 024](supabase/migrations/202612150024_integrity.sql) và [kiểm tra quyền, sổ cái](docs/sql/check-024.sql) trước khi triển khai Vercel. Không thêm biến môi trường.

Nghề nghiệp online cần kết nối khi di chuyển để ghi nhận hành trình. Nếu máy chủ chưa xác nhận chặng giữa, tiếp tục lái theo hướng dẫn và thử giao lại. Chơi thử trên máy không chuyển tiền, XP hay xe sang tài khoản.

### Phase 8.4 · Xe giao thông 3D

Xe buýt xanh dùng thân liền cho cả giao thông và nhiệm vụ chở khách. Xe khách đường dài, xe trung chuyển và xe ben được chọn ngẫu nhiên trong luồng giao thông. Từ 8.5, ba mẫu này cũng có trong Gara.

Khi chạy Vite cục bộ, mở `/tests/integration/transit.html` để xem bốn mẫu. Thêm `?turn=0` để kiểm tra mặt bên hoặc `?turn=0.68` để xem đuôi xe. Chạy `node --test tests/transit.test.js` để kiểm tra độ liền thân xe, vị trí trục bánh và loại trạm dừng.

### Phase 8.5 · Xe chuyên dụng

Chạy [025](supabase/migrations/202612150025_work_vehicles.sql) sau [024](supabase/migrations/202612150024_integrity.sql) trên Supabase trước khi đưa bản mới lên Vercel. Vào Gara mua hoặc chọn xe, mở Bảng việc để nhận chuyến hoặc lái tự do. Giá và cấp dưới đây áp dụng cho hồ sơ khởi đầu bằng xe đạp. Hồ sơ cũ giữ thang giá riêng.

| Xe | Cấp | Giá | Công việc |
|---|---:|---:|---|
| Trung chuyển | 22 | 80 triệu | Đưa đón công nhân, trung chuyển khách cảng |
| Ben | 28 | 135 triệu | Chở cát san lấp, chở đá cấp phối |
| Khách đường dài | 31 | 170 triệu | Chở khách liên tỉnh, chở đoàn tham quan |

Cước tính thêm theo quãng đường. Có thể bán lại trong Gara với 60% giá mua. Chưa hỗ trợ chuyển nhượng ba xe này giữa người chơi.

### Phase 8.8–8.9 · Đỗ xe và giao tận tay

Chạy [SQL 026](supabase/migrations/202612150026_delivery_economy.sql) sau 025 rồi triển khai giao diện cùng phiên bản lên Vercel. Nên hoàn tất các đơn đang chạy trước khi cập nhật. Client cũ thiếu góc xe nên không thể xác nhận đơn giao tận tay sau khi chạy 026. Tải lại game sau khi triển khai.

- Với trà sữa bằng ô tô, nông sản, vật liệu và thu gom rác, hướng đầu xe theo mũi tên trắng và đỗ sát lề phải phía khách. Ô chuyển xanh khi xe dừng hẳn, cách tâm tối đa 3 m, lệch ngang tối đa 0,95 m và lệch hướng tối đa khoảng 26 độ.
- Nhấn Enter hoặc chạm Xuống xe. Nhân vật cầm hàng tự động. Dùng WASD hoặc nút di chuyển tới phạm vi 3 m quanh khách, chọn Bàn giao tận tay. Đến gần cửa xe và nhấn Enter để trở lại. Enter cũng thay E khi chuyển giữa lái và dắt xe hai bánh.
- Giá trên bảng việc đã gồm phí. Ô tô thường được thêm 20 ₫ mỗi mét vượt 500 m và 20.000 ₫ cho đơn giao tận tay. Ba xe chuyên dụng vẫn tính 25 ₫ mỗi mét từ đầu tuyến. Xe hai bánh giữ cước riêng.
- Hồ sơ khởi đầu bằng xe đạp áp dụng hệ số 9 cho cước ô tô và phí giao tận tay, đồng thời áp dụng hệ số 9 cho chi phí nạp năng lượng và sửa ô tô. Hồ sơ cũ giữ phí dịch vụ cũ. Giá mua và bán lại không đổi.

Trong **Nghề nghiệp**, mua đất tại Bến Suối hoặc Vườn Trúc, xây nhà từ bảng việc rồi vào **Sân xe → Gara 3D** để đi bộ chọn xe. Xem [giá xây nhà, nâng sân lên 9 ô và SQL 033](docs/duong-pho-12.md).

Trước khi triển khai 12.7 và 12.8, chạy [SQL 034](supabase/migrations/202612160034_missions_market.sql) sau 033 rồi [kiểm tra 034](docs/sql/check-034.sql). Xem [mốc thưởng và cách giao dịch ô tô](docs/duong-pho-12.md). Chợ xe giữa người chơi yêu cầu đăng nhập.

Bản 12.8.1 và 12.9.1 thêm địa điểm đô thị, tùy chỉnh nhân vật và xem cận mặt trong Tủ đồ. Chạy [SQL 035](supabase/migrations/202612160035_avatar_styles.sql) sau 034, [kiểm tra đồng bộ](docs/sql/check-035.sql) trước khi triển khai. Xem [giờ hoạt động và hướng dẫn Tủ đồ](docs/duong-pho-12.md).

## Sitemap và tài liệu cho AI

Vite tự tạo `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/index.md` và các bản HTML, Markdown trong `/so-tay/`. Dữ liệu dùng chung với [Hướng dẫn](src/game/guide-data.js) và [bài tập đầu tiên](src/game/first-drive.js). Cập nhật tên miền chính trong [src/game/routes.js](src/game/routes.js) khi đổi domain. Không sửa trực tiếp tệp trong dist. Chạy `node --test tests/discovery.test.js` để đối chiếu liên kết.

Sitemap gồm 12 URL chính thức (trang chủ, 7 trang tính năng và 4 bài sổ tay). Mục Chơi cùng bạn bè có đường dẫn riêng /doan-xe trong Khám phá. Cờ showSchool trong src/game/routes.js điều khiển việc hiển thị Trường lái ở menu, sitemap, llms.txt và sổ tay công khai. Các trang ẩn vẫn mở được trực tiếp. Khi thêm màn chơi công khai, cập nhật danh sách trong `src/game/routes.js`, giao diện trong `src/main.jsx`, quy tắc tải lại trong `vercel.json` và kiểm thử discovery. Các link cũ như `/#gara` vẫn mở được. Mã mời riêng nằm trong phần sau dấu # và không xuất hiện trong sitemap.
