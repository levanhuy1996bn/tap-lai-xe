# Rà soát Phase 1–88 và kế hoạch 89–93 ngày 23/12/2026

Đối chiếu [master plan](../Vietnam-Driving-Online-Master-Plan.md), [nhật ký](../TIEN-DO.md), báo cáo và tệp kiểm thử trong repo. Đây là rà soát bằng chứng có sẵn. Không chạy lại game, truy vấn hệ thống thật hay thay đổi trạng thái nghiệm thu. Một lần chạy sau có thể thay thế ghi chú cũ nếu kiểm tra cùng phạm vi.

<a id="lich-dot-5-10"></a>

## Đợt 5–10 · Kế hoạch cập nhật

[Chi tiết 34 mục mới trong master plan](../Vietnam-Driving-Online-Master-Plan.md#phase-89). Đợt 1–4 giữ nguyên kết quả đã ghi. Đã triển khai đợt 5–9. Xem [kết quả đợt 10](#dot-10). Mỗi đợt kiểm tra, sửa lỗi, thử lại và cập nhật TIEN-DO.md trước khi chuyển đợt.

| Đợt | Phạm vi theo thứ tự | Kết quả cần bàn giao |
|---|---|---|
| 5 | **89.1–89.6** → 36–37 | Ghi bằng chứng vào Markdown, dọn media thử, đo dung lượng trước và sau. Tiếp tục đồng bộ chặn đường, cầu, công trường, tránh vật cản và tải trọng. |
| 6 | **90.1–90.6** → **92.1–92.4** → 45.4, 47 | Xe đạp, camera và điều khiển cảm ứng. Kiểm tra thêm sạt lở động, cứu hộ và vận chuyển xe gặp nạn. |
| 7 | **91.1–91.7** → 81 | Tổ hợp công nghiệp và tuyến vận tải. Rà hành trình du lịch thu gọn, bộ nhớ và thời gian chuyển vùng. |
| 8 | 82 → **93.1–93.7** | Thử tải và phục hồi trên môi trường dữ liệu riêng. Đo riêng hiệu năng GPU, shader và hậu kỳ bằng các cảnh đã dựng ở đợt 6–7. |
| 9 | **92.5–92.8** → 1–5 | Hoàn thiện giao diện và hành trình cảm ứng, đo lại sau thay đổi đồ họa. Rà quản trị, kiểm duyệt, thống kê, vận hành và phát hành. |
| 10 | 1–93 | Tổng kiểm thử, đối chiếu hiệu năng, liên kết tài liệu và dung lượng dự án. Tách rõ phần đạt, phần cần sửa, phần chờ thiết bị hoặc dịch vụ. |

Việc xác minh 0124 trên Supabase theo dõi riêng cho đợt 4. Tên miền, Meta và phần cứng thật vẫn theo các điều kiện trong bảng dưới.

## Các phần chưa chốt

| Phase | Kết luận và việc còn lại |
|---|---|
| 1–5 | Có bản chơi và nhật ký triển khai. Danh sách ban đầu chưa đánh dấu từng tiêu chí. Riêng Phase 5 chưa đủ bằng chứng nghiệm thu quản trị riêng, kiểm duyệt, vận hành, thống kê D1/D7 và phát hành công khai. Premium và thanh toán là tùy chọn. |
| 5.12–14 | Đã có triển khai cục bộ. Một số mốc ứng viên phát hành còn ghi chờ thiết bị, dịch vụ thật, độ trễ và chi phí phòng. Không cộng từng bản phát hành cũ thành một phase chưa làm. |
| **15.1–15.7** | **Chưa triển khai chuyển tên miền**. Cần tên miền chính trước khi xử lý DNS, HTTPS, Search Console, URL, xác thực, dữ liệu khách và chuyển hướng. |
| 16–35 | Có các bản cục bộ. 21, 28 và 34 còn giới hạn đo mạng, thiết bị và kiểm tra phát hành. 19.7–19.8 thuộc Bản 12, không bị bỏ qua. |
| 36–41 | Xem [đợt 5](#dot-5) về đồng bộ theo phòng, đi vòng một nhánh và cộng tải hàng. Xem [Bản 43–45](../Vietnam-Driving-Online-Master-Plan.md#ban-43). |
| **42** | [42.5.1](update-53.md) đã có mã và ứng dụng Meta, cấu hình và phát hành tạm dừng theo yêu cầu. 42.1–42.4 còn thử tay cầm, vô lăng và cảm biến thật. |
| 43–50 | Có bản cục bộ. Xem [đợt 6](#dot-6) về đá rơi và chặng đưa xe về gara. [50](phase-50/README.md) đã đo trên máy tính, còn xác minh thiết bị và phát hành. |
| 51–62 | [58](phase-58/README.md), 59.8 và [62.10](phase-62.10/README.md) thiếu số đo điện thoại thật. 60.1–60.10 có trong nhật ký dù master plan nhảy từ 59 sang 61. Đợt 10 đã thay liên kết ảnh 61.9 bằng kịch bản thử hang đá. |
| 63–66 | Hồ Sen đã có đến 63.18. [Đợt 3](kiem-thu-dot-3/README.md) đã khôi phục cuốc taxi và xe ôm khi tải lại cùng tab, kiểm tra chữ và nghe lại mẫu chuông xe khách, buýt sông. |
| 67–72 | [Đợt 1 đã qua 21 kịch bản trên Chrome](kiem-thu-67-72/README.md). [68.1](phase-64-72/do-ngang-ho-sen.md) đã nối 13,5 m dưới cầu với sông trong [đợt 3](kiem-thu-dot-3/README.md). [72.4](phase-64-72/kiem-thu-72-4.md) đã chốt trên máy tính theo quyết định chủ dự án. |
| 73–80 | Đã chốt cục bộ. Đợt 4 đã thử [đi bộ tầng hai](phase-77/README.md) và [thu hồi, hoàn tiền](phase-79/README.md) trên Chrome. Chờ áp dụng 0124 và xác minh hoàn tiền trên Supabase thật. |
| 81–82 | [81](phase-81/README.md) dùng tuyến thu gọn, RSS đỉnh cao hơn mốc 72.4. [82](phase-82/README.md) là chợ thử với quỹ và kho riêng. Đã thử mạng, đối soát và phục hồi phiên với hai tài khoản thật. Còn thử tải nhiều kết nối PostgreSQL và phục hồi cơ sở dữ liệu. |
| 83–88 | Đã thử cục bộ. [84.7–87.10](phase-87/README.md) đã chốt trên Chrome sau lần tạm dừng. [88](phase-88/README.md) đã thử lại mái che, hầm, xe và bay cao. 0109 đã đồng bộ mùa qua hai tài khoản thật. |

## Đợt 1 · Đã kiểm thử bù trên Chrome

Bảng dưới ghi lại các khoảng trống trước đợt 1. Các tệp nằm trong [tests/integration](../tests/integration/). Ghi chú chưa xác minh bao gồm trường hợp đã thử một phần hoặc bản trước khi chỉnh hình ảnh. Không suy ra game có lỗi từ việc bài đo chưa chạy.

| Phase | Phần cần xác nhận | Tệp .mjs |
|---|---|---|
| 67.6 | Ca tại Bến Ngọc, rời rồi quay lại Hải Minh | mall-ops |
| 68.3–68.5 | Lái đò, buýt sông, phà và tàu hàng | skipper, river-bus, deck-duty |
| 69.1–69.6 | Camera cảng, tàu nhỏ, thuyền trưởng, cabin và cẩu. 69.6 đã chạy một phần luồng 69.4–69.5, sau đó có sửa hình | hai-minh-city, semi, harbor-helm, captain, bay-trip, sea-freight |
| 70.4–70.7 | Phi công, hành khách, điều phối và khôi phục chuyến. 70.2 đã thử lại phần sân bay 70.1 | pilot, air-passenger, air-ops |
| 71.1, 71.2, 71.4 | FPS boong, góc nhìn sau chỉnh sửa và hạ cánh. 71.3 đã qua ba ca | deck-lab, carrier-tour, carrier-flight |
| 72.1, 72.3 | Lưu lịch, lọc album, chỉ đường, đổi giờ và giao dịch. 72.2 đã được thử lại khi làm 82 | itinerary, trip-schedule |

## Máy chủ và phát hành

Đã xác nhận 080–094 theo chủ dự án. [Đợt 2](kiem-thu-may-chu-67-88.md) đối chiếu 0095–0121 qua hành vi API, sửa và thử lại 0122–0123 trên Supabase thật. Chưa đối chiếu lịch sử SQL trực tiếp. Không chạy lại các migration cũ.

Đã kiểm thử bù 67–72 và xác minh hai phiên người dùng trên máy chủ. Tách việc chờ thiết bị, tên miền và Meta khỏi lịch sửa tính năng. Dòng “chưa triển khai” ở đầu lộ trình 73–82 là ghi chú cũ, đã có báo cáo từng phase sau đó.


<a id="dot-5"></a>

## Đợt 5 · 23/12/2026 · Phase 89 và 36–37

| Phạm vi | Kết quả |
|---|---|
| docs/phase-73 đến phase-88 và docs/kiem-thu-* | Bỏ 235 ảnh và video kiểm thử khỏi thư mục làm việc và chỉ mục Git, giảm 56.361.871 byte. Giữ ghi chú, số đo, 14 PNG dùng tạo ảnh chia sẻ và 4 SVG nguồn. |
| test-results | Dọn đầu ra tạm, log, mã thử và bản dựng có thể tạo lại trong qa-724, scenery-83 và year88. Từ 377.846.677 còn 24.125.483 byte. Giữ số liệu và v85-base để chạy lại bài so sánh. |
| Tổng | Giảm 391,1 MiB theo kích thước tệp trên máy. Không viết lại lịch sử Git. Không tính là dung lượng giảm của bản game tải về. |
| Giao thông | Cùng mốc phòng cho cầu và công trường, lấy vùng của trưởng đoàn cho chặn đường. Hoãn xuất hiện chướng ngại sát thành viên. Xe con được đi vòng qua nhánh nối lại trục chính nếu phù hợp. Biển cấm và GPS tính cả kg hàng đang chở. |

Chạy lại bằng npm test, npm run build và Chrome với infrastructure, storm, duplex77 và weather-phone trong tests/integration. Đã qua cầu, thi công, hầm, giới hạn tải, ngập, sạt lở, cây đổ, hai nhà có cầu thang, mưa và tuyết tan. Không thấy liên kết Markdown đến media cục bộ bị thiếu. Bản dựng còn cảnh báo gói JS lớn. Kiểm thử hai chiều đi vòng và ngưỡng 3.500/3.501 kg dùng dữ liệu mô phỏng. Chưa đo độ lệch trên hai thiết bị thật.

Chrome tại localhost:5173 với beta-convoy dùng PGlite và hai phiên trong cùng trình duyệt. Hai phiên khớp mốc phòng và 5 tín hiệu cầu, công trường khi lấy mẫu cùng thời điểm, bỏ NPC cục bộ khỏi phép so sánh. Bài thử mở trực tiếp màn Đoàn xe vì game đã bỏ đường dẫn hash cũ.


<a id="dot-6"></a>

## Đợt 6 · 23/12/2026 · Phase 90, 92.1–92.4, 45.4 và 47

| Xe | Trước đợt 6 | Sau đợt 6 |
|---|---|---|
| Xe đạp khởi đầu và xe mượn | Camera đi bộ, Q/R và kéo ngang. Nhánh xử lý đi bộ chặn phím X. | X hoặc chạm tên góc để chuyển sau xe, ghi đông, trước xe, nhìn sau và tự do. Kéo hai trục, căn lại hoặc tự căn khi chạy. |
| Xe hai bánh có động cơ | Cùng camera đi bộ, X bật xi nhan phải | Shift+X hoặc chạm tên góc. Giữ Z/X cho xi nhan. |
| Ô tô | X chuyển ghế lái, sau xe, từ trên, chéo bên, trước xe và khoang lái tùy mẫu | Giữ các góc cũ, bổ sung nhìn sau và căn góc trong menu hành trình. Nhớ lựa chọn theo mẫu xe. |

Đối chiếu đường xử lý chung của Nghề nghiệp, Khám phá và Đoàn xe trong DatDrive. Xe mượn chỉ xuất hiện ở chế độ cho phép mượn. Chrome kiểm tra trực tiếp hồ sơ khách ở Nghề nghiệp. Chưa chạy đủ mọi góc trong phòng online và mọi tổ hợp vóc dáng, giỏ, khách ngồi sau, dốc, cầu và hầm.

Xe đạp người chơi có vành, 28 nan mỗi bánh, moay-ơ, phản quang, tay phanh, dây, phuộc, đĩa, líp, xích chạy theo đùi đĩa và chân chống khi dựng. Giữ chuyển động quay độc lập của bánh và bàn đạp khi thả trôi. Xe giao thông dùng bản nhẹ. Khi đứng sát tường, camera rút vào theo vật cản. Sửa lỗi ô tô ẩn ép camera thẳng xuống đầu nhân vật ở điểm xuất phát và lỗi truy cập người lái không còn tồn tại khi dựng xe đi taxi.

Trong Cài đặt → Điều khiển có cỡ nút, độ rõ, nâng cụm nút, đổi tay và khôi phục. Giảm rung nằm ở phần hiển thị. Bơi nhanh, lặn, ngoi lên và leo cầu thang dùng thao tác theo ngữ cảnh. Thêm nhìn sau cho tàu, trường bay và phi công. Kiểm tra Chrome 159.0.8154.113 ở http://localhost:5173/ với hồ sơ mới, mô phỏng cảm ứng. Một lần chạm đổi góc đầu tiên hoàn tất sau 4,0 giây từ lúc mở trang. Đây là thời gian tải kèm thao tác tự động. Kiểm tra tâm và kích thước 12 nút xe đạp ở mỗi bố cục, không gặp nút bị che hay nhỏ hơn 44 × 44 px. Hai ngón đạp và rẽ đồng thời, hủy chạm và xoay màn hình đều nhả điều khiển. Chưa đo tỷ lệ chạm nhầm của người chơi thật.

| Khung CSS | FPS | P95 khung hình | Heap JS (MiB) | Tổng RSS renderer (MiB) |
|---|---:|---:|---:|---:|
| 390 × 844 | 60,0 | 17,4 ms | 289 | 856 |
| 844 × 390 | 60,0 | 17,1 ms | 321 | 882 |
| 1024 × 768 | 60,0 | 16,9 ms | 312 | 892 |

Lấy thời điểm callback useFrame của cảnh lái khi giữ W, mỗi cỡ 3,4 giây, 204–205 mẫu liên tiếp trong cùng phiên. RSS lấy từ ps theo PID renderer của Chrome thử nghiệm, có thể gồm bộ nhớ dùng chung. Không suy ra hiệu năng điện thoại thật hay mức cải thiện so với phiên bản cũ.

- Chrome đã chạy qua năm góc xe đạp, dắt, dựng, lên lại, tải lại, kéo xoay, nhìn sau, căn góc, giao hàng bằng xe đạp, xe điện, xe máy và VF3. Kiểm tra X và menu cảm ứng trên Xforce. Bài taxi đã thử từ dựng xe đến thanh toán và đánh giá. Việc lên lại xe đạp thử riêng tại điểm dựng.
- Đã kiểm tra đổi góc tàu máy, tàu khách, điều khiển ban đầu ở trường bay, ngập, cây đổ và sạt lở. Đèo Mây dùng vùng đá rơi theo mưa bên biển cảnh báo, giữ một phần đường cho xe qua. Kiểm tra logic bằng test vùng, không mô phỏng va chạm riêng từng viên đá.
- Bài cứu hộ đưa xe kéo và xe sàn tới các điểm thử bằng cách đặt vị trí. Kiểm tra nhận đồ, tời xe, đưa về gara và bàn giao không tăng số giao dịch. Người chơi chọn chặng bổ sung từ biên nhận. Chặng này trong phiên, chưa lưu giữa đường hay mô phỏng khớp kéo độc lập.

<a id="dot-7"></a>

## Đợt 7 · 23/12/2026 · Phase 91 và rà Phase 81

Game 14.0.0, Chrome 159.0.8154.113 trên macOS, localhost:5173, hồ sơ khách. Khu công nghiệp dùng mặt bằng 322 × 210 m (x 1618–1940, z 426–636). Chọn mở rộng phía đông để dùng lại cầu cân, đường làng và điểm bán. Phương án vệ tinh đòi thêm đường nối và chuyển khu. Giữ làng ở phía bắc tới z 410, quầy ở z 670, ga gần (1945,7) và bãi cảng (2222,17).

- Vòng hàng rộng 13 m, tham số bo cua 18 m. Kiểm tra thân cứng 16 × 2,6 m trên vòng, xe 14 m lùi thẳng ở 16 vị trí và xe 7 m trên lối cứu hộ. Chưa kiểm tra quỹ đạo rơ-moóc khớp nối. Hàng chờ là ba xe đỗ, luồng một chiều dùng chỉ dẫn.
- Điện thoại → Nhà máy → Điều hành để tìm trạm. Bật Làm tại hiện trường trong Ca làm để thay nút thao tác bằng GPS khi xa trạm. Có thể điều hành từ xa như trước. Kiểm tra vị trí ở giao diện, dùng lại quyền, kho và sổ lô Phase 79. Không thay schema. Xe ca và công nhân là hoạt cảnh khi có ca. Quạt sấy theo trạng thái chạy, quá nhiệt và bàn giao.
- Ba cụm cảnh dùng hình học lặp, bật cụm theo ô 50 m và khoảng đệm 230 m trên trục x trong cửa sổ bản đồ. Biển phân xưởng trong khoảng đệm 100 m. Nhà xưởng mô phỏng mặt ngoài, thao tác qua điện thoại.
- Chrome chạy ca ngày và ca mưa đêm, cân lúa nhà và HTX, đổi ca, tải lại, quá nhiệt, sửa máy, cách ly, quét pallet, xe tải → tàu hàng, ký, hoàn 5.600 ₫, tải lại xác nhận không hoàn trùng. Ca mưa kiểm tra thêm bảng điều hành, nhập tại cân và GPS sấy rồi tiếp tục từ xa. Tuyến biển kiểm thử bằng logic mã lô và trả công. Build đạt và 1.447 bài kiểm thử đạt.

### Đo khu công nghiệp

Chrome headless 1366 × 860, đặt nhân vật và camera tại điểm mẫu, mô phỏng ca đang chạy, chờ 2 giây rồi lấy mẫu 5 giây. Vào cảnh tính tới hai khung hình sau đổi vị trí. Đếm trực tiếp các lệnh vẽ WebGL2 toàn trang vì bộ đếm Three.js bị đặt lại sau mỗi lượt hậu kỳ. RSS cộng tiến trình Chrome thử nghiệm, có thể tính trùng vùng nhớ chung.

| Điểm | Vào cảnh ms | FPS | P95 ms | Lệnh vẽ tối đa/khung | Heap MiB | RSS MiB |
|---|---:|---:|---:|---:|---:|---:|
| Cầu cân 7h | 215 | 60 | 16,7 | 625 | 362 | 1516 |
| Xưởng 13h | 42 | 60 | 16,7 | 293 | 392 | 1451 |
| Cổng ca 18h mưa | 163 | 58,6 | 16,8 | 680 | 457 | 1440 |
| Kho 21h mưa | 55 | 60 | 16,7 | 287 | 473 | 1464 |

### Xuyên Việt thu gọn

Chrome 1366 × 880. Vite tải lại giữa lần đầu khi đang sửa mã. Chạy lại trọn hai hành trình với kết nối cập nhật nóng tắt trong trang thử. Qua đủ bốn chặng, kiểm tra hộ chiếu, tiền công và về nhà. Cả tám mẫu đạt 60 FPS, P95 16,7–16,8 ms. Thời gian tính từ nút đi tới hai khung sau khi có canvas.

| Hành trình | Thời gian vào bốn chặng (ms) | Heap MiB | RSS MiB |
|---|---|---|---|
| Đường sắt | 382 / 47 / 48 / 59 | 350 / 77 / 81 / 78 | 1249 / 1206 / 1069 / 763 |
| Tự lái | 561 / 305 / 47 / 48 | 388 / 109 / 105 / 105 | 646 / 743 / 780 / 802 |

Các mẫu ngắn phục vụ so sánh cục bộ. Chưa đo điện thoại thật hay tải đông người online.

<a id="dot-8"></a>

## Đợt 8 · 23/12/2026 · Phase 82 và 93.1–93.7

### Kinh tế nhiều người chơi

Chạy cả hai chế độ của `node tests/integration/world82-pg.mjs`, chế độ mở rộng thêm `--stress`. PGlite dùng bộ nhớ riêng, 108 danh tính thử. Các nhóm gửi yêu cầu đồng thời, PGlite tuần tự hóa giao dịch. Không suy ra sức tải mạng hoặc số kết nối PostgreSQL thật.

| Nhóm | RPC | P95 ms | CPU ms | RSS MiB | Chênh tiền / hàng |
|---|---:|---:|---:|---:|---|
| 1 | 16 | 2,01 | 51 | 858 | 0 / 0 |
| 4 | 62 | 2,48 | 65 | 863 | 0 / 0 |
| 12 | 184 | 8,06 | 129 | 867 | 0 / 0 |
| 24 | 360 | 15,69 | 213 | 871 | 0 / 0 |

Tranh mua lô, chuyển vùng, phục hồi hành lý, khởi động lại trước và sau thanh toán. Mô phỏng mất phản hồi bằng gửi lại cùng khóa. Sau tải, sao lưu, đóng, mở và kiểm tra trong 106 ms. Giữ nguyên 277 bút toán, 44 đơn, 770 đơn vị hàng và 764.981 tiền trong tài khoản thành viên. Đối soát cả ký quỹ, doanh nghiệp và NPC. Không chạy DDL trên máy chủ thật.

### Đồ họa

Game 14.0.0, Chrome 159.0.8154.113 headless trên macOS, Apple M4 qua ANGLE Metal, WebGL 2.0. Texture tối đa 16384, 16 đơn vị texture fragment, MSAA tối đa 4. Có EXT_color_buffer_float, EXT_color_buffer_half_float, EXT_disjoint_timer_query_webgl2, EXT_texture_filter_anisotropic và OES_texture_float_linear.

- Tiết kiệm vẽ trực tiếp. Thường và cao dùng 1 và 2 tầng bloom, lọc cạnh trong lượt kết hợp. Ultra 3 tầng, chọn MSAA chung cho màu và độ sâu (4× trên máy thử), tắt lọc cạnh khi có MSAA. Thiếu HDR vẽ trực tiếp, đã thử bằng cách ẩn extension trên Chrome. Giữ một lần chuyển màu cuối, HUD và gương riêng, xóa phông chỉ khi chụp ảnh.
- Giảm quầng và bão hòa, làm dịu gợn dưới kích thước điểm ảnh, hòa nước vào sương. Giữ độ nhám cao su, kim loại và kính, bóng tiếp xúc bãi xe và ánh sáng nền trên tường. Sửa phản chiếu cũ khi hết vật liệu, dọn bộ đệm khi đổi chất lượng, tránh gọi dispose trên false. Tái dùng bộ đệm khi đổi xe. Giới hạn cập nhật hạt theo số được vẽ.
- Kiểm tra trực quan Hồ Sen chiều, đèn và đường ướt, người và xe ở KCN ban đêm, xe đạp trước biển cầu cân khi thiếu HDR. Không gặp lỗi shader trên bản cuối.

Đo tại localhost:5173, cố định góc, giờ và thời tiết. 1366 × 860 cho thường/cao, cảm ứng mô phỏng 844 × 390 cho tiết kiệm. Tắt tự điều chỉnh. Mỗi mẫu 2,5 giây sau 1,4 giây chờ. Các cột ghi trước → sau chỉnh shader, trước tối ưu tải hạt cuối. RAM là RSS cao nhất trong bốn điểm lấy mẫu của các tiến trình Chrome thử, có thể đếm trùng vùng dùng chung. Thời gian tải đến lúc cảnh chính sẵn sàng, mỗi cấu hình một lượt, chịu ảnh hưởng Vite và cache.

| Mức | Phố 12h FPS | Hồ 17h FPS | Xe đạp 9h FPS | KCN mưa 20h FPS | P95 ms | RSS MiB | Tải ms |
|---|---|---|---|---|---|---|---|
| Tiết kiệm | 50,9 → 60 | 60 → 60 | 60 → 60 | 57,6 → 57,6 | 16,8 → 16,7–16,8 | 1849 → 1699 | 2813 → 3109 |
| Thường | 60 → 58,8 | 60 → 60 | 60 → 60 | 57,6 → 57,2 | 16,7–16,8 → 16,7–16,8 | 1912 → 1726 | 3665 → 4307 |
| Cao | 60 → 58 | 60 → 60 | 60 → 60 | 57,6 → 56,8 | 16,7–16,8 → 16,7–16,8 | 1909 → 1711 | 2947 → 4087 |

Sau tối ưu hạt, đo lại KCN mưa 7 giây sau 3,8 giây chờ. Cả ba đạt 59,6 FPS. P95 tiết kiệm 16,8 ms, thường và cao 16,7 ms. Khung chậm nhất 66,6 / 49,9 / 50 ms. Cần theo dõi tải đầu và khung chậm ở đợt 9. Chưa đo trên điện thoại thật.

### Thời gian GPU

Trung vị 24 khung với truy vấn thời gian GPU ở mức cao, lần lượt bật / tắt nhóm vẽ (ms). Hồ Sen có nước 6,537 / 6,156 và cây có gió 6,711 / 6,448. Phố đêm có đường 6,849 / 6,296, mưa 6,384 / 6,141, đèn điểm 6,171 / 5,960, hậu kỳ 8,428 / 7,380 và bóng tiếp xúc 6,569 / 8,641. Khi ẩn cả vật liệu, độ che khuất cũng đổi. Số đo ngắn có nhiễu, không cộng các chênh lệch thành tổng chi phí shader.

Thử riêng bóng tiếp xúc và phương án lấy 8 mẫu độ sâu màn hình trong cùng bộ đệm ở hai lượt, lần lượt 6,776 / 6,813 và 7,153 / 7,285 ms. Giữ bóng tiếp xúc vì nhẹ hơn trong cả hai lượt và không cần texture độ sâu bổ sung. Bỏ nguyên mẫu thử và tệp đo ngoài dự án.

<a id="dot-9"></a>

## Đợt 9 · 23/12/2026 · Phase 92.5–92.8 và rà soát 1–5

Chrome 159.0.8154.113 trên macOS, Vite tại localhost:5173, hồ sơ khách. Dùng cảm ứng mô phỏng, đặt sẵn vị trí gần một số điểm đến để tách kiểm thử thao tác khỏi thời gian di chuyển.

- **92.5** Điện thoại có lối tắt GPS, việc, vé, hóa đơn và túi đồ. Bảng điều khiển theo vùng nhìn thấy khi mở bàn phím. Chặn bấm xác nhận liên tiếp khi chờ xử lý. Đã thử bàn phím bằng cách thu vùng nhìn, thanh toán, đổi trả và tải lại trước khi trả tiền taxi.
- **92.6** Thêm gợi ý, nút đổi camera, rung nếu máy hỗ trợ và hỗ trợ ngắt ga khi đạt giới hạn tốc độ trong lái tự do một người. Hai tùy chọn cuối mặc định tắt. Giữ giảm chuyển động và luật sát hạch. Trên ảnh 390 × 844, người cùng xe đạp chiếm khoảng 28% chiều cao thay vì 38%. Ở 844 × 390 khoảng 35%. Điều chỉnh góc nhìn theo khung hình, giữ kích thước mô hình.
- **92.7** Chế độ tự động cảm ứng giới hạn khoảng 1,15 triệu điểm ảnh với hệ số tối thiểu 0,7. Thử chuyển nền, khôi phục WebGL trong nhà, kiểm tra dữ liệu khách, điều khiển phanh hai ngón ở 7 kích thước. Chưa đo pin, nhiệt hay rung trên điện thoại thật và chưa xác nhận mất mạng khi giao dịch online ở đợt này.
- **92.8** Đạp xe, xoay màn hình, làm ca pha chế, dựng xe, vẫy taxi, xuống bên phải, xoay ngang trả tiền, đánh giá, mua sách ở Hồ Sen Plaza, vào nhà, nằm, đứng dậy và ngủ. Thử cầu thang riêng tại creek và grove. Sửa GPS đè đồng hồ, bảng taxi bị ẩn và điều khiển đi bộ còn hiện khi ngồi xe. Giường dùng được trong nhà có mô hình giường và chế độ xem nhà 3D. Nhà tự xây chưa có giường tương tác nếu chỉ bố trí bàn ghế.
- **Rà soát 1–5** Đối chiếu api/feedback.js, migration 027–028, docs/beta.md, docs/van-hanh.md và kiểm thử feedback-api, release. Có kiểm soát gửi phản hồi, giới hạn tần suất, kiểm tra phiên bản, cache và quy trình quay lui. Chưa có đủ bằng chứng để chốt phân quyền và MFA cho quản trị, kiểm duyệt toàn quy trình, số liệu giữ chân D1/D7 và phát hành thực tế.

Bản build thành công, Vite còn cảnh báo gói lớn. 1.451/1.451 kiểm thử đạt. Bài beta-mobile trên Chrome ở chế độ tiết kiệm đạt, giữ số dư và nhiệm vụ sau tải lại, không tăng số canvas khi mở đường dẫn cũ. Cảnh đầu 1.787 ms, tải lại 1.549 ms, chỉ báo trong game 26–30 FPS.

Đo riêng ở điểm xuất phát, mặc định, chờ 2,3 giây rồi lấy mẫu requestAnimationFrame trong 5,2 giây mỗi chiều. Ngang 844 × 390 đạt 60,1 nhịp/s, P95 16,8 ms, heap JS 328 MiB. Dọc 390 × 844 đạt 60,0 nhịp/s, P95 16,7 ms, heap JS 323 MiB. Đây là nhịp callback trình duyệt và bộ nhớ JavaScript, chưa đo số khung GPU thực xuất hay tổng RAM thiết bị.

<a id="dot-10"></a>

## Đợt 10 · 23/12/2026 · Tổng kiểm thử Phase 1–93

Phạm vi gồm đối chiếu bảng Phase 1–88 ở đầu tài liệu và các báo cáo đợt 5–9 cho Phase 89–93, chạy lại bộ kiểm thử phát hành cùng một số bài thử SQL. Dùng lại bằng chứng các hành trình chuyên biệt đã ghi theo đợt. Không chạy lại riêng từng màn chơi của cả 93 phase.

### Đã xác minh cục bộ

- Build 14.0.0.mxzwtr1s, 1.451/1.451 kiểm thử Node, test:db và test:browser trên Google Chrome đều đạt. Kiểm tra mở góp ý, đường dẫn cũ, số dư khách sau tải lại ngoại tuyến, hai cấu hình cảm ứng, mất kết nối đoàn xe, công ty và công trường trên dữ liệu thử.
- Chrome mô phỏng trên macOS, thiết lập đồ họa thấp. Năm khung đi bộ 568 × 260, 360 × 800, 800 × 360, 320 × 640 và 640 × 320 đạt 60 FPS khi tắt tiết kiệm và 26–27 FPS khi bật (đợt 9 ghi nhận 26–30). Vào cảnh tương ứng 1.401 và 1.491 ms. Tải lại ngoại tuyến trên bản build 390 × 844 mất 1.339 ms cho cảnh. Mẫu đầu một giây có P95 109 ms, đỉnh 224 ms, cần theo dõi khựng lúc khởi động riêng với FPS khi đã ổn định.

- SQL nghề nghiệp, nhóm du lịch và kinh tế online trên PGlite. 24 nhóm với 360 RPC, P95 16,47 ms so với 15,69 ms ở đợt 8, RSS 856 so với 871 MiB. Khôi phục trong 130 ms, chênh lệch tiền và hàng đều bằng 0. Đây là hai lượt đo cục bộ, chưa đủ kết luận về thay đổi trên máy chủ.
- Đã sửa địa chỉ cũ `#sanh`, khôi phục tải ngoại tuyến trong Cài đặt mô phỏng → Thiết bị trên bản phát hành. Đối chiếu sitemap với một trang game và bốn trang sổ tay. Thay hai liên kết ảnh 61.9 đã mất và dùng mốc cố định cho Bản 43.
- Dung lượng tệp nguồn và tài nguyên tính theo byte của tệp Git cùng tệp mới không bị bỏ qua, khoảng 72,2 MiB. Trong đó public 55,08 MiB, docs 9,96 MiB. Bản dist riêng khoảng 59,6 MiB. Không cộng Git, node_modules hoặc dist vào nguồn. Không đồng nhất kích thước dist với tải đầu.

### Cần tối ưu và còn chờ

- Vite cảnh báo gói career khoảng 2,34 MiB sau thu gọn trước nén. Tiếp tục theo dõi tải đầu, khung chậm ở KCN và RSS khi qua nhiều vùng. Chưa có bằng chứng đủ để chốt mọi tiêu chí Phase 5.
- Máy chủ thật còn xác minh 0124 (thu hồi hàng và hoàn tiền), 0125 (quầy nến Nam Định), mất mạng giữa giao dịch và thử tải dài. Đợt này không chạy DDL hay thay dữ liệu thật.
- Điện thoại thật, đo pin và nhiệt, tay cầm, vô lăng, cảm biến, Meta, tên miền và phát hành công khai còn theo điều kiện ở bảng đầu. Không tính mô phỏng Chrome là kiểm thử phần cứng.
