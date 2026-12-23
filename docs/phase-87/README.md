# 84.7–87.10 · Kiểm tra ngày 23/12/2026

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

Mở [cảnh thử](http://localhost:5173/tests/integration/landscape.html) khi Vite đang chạy. Chọn Hồ Sen, ngoài khơi, sông hoặc tán cây, sau đó đổi gió, mùa hoặc giảm chuyển động. Các nút đổi điều kiện ngay để so cùng một góc. Game lấy tháng theo lịch, chưa tự chạy chu kỳ thời tiết Phase 88.

## Người và xe

Video NPC đến Hồ Sen Plaza · Cận cảnh · Trên xe · Đến nơi · [Số đo](../phase-85/metrics.json)

Cảnh dựng theo kịch bản 18 giây, 1080 × 640, đo khoảng cách giữa các lần trình duyệt gọi requestAnimationFrame. Kết quả 59,9 FPS, P95 16,8 ms chỉ áp dụng cho cảnh này. Kịch bản taxi-ride kiểm tra thao tác trong game riêng cho taxi và xe máy. Trong 276 mẫu ngồi, điểm cao nhất gồm tóc là 1,591 m so với mặt dưới trần 1,62 m. Đáy hông nằm ở 0,580 m trên đệm cao 0,58 m. Chiều dài các đoạn chân nằm trong khoảng 0,390–0,495 m. [32 tổ hợp dáng, tóc và phụ kiện](../phase-85/seat-matrix.json) qua kiểm tra tĩnh. Đây là kiểm tra hộp bao và chiều dài đoạn chân, chưa phát hiện được mọi giao cắt giữa các tam giác của lưới.

Kích thước tham chiếu trong game lấy từ vehicles.js và dat-vehicle-types.js, đơn vị mét. Xforce là mẫu cho taxi. Ghế lái dùng mốc mắt, ghế khách dùng vị trí trên từng tuyến.

| Xe | Rộng | Cơ sở | Bán kính bánh | Cao mắt | Khoảng cách tâm hai lốp |
| --- | ---: | ---: | ---: | ---: | ---: |
| Xforce | 1,81 | 2,65 | 0,34 | 1,515 | 1,56 |
| Xe số DAT | 0,64 | 1,24 | 0,28 | — | Một hàng |
| Buýt thành phố | 2,24 | 4,50 | 0,46 | 2,06 | — |
| Tải C1 | 2,05 | 3,35 | 0,42 | 2,29 | 1,75 |

### Xe mẫu và đối chiếu hai phiên bản

Ảnh đối chiếu gồm bản trước ở nửa trái và bản sau ở nửa phải. Hai hàng đầu là góc bám đuôi. Hai hàng dưới là góc buồng lái. Đã chỉnh đường quay để dừng tại ô P1-01 và kiểm tra riêng việc lấy, trả vé đỗ xe.

Ảnh 42 mẫu xe · [Danh sách và kích thước trong cảnh thử](../phase-85/fleet.json). Mỗi mẫu được co giãn riêng để vừa khung. Bài này kiểm tra kết xuất, không dùng để so kích thước thật.

Video trước · Video sau · [So sánh vật lý](../phase-85/physics.json) · Xe tải trong mưa · Xe ngược chiều · Gương

Xforce dùng cửa cắt trên thân và kính, cốp tự mở khi taxi đón hoặc trả khách và phản chiếu chụp sáu hướng khi xe di chuyển gần camera. Mức nhẹ dùng ảnh môi trường tĩnh. Kiểm tra theo thông số 34 mẫu xe gồm vị trí bản lề, điểm cầm vô lăng và bàn đạp. Ghế taxi và xe ôm được kiểm tra riêng. Chưa có video cho từng mẫu xe.

Hai video dùng cùng tọa độ cho góc bám đuôi và buồng lái trên phố, qua cua, cửa hầm Hải Vân và bãi đỗ. Bài quay đặt vị trí xe, mô phỏng gờ bằng xung giảm xóc nên đồng hồ có thể báo 0 km/h. Bản trước là bản đã lưu trong test-results/v85-base. Bài mưa riêng đặt xe tải phía trước và xe van đi ngược chiều. Ở góc lái, [ba gương](../phase-85/mirrors.json) có độ sáng trung bình 89,4 / 78,9 / 64,5 trên thang 255. Không có điểm ảnh nào đạt ngưỡng 250 trong vùng giữa, lấy 80% mỗi chiều ở một khung hình. Đây là chỉ báo mất chi tiết do quá sáng trong cảnh thử.

Mô phỏng độc lập theo bước 1/120 giây cho cùng kết quả trước và sau. Xforce phanh từ 80 km/h cần 26,59 m đường khô, 34,98 m mưa và 61,81 m tuyết. Phản ứng va chạm với C1 ở tốc độ tiếp cận 7 m/s giữ nguyên. Ba đề đường trường song, pho, deo đều đạt 100 điểm.

## Nước

| Khu vực | Mặt tham chiếu trong cảnh (m) | Mốc kiểm tra |
| --- | ---: | --- |
| Ngoài khơi | −0,33 | Lưới theo camera, sóng theo tọa độ thế giới |
| Hải Minh | −0,64 | Cầu dẫn, chân cầu và tàu tập lái |
| Vịnh | −0,345 | Vùng chuyển tiếp |
| Đảo | −0,18 ± 0,045 | Mép cát ướt |
| Phà sông | −0,62 | x = −325, z từ 410 đến 610 |
| Hồ Sen | 0,185 | Tâm (−480, 326), bờ đi bộ |
| Sông lười | 0,30 | Tâm (−555, 737), bán trục 17 và 25 |

Các mốc thuộc từng cảnh. Thủy triều nghiệp vụ cảng chưa điều khiển tất cả các mặt nước. Sóng dài điều khiển tàu tập lái, gợn nhỏ chỉ tạo hình. Bọt và độ sâu được ước lượng theo vùng. Vòng gợn cá ở hồ dùng điểm định sẵn. Sáu phao luồng và tàu hàng lấy cao độ sóng chung. Đã kiểm tra tàu máy và tàu khách về bến và neo thêm 90 giây ở bước 1/60 giây, sai lệch giữa vị trí tàu và phép tính sóng dưới 1 mm.

Đo [cao độ trên GPU](heights.json) bằng cách ghi tọa độ nội suy của lưới vào bộ đệm số thực rồi đối chiếu công thức CPU cùng tọa độ. Mỗi khu lấy 4.356 điểm ở bốn thời điểm, cấu hình chuẩn. Lưới gần mắt tại bến phà giảm sai lệch tối đa từ 40,86 xuống 7,29 mm. Kết quả chỉ áp dụng cho vùng lấy mẫu, chưa bao gồm toàn bộ đường chân trời và cấu hình thấp.

| Mặt nước | P95 (mm) | Tối đa (mm) |
| --- | ---: | ---: |
| Cảng | 3,13 | 8,23 |
| Vịnh | 2,41 | 5,90 |
| Hồ Sen | 2,81 | 3,84 |
| Bến phà | 3,96 | 7,29 |
| Ngoài khơi | 0,46 | 1,80 |
| Sông lười | 2,98 | 4,15 |
| Hồ tạo sóng | 4,49 | 5,80 |

Biển · Sông · Hồ · Vòng bơi · [Số đo camera](lap.json)

Camera vào chế độ dưới nước khi mắt thấp hơn mặt nước 1,8 cm và thoát khi mắt cao hơn 1,8 cm. Vòng bơi dùng đường đi lập trình và thao tác xoay camera trong game. Trong 1.450 mẫu có 671 mẫu dưới nước và 6 lượt ngoi lên. Không có mẫu y dưới 0,30 mà bán kính chuẩn hóa ra ngoài 0,78–1,22. Phép đo không bắt được mọi giao cắt mặt phẳng gần với bờ. Góc đổi lớn nhất 0,091 rad và độ dịch dọc lớn nhất 0,272 m giữa hai mẫu. Cần xem thêm ở tốc độ khung hình thấp.

## Cây và gió

Tán cây · Gió giật · Đổi hướng · [Số liệu WebGL](frames.json)

Cây lá rộng ở phố, rừng DAT, công viên, sân thi, khu thương mại, công viên nước, vùng cao, khu bảo tồn và vườn giáo xứ dùng lịch Việt Nam của game. Hồ Sen có thêm chuyển động cành, hoa, cỏ và lá phủ chi tiết. Thông, dừa và ô liu giữ màu. Dừa ở khu nghỉ dưỡng, công viên nước và khu bảo tồn đã gắn trọng số gió riêng để mái nhà và vật trang trí đứng yên.

Mô hình ghép chỉ thay đổi phần tán đã đánh dấu. Màu và kích thước được khôi phục từ dữ liệu gốc. Hồ Sen giới hạn 100 lá chuyển động, cấu hình thấp 24. Các khu dùng chung tối đa 64 lá trong bán kính 35 m. Vùng loại trừ gồm vật cản, nhà ở, gara, đèo, nhà thờ và hai dãy nhà bên mỗi giáo xứ. Đã kiểm tra 10 giáo xứ. Mái trang trí thiếu dữ liệu va chạm và từng cây đơn lẻ chưa được kiểm định thủ công.

Tháng 3 · Tháng 6 · Tháng 10 · Tháng 12 · [Bộ nhớ](route.json)

Sáu vòng phố – hầm – bãi đỗ – hồ trên Chrome ghi tổng RSS theo MiB lần lượt là 1927, 1886, 1828, 2037, 2018, 2100. Tổng RSS có thể đếm trùng vùng nhớ dùng chung. Sáu vòng chưa đủ để kết luận về rò rỉ trong phiên nhiều giờ.

### Chạy lại

Dùng Node với Vite tại localhost cổng 5173. Trong tests/integration, các bài fleet85.mjs, taxi-study.mjs, seat-matrix.mjs, visibility85.mjs, water-heights.mjs, landscape.mjs và river-orbit.mjs ghi đè dữ liệu tương ứng. drive-regression.mjs và map-review.mjs cần bản nguồn đối chiếu trong test-results/v85-base gồm src, tests/fixtures, package.json và index.html.
