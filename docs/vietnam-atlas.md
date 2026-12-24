# Bản đồ Việt Nam · 24/12/2026

Trong chế độ một người, lên xe tại Bắc Ninh, nhấn **M → Bản đồ Việt Nam → Đặt GPS đến Hà Nội**. Bản đồ đóng lại. Lái xe hoặc chọn **Tự lái GPS** ngay trong thế giới đang chơi. Khi tới cửa ngõ Hà Nội, mở bản đồ để chọn Bắc Ninh cho chiều về. Có thể tìm tên không dấu. Những điểm chưa nối đường chỉ hiển thị thông tin dự kiến.

Phím **M** mở và đóng bản đồ tại vị trí hiện tại. Khi tải lại trong lúc lái tự do, xe khôi phục vị trí, hướng và điểm GPS liên tỉnh trên cùng trình duyệt. Xe dừng ở số P, có phanh tay. Chủ động bật lại tự lái nếu muốn. Bản lưu tách theo tài khoản hoặc khách và mẫu xe, ghi định kỳ và khi rời trang. Xóa dữ liệu trang sẽ mất vị trí. Các chuyến chuyên biệt có cơ chế lưu riêng.

Tuyến dùng tỉ lệ rút gọn. Mốc Hà Nội là cửa ngõ trong game. Bản đồ không dùng cho dẫn đường ngoài đời.

## Lái liên tỉnh

Chọn **M → Bản đồ Việt Nam**, tìm địa danh và chọn **Ô tô**. Xem số km trong game rồi bấm **Đặt GPS**. Chỉ dẫn và đường tô vàng dùng cùng mạng đường với chế độ tự lái. Đang chơi trong phố có thể tìm **Trạm nghỉ** ở mục tìm địa điểm để dừng hoặc quay đầu. Trạm nghỉ có đường vòng, dịch vụ xăng và sạc chỉ có ở các điểm mang biểu tượng ⚡.

Mạng đường bộ nối 25 mốc từ miền núi phía Bắc qua duyên hải miền Trung, Tây Nguyên đến Đất Mũi. Cát Bà, Phú Quốc và Côn Đảo không có đường ô tô xuyên biển. Trong game, xe trên 3,5 tấn được dẫn đi đường tránh đoạn đèo Hội An – Tây Nguyên. Nếu đường bị chặn và không có đường tránh, tự lái sẽ chờ. Khi quay lại đường cũ, GPS tính tiếp từ vị trí hiện tại.

## Bắc Ninh và nhà dân

