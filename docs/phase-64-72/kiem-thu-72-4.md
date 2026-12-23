# 72.4 · Kiểm thử hành trình và hiệu năng

Ngày 22/12/2026 · Đã chốt phase 72.4 sau khi kiểm tra logic và chạy trọn hành trình trên Chrome máy Mac.

## Hành trình mẫu

Bài `tests/release-tour.test.js` dùng hồ sơ khách riêng có phòng trọ, 20.000 đ, không sở hữu xe. Kịch bản dùng hàm xử lý vé, cửa hàng, đi bộ và va chạm trong game. Thời gian chờ xe được chuyển đến các mốc cần kiểm tra. Mỗi lần khôi phục đều đọc lại hồ sơ đã tuần tự hóa và dựng lại phiên chơi.

| Mốc | Số dư | Kết quả |
|---|---:|---|
| Đi bộ từ khu nhà trọ, đặt vé khứ hồi | 8.000 đ | Đúng bến, đúng giá 12.000 đ |
| Tải lại trên xe và khi xuống nghỉ tại Bến Gió | 8.000 đ | Giữ vé, tiếp tục đúng chặng |
| Đi bộ đến Hải Đăng, nhận phòng 302, tải lại | 4.000 đ | Còn quyền sử dụng phòng |
| Mua sách Vịnh lúc bình minh ở Bến Ngọc | 2.500 đ | Trừ 1.500 đ |
| Trả sách còn niêm phong | 4.000 đ | Hoàn đủ 1.500 đ |
| Lên xe về, kết thúc tại bến cũ và đi bộ qua cửa phòng trọ | 4.000 đ | Đúng nhà, không phát sinh xe, không còn vé, lượt thăm hay trạng thái gửi xe |

Kết quả trên xác nhận luồng xử lý của game. Kịch bản giao diện Chrome trong `tests/integration/release-tour.mjs` cũng hoàn thành với số dư 4.000 đ và không ghi nhận lỗi JavaScript.

## Kiểm tra hồi quy

| Nhóm chạy riêng | Số bài đạt | Ví dụ đã kiểm tra |
|---|---:|---|
| Nghề và kinh tế | 61 | Điều kiện nhận việc, trả công, ca dịch vụ, xe khách, thuyền trưởng, phi công, bàn giao và kinh doanh |
| Phương tiện và gara | 36 | Xe cũ, mua bán, vị trí đỗ, bảo dưỡng, xe ben, xe khách và xe chuyên dụng |
| Cửa hàng | 22 | Bốn trung tâm, quà tặng, thử đồ, đổi trả, giao hàng, thời gian mở cửa và ca quản lý |

Các nhóm trên là tập con của 1.305 bài tự động đã đạt. Bản dựng phát hành và bản dựng kiểm tra riêng đều biên dịch thành công. Hai kịch bản PostgreSQL cục bộ `career-pg.mjs` và `travel-party-pg.mjs` đều đạt. Không có thao tác trên tài khoản thật.

## Đo trên máy tính

Máy Apple M4, RAM 16 GiB, Node.js 22.23.3. Chạy `tests/integration/tour-cpu.mjs` độc lập. Thời gian thực thi từng tác vụ dùng đồng hồ đơn điệu. P95 lấy mẫu thứ 95% theo thứ tự tăng dần, làm tròn lên.

| Tác vụ | Số mẫu | Trung vị | P95 |
|---|---:|---:|---:|
| Dựng lại phiên đi bộ khi về Bắc Thành | 20 | 586,35 ms | 748,08 ms |
| Xử lý 60 bước mô phỏng đi bộ | 120 | 0,444 ms | 0,756 ms |
| Tạo hình học cảng Hải Minh | 30 | 9,29 ms | 17,41 ms |

Lần dựng phiên đầu mất 605,07 ms. Mức RAM cư trú cao nhất của tiến trình Node là 587,61 MiB trong toàn bộ bài dựng lặp. Thời gian dựng phiên chỉ tính phần logic. Để biết độ trễ người chơi cảm nhận còn cần tính thời gian tải tài nguyên và vẽ cảnh trên trình duyệt.

## Chrome trên máy Mac

