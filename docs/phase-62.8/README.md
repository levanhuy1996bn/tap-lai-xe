# Sự kiện và trò chuyện tại sân giáo xứ

Trong Hành trình của tôi, đỗ xe rồi đi bộ tới sân trước nhà thờ. Gần cửa chính có lịch sinh hoạt và giờ lễ. Các giờ sau tính theo đồng hồ trong game tại giáo xứ Ánh Sao. Chín giáo xứ còn lại lệch từ 6 đến 30 phút theo ca trực của từng nơi.

| Giờ ở Ánh Sao | Người phụ trách | Hoạt động |
|---|---|---|
| 7h00–8h00 | Người phụ trách sân | Gói hai phần quà. Tên sự kiện thay đổi vào Chúa nhật và ngày 24–25/12. |
| 8h00–10h00 | Sơ | Tưới hai bồn hoa cạnh nhà thờ. |
| 14h00–16h30 | Người phụ trách sân | Gom ba đám lá trong sân. |

## Tham gia

1. Tìm nhân vật có dấu vàng. Đứng gần và chọn **Nhận việc**.
2. Theo mũi tên và số mét trên bảng. Đến gần vòng vàng rồi bấm nút thao tác. Quà đã gói có nơ, hoa đã tưới có giọt nước, lá đã gom biến mất.
3. Quay lại gặp người phụ trách và chọn **Báo hoàn thành**. Mở điện thoại → Túi đồ → Nhật ký giáo xứ để xem kết quả.

Có thể hủy trước khi báo hoàn thành. Rời sân, hết ca hoặc chuyển ngày sẽ bỏ phần đang làm. Nhật ký giữ tối đa 200 mục gần nhất trên trình duyệt cho mỗi hồ sơ và giáo xứ, gồm cả thắp nến và dự lễ. Mỗi sự kiện được ghi một lần mỗi ngày trong game. Không cộng tiền, XP hay vật phẩm.

## Trò chuyện

Khi người phụ trách sân, sơ hoặc linh mục đang tiếp khách, đến trong vòng 3 m để chào và hỏi lịch. Nhân vật có thể vẫy tay đáp lại. Người phụ trách sân chỉ chỗ đỗ xe, sơ hướng dẫn tìm lớp giáo lý và linh mục chỉ đường đến hang đá sau lễ. Lời đáp hiển thị bằng chữ. Khi nhân vật đang cầu nguyện, các nút trò chuyện sẽ ẩn.

## Kiểm tra cục bộ

```sh
source "$HOME/.bash_profile"
node --test tests/parish-events.test.js tests/parish-journal.test.js
COURTYARD=1 CHROME_CHANNEL=chrome node tests/integration/parish-houses.mjs
npm test
npm run build
```

Node kiểm tra lịch và các điểm đứng ở 10 giáo xứ, đổi hồ sơ, ngày đặc biệt, giới hạn khoảng cách, hủy và ghi trùng. Chrome đặt nhân vật tại các điểm cần kiểm tra ở Ánh Sao và bấm giao diện thật. Ảnh nằm trong test-results/phase-62.8/.

Mã điều phối nằm ở src/game/parish-events.js và src/game/parish.js. Phần hiển thị và hội thoại nằm ở src/parish.jsx, src/parish-courtyard.jsx và src/dat.jsx. Nhật ký dùng src/game/parish-journal.js và src/career-phone.jsx.
