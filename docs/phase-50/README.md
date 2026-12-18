# Phase 50 · Bản thử nghiệm 14.0.0

## Điều khiển

Bấm X một lần để chuyển một góc. Giữ X không tua liên tiếp. Thứ tự là **Ghế lái → Sau xe → Từ trên → Chéo bên → Trước xe → Khoang lái → Ghế lái**. Chọn trực tiếp một góc rồi bấm X sẽ chuyển sang góc kế tiếp. Điện thoại có nút X trong giao diện lái thu gọn. Khi đang đạp xe, X vẫn điều khiển xi nhan phải.

Giảm 20% tốc độ phản hồi ban đầu khi đánh lái. Khi đỗ xe và đã quay được một phần tư hành trình, mức giảm còn 8%. Thả phím vẫn trả lái như cũ. Khi đổi trái sang phải hoặc ngược lại, bánh trước về thẳng rồi mới bắt đầu đánh lái sang bên kia.

| Tốc độ | Góc bánh trước sau 0,2 giây giữ phím trước khi sửa | Sau khi sửa |
|---|---:|---:|
| 10 km/h | 1,332° | 1,069° |
| 50 km/h | 0,464° | 0,371° |
| 80 km/h | 0,236° | 0,188° |

Mô phỏng trên mặt đường nhựa khô với xe mặc định và 24 bước ở 120 Hz. Bài kiểm tra bổ sung lặp tám lần trái phải ở 20, 30, 50, 80 và 110 km/h, nhấn 0,2 giây rồi nhả 0,3 giây.

## Đèo Mây

Địa hình xa dùng lưới thưa với biên lấy mẫu mỗi 2 m như lưới gần. Khi ra xa, ô chuyển sang lưới thưa từ 120 m. Khi lại gần, ô đổi về lưới đầy đủ dưới 90 m. Khoảng chênh giúp tránh phải dựng lại liên tục khi lùi và tiến ở ranh giới. Cây xa gộp thành một nhóm tán đơn giản, bỏ đá nhỏ ở xa. Tán thông trên đèo bỏ các tam giác có diện tích bằng không ở đỉnh.

Đo trên Chrome, Apple M4 dùng Metal, màn hình giả lập 844 × 390, mật độ điểm ảnh 2, CPU giảm tốc hai lần, đồ họa thấp, tiết kiệm pin ở 24 FPS. Mỗi cặp số ghi theo thứ tự trước và sau. Đây là một lượt đo tại từng vị trí. Thời gian GPU đo bằng truy vấn WebGL2 quanh các lệnh vẽ, không bao gồm toàn bộ chi phí của trình duyệt.

| Góc máy | Tam giác | Lượt vẽ | GPU (ms) | Bộ đệm JS (MiB) |
|---|---:|---:|---:|---:|
| Xuất phát | 111.683 → 91.239 | 191 → 191 | 0,44 → 0,31 | 61,56 → 59,85 |
| Gần cầu | 150.119 → 111.836 | 199 → 200 | 1,62 → 0,53 | 64,45 → 62,59 |
| Đoạn rừng | 170.433 → 111.583 | 196 → 197 | 0,64 → 0,57 | 63,31 → 61,42 |
| Trên đèo | 114.437 → 88.861 | 189 → 189 | 0,92 → 0,41 | 61,44 → 59,81 |

Ở hai đoạn có rừng, thêm một lượt vẽ cho cây xa giúp giảm số tam giác. Thời gian từ bấm mở đến lượt vẽ đầu tiên trong Vite dev là 2.715 ms trước và 2.680 ms sau. Chênh lệch này nhỏ, cần nhiều lần đo hơn để kết luận về thời gian tải. Bộ đệm JS đo bằng Runtime.getHeapUsage, không đại diện toàn bộ RAM máy hoặc VRAM.

## Kiểm tra lại tại máy

```sh
source "$HOME/.bash_profile"
CHROME_CHANNEL=chrome npm run release:check
CHROME_CHANNEL=chrome node tests/integration/camera-cycle.mjs
CHROME_CHANNEL=chrome MINUTES=30 npm run test:pass
npm run test:soak
git diff --check
```

Bài test:pass dùng Playwright trên Vite cục bộ, dịch chuyển xe bám tuyến đường đèo với tốc độ 12 m/s và đổi hướng ở hai đầu. Mỗi phút thu gom rác và lấy mẫu 20 khung hình có lệnh vẽ. Bài này đo dựng cảnh và tải ô địa hình. Bài test:soak mô phỏng 60 phút lưu lượng giao thông và chuyển vùng tăng tốc trong Node, không dùng WebGL.

## Kết quả ngày 18/12/2026

- Bản `14.0.0.mxsqkufs` qua `npm run release:check` với 592 bài Node, PGlite đến migration 064, build và Chrome. Thử cả hai chế độ tiết kiệm pin, khôi phục ngoại tuyến, đoàn xe, cứu hộ và thi công. Trên bản build, thời gian vào chuyến mới là 1.375 ms và lái tiếp là 1.213 ms trong bài beta-pages.
- [30 mẫu WebGL trên Đèo Mây](30-phut.json) không ghi nhận mất ngữ cảnh. Mỗi trường median là cặp lượt vẽ và tam giác. Trung vị tốc độ ở các lần lấy mẫu là 24.9 FPS. Heap sau thu gom rác tại phút 10, 15 và 30 lần lượt là 117,03, 115,78 và 116,10 MiB. Đây là phiên kiểm tra địa hình khởi chạy trước thay đổi phím X và tốc độ đánh lái. Hai thay đổi điều khiển được kiểm tra riêng trong Chrome và bộ test bản phát hành.
- Mô phỏng 60 phút tăng tốc qua 1.693 lần chuyển ô. Heap Node từ 55,09 MiB ở phút 10 đến 55,20 MiB ở phút 60.
- Kiểm tra phím X ở sân tập và Đèo Mây qua camera-cycle.mjs. Thử vòng camera bằng phím và nút cảm ứng trong beta-mobile.mjs. Máy không có điện thoại thật kết nối. Bản 14.0.0 mới ở máy cục bộ, chưa áp dụng SQL hoặc triển khai lên máy chủ thật.

## Điều kiện triển khai

- Kiểm tra điện thoại cấu hình thấp thực tế, theo dõi nhiệt, bộ nhớ, chuyển ứng dụng và thao tác đạp phanh khi đổi góc.
- Sao lưu và đối chiếu phiên bản hiện hành theo [hướng dẫn vận hành](../van-hanh.md). Đối chiếu các migration đã áp dụng, bổ sung bản còn thiếu theo thứ tự đến 064. Chạy [kiểm tra 064](../sql/check-064.sql) bằng tài khoản quản trị. Cả năm cờ cần đúng. Đối soát số dư và lịch sử giao dịch trước khi mở ghi.
- Trên bản xem trước, thử đăng nhập, khôi phục hồ sơ và hợp đồng hai người bằng hai tài khoản thử. So khớp mã build ở version.json. Giữ bản triển khai trước để quay lại nếu cần.
