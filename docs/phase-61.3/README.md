# Phase 61.3 · Nghi thức Thánh lễ ở 10 giáo xứ

Đây là mô phỏng rút gọn trong game. Trình tự tham khảo [Quy chế Tổng quát Sách lễ Rôma, chương IV](https://www.usccb.org/prayer-and-worship/the-mass/general-instruction-of-the-roman-missal/girm-chapter-4). Ba câu tiếng Việt phỏng theo [Is 9, Tv 96 và Lc 2 trong lễ đêm Giáng sinh](https://bible.usccb.org/bible/readings/122526-Night.cfm) dùng chung cho các buổi lễ. Giọng tổng hợp Linh đọc cả ba đoạn. Đáp ca có hoạt ảnh ca đoàn hưởng ứng, chưa có bản hát riêng. Chưa đổi bài đọc theo lịch phụng vụ hằng ngày.

## Tham dự

Đi bộ tới ghế, nhấn Enter để ngồi. Khi dự lễ, nhân vật tự thay đổi tư thế theo cộng đoàn. Đến phần Hiệp lễ, nhấn Enter khi hiện lời mời để đi lên rồi trở lại chỗ cũ.

| Nhập lễ | Bài đọc |
| --- | --- |
| Dâng lễ | Truyền phép |
| Nâng chén | Hiệp lễ |

## Kiểm tra

Chạy `node --test tests/rites.test.js` để kiểm tra cả 10 nơi vào lễ thường và lễ đêm, gồm đường đi của đoàn rước, mốc thoại và thời gian chuyển động. Chụp lại bằng `RITES=1 SANCTUARY_DOCS=phase-61.3 CHROME_CHANNEL=chrome node tests/integration/sanctuary.mjs`. Ảnh dùng camera kiểm thử cố định và ẩn giao diện.
