# Phase 51 · Âm thanh động cơ và xe thể thao

Trong **Showroom → Xe thể thao**, chọn xe rồi bấm **Nghe tiếng máy**. Mỗi lượt nghe kéo dài 6,5 giây, có thể dừng sớm. Thử lái miễn phí trong Khám phá. Trong Nghề nghiệp cần đủ tiền và XP để mua tại gara.

| Xe | Động cơ mô phỏng | Giá trong game | XP | Bình | Mẫu âm thanh |
|---|---|---:|---:|---:|---|
| [Strale 82](strale-82.png) | V6 turbo | 650.000.000 ₫ | 4.200 | 60 L | [WAV](strale-82.wav) |
| [Corsa 6S](corsa-6s.png) | 6 xi-lanh đối đỉnh tăng áp kép | 950.000.000 ₫ | 5.000 | 64 L | [WAV](corsa-6s.wav) |
| [Falco R](falco-r.png) | V10 hút khí tự nhiên | 1.450.000.000 ₫ | 6.000 | 80 L | [WAV](falco-r.wav) |

![Falco R trong Khám phá](drive51.png)

Giá, XP, dung tích và gia tốc là thông số cân bằng trò chơi. Cả ba dùng khoang lái chung hiện có. Nội thất theo từng mẫu thuộc Phase 54. Xe thể thao chỉ xuất hiện trong Showroom, Khám phá cá nhân và Nghề nghiệp, chưa mở trong Đoàn xe và thi sát hạch.

## Âm thanh và hiệu năng

- BMW 330i và Mercedes GLC có hai cấu hình bốn xi-lanh riêng. Ba mẫu thể thao dùng cấu hình Strada. Năm xe này có tùy chọn tiếng động cơ riêng khi lái. Xe phổ thông giữ âm cũ.
- Mỗi lần chỉ khởi tạo một bộ đáp ứng xung cho xe người chơi. AudioWorklet xử lý stereo và nội suy tín hiệu giữa hai lần cập nhật. Khi tắt máy, bộ tổng hợp giảm âm rồi bỏ qua xử lý. Chế độ tiết kiệm pin hoặc thiếu AudioWorklet dùng bộ dao động cũ.
- Mỗi xe dùng một thân và bốn bánh dùng chung hình học bánh, một vật liệu cho cả xe. Tải từng tệp STR1 khi xem xe, lưu ngoại tuyến sau lần tải thành công. Bộ nhớ hình học được giải phóng khi đổi xe.
- Mẫu WAV là kết quả dựng ngoại tuyến cùng bộ tổng hợp, gồm ga-lăng-ti, tăng tốc, chuyển số và nhả ga. Chạy `node tools/sports-audio.mjs` để dựng lại. Một lượt Node ở 48 kHz mất 20–102 ms xử lý DSP cho mỗi đoạn 6 giây, có ảnh hưởng của khởi động JIT. Chưa đo thời gian khung hình hay mức pin trên điện thoại thật.

## Nguồn và phát hành

- [Strada](https://github.com/Leonxlnx/Strada), © 2026 Leonxlnx and Strada contributors, [giấy phép MIT](../../public/strada/LICENSE.txt). Dùng ba tệp .car gốc, điều chỉnh sonic-power.js và bộ đọc STR1 từ motor.js. Giữ thông báo MIT trong public/strada khi phân phối.
- Áp dụng [migration 066](../../supabase/migrations/202612180066_sports.sql) sau 065 trước khi phát hành giao diện mua xe. Giao dịch mua, bán và nhiên liệu được kiểm tra bằng PGlite.
- Chạy `npm test`, `npm run test:db`, `npm run build` và `CHROME_CHANNEL=chrome node tests/integration/sports.mjs`. Bài Chrome đo tín hiệu tại AudioWorklet của năm mẫu xe, kiểm tra Xforce, chuyển sang Khám phá rồi khởi động và tăng ga Falco R.
