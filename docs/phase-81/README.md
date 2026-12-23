# Xuyên Việt · Phase 81.1–81.10

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

Ngày 23/12/2026. Trong Hành trình của tôi, chọn **Điện thoại → Xuyên Việt**. Mỗi nút phương tiện đặt cả hành trình và trừ tiền ngay. Có thể mở hộ chiếu và bản đồ ảnh ở cuối trang. Khi đang làm việc, hãy kết thúc ca trước khi đặt.

## Hành lang và điểm lưu

Đây là tuyến mô phỏng thu gọn có ba cụm tham quan và một chặng về. Cự ly, giờ và giá đều là số liệu trong game. Mỗi chặng dài 240 đơn vị trên trục dọc và tách thành hai đoạn bằng nhau. Hướng mặc định chạy dọc tuyến, trạng thái đổi từ nam hành sang bắc hành tại Cần Thơ. W tăng ga, A/D chuyển ngang trong giới hạn đường, S phanh. Trên màn hình cảm ứng giữ nút điều khiển. Tự lái dùng mô hình xe đang chọn nếu có trong danh mục của cảnh, nếu thiếu dùng van thay thế.

| Cửa ngõ | Cự ly quy ước | Tự lái | Đường sắt | Máy bay | Tàu thủy | Tham quan |
|---|---:|---:|---:|---:|---:|---|
| Bắc Thành → Bắc | 120 km | 12 s | 10 s | 8 s | 14 s | Phố cổ và bến thuyền |
| Bắc → Trung | 680 km | 18 s | 15 s | 9 s | 22 s | Ga, phố đèn và khách sạn Hải Minh |
| Trung → Nam | 900 km | 22 s | 18 s | 10 s | 26 s | Metro và chợ nổi |
| Nam → Bắc Thành | 1.700 km | 26 s | 22 s | 12 s | 32 s | Về phòng trọ |

Thời gian tối thiểu chưa tính dừng, thao tác và tham quan. Qua trạm nghỉ cần xác nhận lưu. Nếu tải lại, xe tự lái xuất phát từ mốc đã xác nhận, tàu chạy theo thời gian đã trôi tới mốc tiếp theo. Hướng tuyến, ngày, vali và các dấu đã nhận nằm trong hồ sơ. Góc lái, vận tốc và vị trí giữa hai mốc không được lưu. Các cụm dùng chung cách dựng cảnh theo tuyến. Khu Hải Minh dùng lại phố biển và phòng 302. Những địa danh khác là cảnh tham quan ngắn, không phải các thành phố mở tự do.

## Lịch, chi phí và ca hướng dẫn

- Ghép bốn chặng bằng bộ nối chuyến Phase 72. Chi phí di chuyển lần lượt là 3.800, 5.400, 10.600 và 4.200 đ theo thứ tự trong bảng. Thuê một chiều hết 8.200 đ, trả xe ở Cần Thơ, về bằng đường sắt. Mỗi đêm 900 đ, đặt 2–5 đêm, một đêm ở Bắc và phần còn lại ở Trung. Gửi vali thêm 300 đ. Qua đêm và nhận lại hành lý được gộp vào bước chuyển chặng và về nhà.
- Giờ về là giờ dự kiến trên đồng hồ hành trình. Điểm nghỉ chuyển ngày khi xác nhận đi tiếp. Nếu quá 120 giây sau mốc dự kiến tới bến, cần đặt lại lịch. Phí hiển thị trước khi xác nhận là 400, 300 hoặc 200 đ theo bến. Hủy chuyến không hoàn phí.
- Dẫn đoàn bốn người, điểm danh và thuyết minh mỗi miền. Ở Hải Minh đến Phố biển tìm khách áo cam trước khi điểm danh. Công bằng điểm nhân 90 đ, mỗi lần trễ trừ 10 điểm, tối thiểu 0. Chỉ trả khi về nhà. Món ăn 120 đ và quà 200 đ mỗi vùng, mỗi loại mua một lần.
- Hộ chiếu nằm trong hồ sơ. Ảnh nằm ở IndexedDB trên trình duyệt theo người chơi, dùng chung giới hạn 60 ảnh. Ảnh cũ giữ nguyên, được xếp theo thành phố lúc đọc. Bản đồ là sơ đồ tuyến, có thể chọn điểm hoặc lọc theo tỉnh.

