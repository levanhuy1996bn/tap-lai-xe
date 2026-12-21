# Lịch phụng vụ trong game

Đi bộ tới cửa chính để xem ngày giờ trong game, năm bài đọc Chúa nhật A/B/C, các giờ cử hành và buổi kế tiếp. Khi tới bên ghế, nhấn Enter để tham dự. Cả 10 giáo xứ dùng giờ Việt Nam (UTC+7).

| Mùa Vọng | Phục sinh |
| --- | --- |
| Hiện Xuống | Thường niên |

## Giờ cử hành trong game

| Ngày | Giờ |
| --- | --- |
| Ngày thường | 05h00, 11h30, 18h00 |
| Chúa nhật | 05h00, 11h00, 18h00 |
| Thứ Năm Tuần Thánh | 18h00 Tiệc Ly |
| Thứ Sáu Tuần Thánh | 15h00 Tưởng niệm Cuộc Thương Khó, không có truyền phép |
| Thứ Bảy Tuần Thánh | 20h00 Canh thức Vượt Qua |
| 24/12 | 05h00, 11h30, 19h00 ca đoàn, 21h00 lễ đêm |

Giờ do game quy định để phù hợp đồng hồ chạy nhanh 90 lần. Lễ chiều thứ Bảy thường dùng lịch Chúa nhật kế tiếp. Lễ đêm tiếp tục qua nửa đêm. Giờ bên trên không dùng để tra cứu lịch của giáo xứ ngoài đời.

## Căn cứ và phạm vi

- Tính Phục sinh theo lịch Gregory và lấy các ngày liên hệ từ mốc này. Chọn phương án mừng Chúa Thăng Thiên vào Chúa nhật VII Phục sinh theo [hướng dẫn năm 2026 của Hội đồng Giám mục Việt Nam](https://hdgmvietnam.com/chi-tiet/loi-thong-bao-long-trong-ve-le-phuc-sinh-va-nhung-ngay-le-chinh-trong-nam-phung-vu-2026-duoc-cong-bo-vao-ngay-le-chua-hien-linh).
- Có ngoại lệ [Lễ Tro trùng Tết năm 2026](https://hdgmvietnam.com/chi-tiet/uy-ban-phung-tu-thong-bao-ve-viec-cu-hanh-le-tro-nam-2026). Mùa Chay bắt đầu 18/2, cử hành Lễ Tro 20/2. Chưa tự cập nhật các quyết định địa phương của những năm khác.
- Màu áo tham khảo [Quy chế Tổng quát Sách lễ Rôma, số 346](https://www.usccb.org/prayer-and-worship/the-mass/general-instruction-of-the-roman-missal/girm-chapter-6). Chọn màu hồng vào Chúa nhật III Mùa Vọng và IV Mùa Chay.
- [Tam nhật Vượt Qua](https://hdgmvietnam.com/chi-tiet/tuan-thanh-tam-nhat-vuot-qua-la-gi--50591) được mô phỏng rút gọn. Chưa tái hiện đầy đủ các nghi thức riêng như rửa chân và làm phép lửa.
- Năm A/B/C là chỉ báo lịch. 21 đoạn đọc mới dùng giọng Linh, phỏng theo chủ đề và dùng chung giữa các ngày cùng mùa. Ngoài mùa Giáng sinh, bài suy niệm dùng hai đoạn về gia đình có sẵn. Chưa bao gồm sách bài đọc từng ngày, toàn bộ lễ nhớ và mọi trường hợp trùng lễ.

## Kiểm tra

Chạy `node --test tests/liturgical-calendar.test.js` và `CALENDAR=1 SANCTUARY_DOCS=phase-61.6 CHROME_CHANNEL=chrome node tests/integration/sanctuary.mjs`. Ảnh dùng camera cố định.
