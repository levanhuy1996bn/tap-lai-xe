# Phase 62.10 · Hiệu năng giáo xứ

Đã kiểm tra trên Mac mini M4, RAM 16 GB. Chưa có số đo điện thoại thật. Chrome trên Mac dùng vùng vẽ 844 × 390 ở chất lượng thấp, bật Giáng sinh, tắt tự điều chỉnh. Mỗi điểm lấy mẫu 2,5 giây. Dùng cùng vị trí và giờ lễ đêm 24/12 cho hai lần đo. Khoảng cách sân tính từ nhân vật đến ngưỡng cửa Ánh Sao. Số tam giác và lượt vẽ là trung bình mỗi khung hình của toàn cảnh. P95 là mốc thời gian mà 95% khoảng cách giữa hai khung hình liên tiếp không vượt quá.

## Kết quả ngày 22/12/2026

So sánh 7 mẫu sân và 10 mẫu trong nhà thờ. Mỗi mẫu có 12 giáo dân trong danh sách mô phỏng. Các hàng sân theo thứ tự tiến gần và lùi ra. Lượt đo sân cuối dùng phép kiểm tra tường sau khi mở cửa. Cảnh bên trong không đi qua nhánh kiểm tra này.

| Vị trí | Tam giác trước | Tam giác sau | Lượt vẽ trước → sau | FPS sau | P95 trước → sau (ms) |
|---|---:|---:|---:|---:|---:|
| yard-85 | 355959 | 356006 | 336 → 336 | 60 | 17.6 → 17.5 |
| yard-45 | 495034 | 392442 | 315 → 299 | 60 | 17.6 → 17.5 |
| yard-16 | 508365 | 405763 | 354 → 338 | 60 | 17.4 → 17.3 |
| yard-6 | 488903 | 384340 | 348 → 332 | 60 | 17.5 → 17.5 |
| yard-16 | 508365 | 405763 | 354 → 338 | 60 | 17.5 → 17.6 |
| yard-45 | 495045 | 392445 | 315 → 299 | 60 | 17.5 → 17.4 |
| yard-85 | 356009 | 356004 | 336 → 336 | 60 | 17.4 → 17.6 |
| anh-sao | 478636 | 467201 | 351 → 351 | 60 | 17.5 → 17.6 |
| an-binh | 476284 | 464771 | 296 → 296 | 60 | 17.6 → 17.5 |
| thien-an | 443115 | 433000 | 420 → 420 | 60 | 17.6 → 17.5 |
| duc-ba | 460209 | 448874 | 283 → 283 | 60 | 17.5 → 17.5 |
| thanh-giuse | 465722 | 454470 | 282 → 282 | 60 | 17.5 → 17.4 |
| fatima | 440226 | 430044 | 300 → 300 | 60 | 17.5 → 17.5 |
| la-vang | 439258 | 427846 | 276 → 276 | 60 | 17.5 → 22 |
| man-coi | 465427 | 455260 | 324 → 324 | 60 | 17.6 → 19.3 |
| thanh-phero | 433535 | 422063 | 296 → 296 | 59.6 | 17.5 → 17.7 |
| kito-vua | 484373 | 472975 | 300 → 300 | 60 | 17.7 → 18.6 |

Sân · Trung bình 458240 → 384680 tam giác mỗi khung hình, giảm 16.05%.

Trong nhà thờ · Trung bình 458678 → 447650 tam giác mỗi khung hình, giảm 2.40%.

FPS gần mức 60 cả trước và sau. P95 ở La Vang tăng lên 22 ms trong lượt đo có chạy đồng thời bộ kiểm thử Node. Không thể kết luận FPS tăng hay mức tiêu thụ pin giảm từ các mẫu này.

## Thay đổi

- src/game/parish-view.js và src/parish.jsx kiểm tra vùng nhìn của camera trước khi dựng người, xe và một số chi tiết. Biên dự phòng giữ được cánh tay, nến và vật đang cầm. Chỉ tải lên GPU phần bộ đệm đang dùng.
- Tính khoảng cách từ camera đến mép khu hoạt động. Ở xa hơn 28 m cập nhật hình ảnh nhân vật khoảng 15 lần/giây, xa hơn 60 m khoảng 8 lần/giây. Khi ở gần, chất lượng thấp dùng 30 lần/giây và chất lượng thường theo khung hình. Đổi hướng nhanh, di chuyển camera hoặc thay đổi độ phóng đại sẽ cập nhật sớm hơn. Lịch, lời thoại và logic tương tác tiếp tục chạy độc lập.
- src/churches.jsx, src/parish-houses.jsx và src/game/church-view.js phân biệt khu trong nhà và ngoài sân. src/shrine.jsx bỏ qua hang đá khi toàn bộ hình chiếu nằm sau tường. Khi cửa chính mở, phép kiểm tra dùng tường sau cung thánh. Giữ cảnh khi chụp ảnh, nhìn từ trên cao hoặc từ phía sau.

## Đo trên máy phát triển

```sh
source "$HOME/.bash_profile"
node --test tests/parish-view.test.js
PARISH_DISTANCE=1 ALL_CHURCHES=1 CHROME_CHANNEL=chrome node tests/integration/night-performance.mjs
GROTTO_DOCS=phase-62.10 DAYLIGHT=1 PARISHES=anh-sao,an-binh,thien-an CHROME_CHANNEL=chrome node tests/integration/night-grotto.mjs
COURTYARD=1 CHROME_CHANNEL=chrome node tests/integration/parish-houses.mjs
PARISH_ACTIVITIES=1 CHROME_CHANNEL=chrome node tests/integration/parish-houses.mjs
```

## Đo trên Android qua USB

Cần điện thoại đã cho phép gỡ lỗi USB với máy phát triển. Mở Chrome, xoay ngang và giữ màn hình sáng. Đặt ANDROID_SERIAL bằng mã thiết bị có trạng thái device. Dùng cổng 5651 chưa có dịch vụ khác.

```sh
source "$HOME/.bash_profile"
export ADB="$HOME/Library/Android/sdk/platform-tools/adb"
"$ADB" devices
ANDROID_SERIAL="<mã thiết bị>" PARISH_DISTANCE=1 ALL_CHURCHES=1 node tests/integration/night-performance.mjs
```

Kịch bản mở tab mới, dùng bộ nhớ phiên riêng cho dữ liệu thử, chuyển tiếp qua USB và dọn kết nối khi kết thúc. Giữ kích thước cửa sổ thực tế trên điện thoại. Đọc pin, nhiệt độ pin và bộ nhớ PSS của Chrome ở đầu và cuối, nếu hệ thống cung cấp. PSS có thể gồm các tab khác. Nhiệt độ pin khác nhiệt độ GPU. Chế độ Android này chưa được xác minh trên phần cứng. Không dùng kết quả trên Mac để suy ra mức nhiệt hay FPS điện thoại.