## Đo trên Chrome

Đo bằng [tour81.mjs](../../tests/integration/tour81.mjs) trên Chrome headless 159.0.8154.113 tại http://localhost:5173/ với cửa sổ 1366 × 880. Một lượt hồ sơ khách không sở hữu xe và một lượt Xforce. Mỗi chặng lấy mẫu requestAnimationFrame trong 5 giây sau khi chờ 1,5 giây. P95 tính trên khoảng cách giữa các callback. RSS cộng tất cả tiến trình Chrome của phiên thử bằng ps nên có thể tính trùng bộ nhớ dùng chung. Thời gian vào cảnh tính từ nhấn nút đến khi có canvas và qua hai nhịp vẽ. Cột đầu gồm tải mã lần đầu.

[Đường sắt](rail.json) · [Tự lái](drive.json) · [Mốc 72.4](../phase-64-72/kiem-thu-72-4.md)

| Phương tiện | Chặng | Vào cảnh (ms) | FPS | P95 (ms) | RSS (MiB) | Heap JS (MiB) |
|---|---|---:|---:|---:|---:|---:|
| Đường sắt | Bắc | 409 | 60 | 16,7 | 1426 | 346 |
| Đường sắt | Trung | 48 | 60 | 16,7 | 1446 | 76 |
| Đường sắt | Nam | 47 | 60 | 16,8 | 1190 | 91 |
| Đường sắt | Về | 63 | 60 | 16,8 | 1146 | 79 |
| Tự lái | Bắc | 382 | 60 | 16,7 | 1518 | 373 |
| Tự lái | Trung | 47 | 60 | 16,7 | 1424 | 108 |
| Tự lái | Nam | 47 | 60 | 16,8 | 1226 | 102 |
| Tự lái | Về | 46 | 60 | 16,7 | 890 | 103 |

Mốc 72.4 có 57,4–60 FPS, P95 16,7–16,8 ms, tổng RSS 807,4–1.125,3 MiB. Hai lần chuyển vùng 254 và 382 ms đo khi xuống xe khách. Các chặng sau trong tuyến mới thay cảnh nhỏ nên có chi phí khác. Chỉ so sánh tham khảo vì lộ trình và lượng tài nguyên đã tải khác nhau. Cần lưu ý đỉnh RSS cao hơn 72.4. Cảnh mới được nạp theo nhu cầu nhưng phiên game gốc vẫn giữ dữ liệu để quay lại.

## Xác minh

- [Hai hành trình](../../tests/integration/tour81.mjs) gồm lưu giữa chặng, nạp lại đường sắt, gửi hành lý, mua quà và món ăn, sáu tuyến ngắn, khách sạn, hỗ trợ khách lạc, chụp ảnh, đủ ba dấu và về nhà. Ảnh về nhà bằng xe.
- [Kiểm tra bổ sung](../../tests/integration/tour81-extra.mjs) dùng ảnh thử cũ và mới, mở rồi hủy máy bay, tàu thủy, xe thuê và xe đạp. [Kiểm tra điểm dừng](../../tests/integration/tour81-stops.mjs) dùng hồ sơ ở từng bến đã quá giờ để kiểm tra lại cảnh tham quan và phí đổi lịch.
- [Kiểm thử logic](../../tests/tour.test.js) bao phủ 40 tổ hợp phương tiện, số đêm và hành lý. [PGlite](../../tests/integration/career-pg.mjs) chạy migration hai lần, kiểm tra yêu cầu lặp, thời gian, tiền và ca dẫn đoàn.
- Hồ sơ online cần chạy [0120](../../supabase/migrations/202612230120_tour.sql) sau 0119. Chưa áp dụng lên Supabase thật.