- Bản đồ dùng một SVG và một phép chiếu từ đường phố đến toàn quốc. Mốc [Bắc Ninh](https://www.geonames.org/1905413/thanh-pho-bac-ninh.html) dùng cho thế giới mô phỏng. Không đọc GPS thiết bị. Tìm được 50 điểm đảo và bãi theo [ảnh tham chiếu](https://cdn.thuvienphapluat.vn/uploads/Hoidapphapluat/2025/TVPL-NHA-DAT/DTT/25022025/ban-do-viet-nam.jpg), gồm các cụm Hoàng Sa và Trường Sa. Điểm đánh dấu có vị trí gần đúng và chỉ một phần có chuyến đi.
- Từ khu trọ đến cổng gần X 385, Z −98. Dựng xe, đến gần rồi nhấn Enter hoặc chạm Mở cổng, bước vào sân và chọn Mở cửa nhà. Đứng cách ngưỡng nửa mét để đóng lại. Trạng thái cửa theo phiên. Nhà có thể vào ở tầng trệt tại 716 lô trên bản đồ mặc định. Trong đó 359 căn có tầng 2. Vào gần cầu thang rồi nhấn Enter hoặc chạm Lên tầng 2. Khi đến chiếu nghỉ, đi lại bằng WASD. Chọn Xuống tầng trệt để đi xuống. Nhà sở hữu vẫn theo quyền và nội thất riêng.
- Chạy `python3 tools/atlas-scenery.py` với NumPy và Pillow để dựng lại `src/valley.glb` (~4,37 MB). Mô hình và vật liệu tự tạo, dùng chung cây, đá vôi và sáu kiểu nhà. Cổng và cửa có lưới riêng. Nếu nạp thất bại, nhà dự phòng vẫn có va chạm kín.
- Đường vào giáo xứ có vòng quay đầu. Lối làng, cảng và nhà máy nối lại đường chính. Đồ thị kiểm tra số lối tại nút, chưa xác nhận bán kính quay mọi loại xe hoặc mọi tuyến tự lái.

## Tư liệu bản thử ngày 23/12/2026

Các phần dưới ghi lại cách chạy và kiểm tra bản thử cũ. Từ Phase 110 đã bỏ cửa sổ hành trình riêng, các nút Bắt đầu, Ghé nhà và Lưu và về bản đồ của bản thử không còn trong giao diện.

### Ghé nhà và nối chặng

- Khi đi qua nhà dân, chọn Ghé nhà bên trái hoặc Ghé nhà bên phải. Chuyến đi tạm dừng, nhân vật xuất hiện ngoài cổng. Dùng WASD hoặc phím trên màn hình để di chuyển, Enter để tương tác. Về tuyến đưa nhân vật trở lại vị trí dừng. Trạng thái cổng và cửa chỉ lưu trong phiên thăm chặng. Lưu và về bản đồ ghi tiến độ tuyến, không ghi vị trí trong phòng.
- Kiểm tra dữ liệu 171 chặng và trải nghiệm. 80 chặng có nhà dân với 3.526 vị trí có thể chọn, tính cả chiều về. Các công trình danh thắng riêng có quy tắc khác.
- Hai chặng liên tiếp trùng phương tiện và chung điểm chuyển dùng cùng canvas, giữ tốc độ và chế độ tự đi. Duy trì tối đa ba cảnh gồm đoạn sau lưng, đoạn hiện tại và đoạn kế tiếp. Chặng có phòng đặt trước, trải nghiệm tại chỗ hoặc đổi phương tiện vẫn dừng để xử lý. Các tuyến liên tỉnh được rút gọn theo thiết kế game. Bản đồ đô thị đang chơi và cảnh hành trình vẫn có hai bộ điều khiển 3D.

## Dữ liệu

- Đường bờ từ [Natural Earth, Admin 0 Countries 1:50m](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/), [public domain](https://www.naturalearthdata.com/about/terms-of-use/). Trích riêng tám đường bao VNM, x = (kinh độ − 101) × 32, y = (24 − vĩ độ) × 33. Nội suy tọa độ thành phố và đường nối chỉ mang tính sơ đồ. Khoảng cách là cung tròn nhân hệ số mô phỏng. Bắc Thành, Hải Minh là hư cấu.
- Vị trí tương đối hai cụm đảo đối chiếu [phụ lục bản đồ ngư trường](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/phulucii.maudieutranl.31.12.2025__31122025182907_signed.pdf#page=6) và [Hỏi đáp về biển, đảo Việt Nam](https://portal.ttxvn.gov.vn/Images/Pdf/d2c28bbe-5515-4d1b-a3cb-51261012ac19.pdf#page=131). Dấu đảo được phóng to, không mô tả chính xác số lượng, ranh giới hay luồng hàng hải.
- Tham khảo nội dung du lịch của [Ninh Bình](https://vietnam.travel/things-to-do/guide-boat-tours-ninh-binh/), [Hạ Long](https://vietnam.travel/things-to-do/what-to-do-in-ha-long-bay/), [Tây Bắc](https://vietnamtourism.vn/index.php/news/items/15513) và [Đà Nẵng](https://vietnam.travel/things-to-do/must-do-da-nang-an-insider-list/). Cảnh được dựng trong game, không nhúng ảnh của các trang tham khảo.

## Mức hoàn thiện theo đợt

| Đợt | Phần dùng được ở bản cục bộ | Phần còn mở |
| --- | --- | --- |
| 13 · 97 | Lan có 17 xương, ba mức chi tiết, bước chân theo quãng đường, vẫy tay, quay đầu và nhảy. Thử người chơi ở Hồ Sen với `?sen95=lan`. Trên đường đi bộ du lịch, Lan đi trước và quay lại chào khi dừng. | Đưa thêm mẫu người, trang phục và tư thế chuyên biệt lên cùng bộ xương. Kiểm tra nhiều người thật. |
| 14 · 98–99 | Thử `?tune` trên máy phát triển. Tinh chỉnh hậu kỳ, camera, đồng hồ, chỉ dẫn vàng và bản đồ nhỏ. | So sánh chi phí các phương án HDRI, bóng và hậu kỳ. Thử thêm xe, từng cảnh đêm và máy thật. |
| 15 · 100–101 | 28 điểm chính, 98 cạnh có hướng, 73 lựa chọn tại chỗ, tìm kiếm, yêu thích, hai quần đảo, lộ trình nhiều phương tiện. Nạp trước chặng cùng phương tiện và đổi gốc tọa độ ở mỗi lần qua ranh giới. | Nền đường thật, tải ô địa hình theo hướng và tốc độ, kết nối liền mạch với bản đồ vùng. Hiện xe đi theo đường mẫu của từng chặng. |
| 16 · 102–103 | Địa hình đá vôi, thuyền có người chèo, áo phao, vùng tối trong hang, chuyến biển và điểm dừng. | Điêu khắc riêng từng hang, đảo đá và quần thể chùa. Bổ sung lịch bến, thuyết minh chữ và nghiệp vụ vé. |
| 17 · 104–105 | Bốn cấu hình đèo, đường mòn có sức bền, tiếp nước, cáp treo. | Độ cao thực, điểm dừng, cứu hộ, địa hình đặc trưng và hành vi giao thông đèo. |
| 18 · 106 | Mẫu nhịp vòm và dây, phân luồng đi bộ và ô tô. Có thân rồng, bàn tay đá, lan can đỏ Thê Húc, giàn thép Long Biên và mái Chùa Cầu. | Dựng riêng từng cầu từ hồ sơ ảnh, kiểm tra tĩnh không, chiếu sáng và hoạt động theo giờ. |
| 19 · 107–108 | Mẫu phố đèn lồng, tháp, rừng, thác, chợ nổi và tuyến đảo. | Hoàn thiện từng công trình, phương tiện, dịch vụ và hoạt động địa phương. Nhiều điểm hiện dùng chung mẫu cảnh. |
| 20 · 109 | Ba chuyến liên tuyến 7, 6 và 8 chặng. Tiếp tục từ mốc 5% hoặc nút lưu, giữ thời tiết, ngày đêm, sức đi bộ. Chụp JPEG, lưu album theo điểm đến. Đặt phòng, hoàn điểm và tạm tính theo chặng trong mô phỏng. | Đồng bộ nhóm, giao dịch máy chủ, hóa đơn chính thức, kiểm thử tải lâu và điện thoại thật. |

## Cách kiểm tra

- Mở bản đồ bằng M trong chế độ một người. Cuộn xuống Chuyến liên tuyến để chọn Di sản miền Bắc, Chinh phục Fansipan hoặc Từ phố ra đảo. Khi đổi chuyến có xác nhận thay bản lưu. Mỗi chặng có nút Tự đi. Các chặng đường thủy yêu cầu nhận vé và mặc áo phao.
- Mở Hang Múa ở Ninh Bình, đi một đoạn, bật đêm và sương rồi lưu. Mở lại để kiểm tra quãng đường, sức còn lại và điều kiện ánh sáng. Kiểm tra bản lưu khách và tài khoản riêng.
- Chạy `node --test tests/atlas.test.js tests/sen-character.test.js` để kiểm tra sơ đồ, nối tuyến, bản lưu, hình học và nhân vật. Chạy `npm test` để kiểm tra toàn dự án. Ảnh Chrome được lưu riêng ngoài kho mã.

## Kiểm tra lần đầu ngày 23/12/2026

Chrome cục bộ trên máy tính, hồ sơ khách, đồng hồ game cố định buổi sáng. Đo 120 khoảng requestAnimationFrame mỗi cảnh ở tốc độ chơi thông thường. Số liệu phản ánh lịch khung hình của trình duyệt và bộ nhớ heap JavaScript tại thời điểm đo. Tổng RAM tiến trình và bộ nhớ GPU chưa đo.

| Chặng | Cửa sổ | FPS | P95 | Heap JS |
| --- | --- | ---: | ---: | ---: |
| Hà Nội → Ninh Bình | 1280 × 720 | 60,0 | 16,7 ms | 395 MiB |
| Hang Múa | 1280 × 720 | 60,0 | 16,8 ms | 404 MiB |
| Tàu hỏa | 844 × 390 | 60,0 | 16,7 ms | 451 MiB |

Đã kiểm tra thêm bản đồ dọc 390 × 844. Trong lượt riêng để thử các nút chuyển chặng, Playwright cho chạy 30 bước chuyển động mỗi khung hình qua mã chặn yêu cầu ở trình duyệt. Cả ba chuyến hoàn tất trên cùng hồ sơ khách, giữ nguyên canvas bên trong mỗi hành trình. Đã thử nhận vé, mặc áo phao và nghỉ tiếp nước trên Fansipan. Cần đo lại dài hạn sau thay đổi cảnh, với từng thiết bị và tài khoản riêng.

## Lượt nâng cấp hình ảnh ngày 23/12/2026

- Đợt 13–14. Hai bản Lan dùng cử động riêng và màu áo khác nhau. Khi tải lỗi, người chơi dùng mẫu cũ. HDRI Park Parking CC0 được nạp cho hành trình ban ngày. Bản dựng có Lan 263,22 kB và HDRI 1.696,39 kB. Mẫu Michelle và Xbot vẫn chỉ dùng thử. Hạt vật liệu mặt đường, đá, mây và tán lá được tạo cục bộ.
- Đợt 15–16. Thử thung lũng trên cung đường đến Ninh Bình và Phong Nha. Thêm núi có rãnh, đồng lúa, cỏ, cây, nhà, cột điện, dây, hộ lan và bóng nắng. HUD lấy hướng theo đường cong trong 24 m phía trước, số mét là khoảng còn lại của chặng mô phỏng. Màu xe thuê được đặt riêng. Hạ Long và Cát Bà có lớp đảo đá và cảnh đôi đá tại mục Hòn Trống Mái.
- Đợt 17–19. Lối mòn dùng cảnh thung lũng, có mái nghỉ cuối chặng. Các cầu hưởng ánh sáng và vật liệu mới. Bổ sung đèn lồng ở Hội An, nhà sàn ven sông vùng châu thổ và cảnh dừa, cát trên tuyến biển phía Nam. Các điểm này vẫn dùng nhiều mô hình chung.
- Đợt 20. Nút Lưu vào album ghi ảnh vào IndexedDB dùng chung với album hiện tại, tối đa 60 ảnh. Lưu trú dùng 320 điểm mô phỏng mỗi đêm, chỉ nhận phòng ở cuối chặng. Có thể hủy trước khi nghỉ. Hủy lặp không tăng điểm. Không có giao dịch ví hoặc thay đổi cơ sở dữ liệu máy chủ.
- Kiểm tra Chrome ở localhost:5173, cửa sổ 1280 × 720, nắng sáng. Chụp hai lượt cùng ngưỡng tiến độ 18% khi lái và 14% khi đi bộ. Tuyến đường đã được uốn lại giữa hai lượt. Mẫu 120 khoảng khung hình sau nâng cấp đạt khoảng 60 FPS, P95 16,7 ms cho cả hai cảnh. Heap JavaScript tại thời điểm đo lần lượt khoảng 372 và 435 MiB. Đã kiểm tra thêm kích thước 390 × 844 và 844 × 390 trên máy tính. Cần đo dài hạn, máy thật, thời gian tải và RSS.
- Đã dựng thử 90 cạnh và 70 trải nghiệm tại chỗ, kiểm tra tọa độ hữu hạn. Các ô 16 m giới hạn dải tam giác vẽ theo tốc độ và tầm nhìn, giữ nguyên bộ nhớ hình học của chặng. Tại mét 180 tuyến Huế → Phong Nha, tốc độ 15 m/s, số tam giác nền và cảnh trong dải vẽ là 254.598 ở tầm 116 m và 322.958 ở tầm 182 m, tổng cả chặng 566.466. Chưa có tải dữ liệu địa lý theo ô từ máy chủ.