[Nhật ký số đo gốc](72-4-chrome-mac.json) · Chrome 159.0.8154.113 chạy tự động ở chế độ headless, cửa sổ 1366 × 880, GPU Apple M4 qua ANGLE Metal. Mỗi cảnh có một mẫu khoảng 5 giây sau 1,5 giây chờ ổn định. FPS và P95 tính theo khoảng cách giữa các callback requestAnimationFrame. Không suy ra FPS thấp nhất từ các giá trị trung bình này.

| Cảnh | FPS trung bình | P95 khung hình (ms) | Khung trên 50 ms | Tổng RSS Chrome (MiB) | RSS renderer (MiB) | JS heap (MiB) |
|---|---:|---:|---:|---:|---:|---:|
| Bắc Thành | 57,4 | 16,8 | 1/288 | 1.088,1 | 614,7 | 255,5 |
| Xe khách | 60,0 | 16,7 | 0/301 | 807,4 | 401,5 | 131,3 |
| Phố biển | 60,0 | 16,7 | 0/301 | 812,9 | 415,6 | 58,4 |
| Cảng Hải Minh | 60,0 | 16,7 | 0/301 | 845,7 | 445,9 | 76,6 |
| Phòng trọ | 60,0 | 16,7 | 0/301 | 1.125,3 | 641,5 | 258,8 |

**Chuyển vùng** mất 254 ms khi xuống xe ở Hải Minh và 382 ms khi xuống xe ở Bắc Thành. Mỗi chiều đo một lần. Đây là thời gian đến khi có thể thấy giao diện vùng đích và qua hai nhịp vẽ. Số liệu này khác với bài đo dựng mới phiên chơi bằng Node ở trên.

Đọc RSS ngay sau từng mẫu từ danh sách tiến trình của phiên Chrome thử nghiệm. Tổng RSS đã gồm renderer và có thể đếm lặp trang bộ nhớ dùng chung. Các cột bộ nhớ không cộng với nhau. Giá trị cao nhất trong năm lần đọc chưa thể hiện đỉnh RAM của toàn bộ hành trình. Một lượt chạy chưa đủ kết luận về rò rỉ bộ nhớ.

## Điện thoại thật

Chưa đo trên điện thoại thật. Ngày 22/12/2026, chủ dự án quyết định chốt phase 72.4 với phạm vi máy tính. Kết quả trên Mac chỉ áp dụng cho cấu hình đã thử.

## Chạy lại

Từ thư mục gốc trên máy phát triển, nạp cấu hình shell rồi chạy từng bài độc lập.

```sh
source "$HOME/.bash_profile"
npm test
npm run build
node tests/integration/career-pg.mjs
node tests/integration/travel-party-pg.mjs
node tests/integration/tour-cpu.mjs
node tests/integration/release-tour.mjs
```

Bài Chrome dùng cổng 5636 trên loopback, bản dựng riêng trong test-results/qa-724 và hồ sơ khách trống. Bài cố định giờ mở cửa tại Hải Minh, đưa đồng hồ vé tới mốc nghỉ và đến bến, dùng phím điều hướng để vào phòng trọ. Mỗi cảnh chờ ổn định 1,5 giây rồi đo khoảng cách giữa các lần gọi requestAnimationFrame trong 5 giây. Đọc tên renderer trước khi so sánh. JS heap chỉ phản ánh bộ nhớ JavaScript. Hai thời gian chuyển vùng được đo từ thao tác xuống xe đến khi nút của vùng đích xuất hiện và qua hai lần gọi vẽ.

Với điện thoại Android thật đã cho phép gỡ lỗi và đang mở Chrome, chạy `node tests/integration/release-tour-android.mjs` sau khi nạp cấu hình shell. Bài thử dùng một máy đã cấp quyền, chuyển tiếp cổng tạm thời và gỡ khi kết thúc. Dùng hồ sơ Chrome thử riêng. Dữ liệu ghi ở test-results/tour-android.json. Bộ nhớ Android lấy theo PSS của gói Chrome, có phương pháp tính khác với tổng RSS trên Mac. Chế độ COMPACT chỉ thay đổi kích thước và cảm ứng trên máy tính, không tính là kết quả điện thoại thật.
