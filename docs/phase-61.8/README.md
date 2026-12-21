# Sân vườn tại 10 giáo xứ

Đi bộ tới cạnh ghế đá, nhấn **Enter** để ngồi và nhấn lần nữa để đứng dậy tại điểm vừa bước tới. Có thể kéo chuột xoay góc nhìn. Ghế sân vườn tách riêng với ghế dự lễ.

| Nghỉ trên ghế đá | Bồ câu kiếm ăn |
| --- | --- |
| Vườn Ánh Sao ban ngày | Đài phun nước ban đêm |

Mỗi nơi có 24 ghế và hai đài phun nước. Ban ngày từ 5h30 đến trước 18h30, bồ câu đi quanh hồ và bay lên khi người chơi đến gần. Âm thanh nước, lá và tiếng gù được tổng hợp trong game. Chỉnh âm lượng môi trường trong cài đặt. Chế độ giảm chuyển động giữ cảnh tĩnh. Mức đồ họa tiết kiệm giảm số chim và lá, tắt đèn chiếu động ở hồ.

## Kiểm tra

- `node --test tests/garden-life.test.js` kiểm tra vị trí và thao tác ngồi ở 240 ghế, chim cất cánh, khoảng cách và hướng âm thanh.
- `CHROME_CHANNEL=chrome node tests/integration/garden-life.mjs` kiểm tra phím Enter tại 10 giáo xứ và kết xuất âm thanh bằng Web Audio ngoại tuyến. Ảnh kiểm thử sử dụng camera cố định, ẩn giao diện.
