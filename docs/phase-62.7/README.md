# Tham gia sinh hoạt giáo xứ

Đi bộ vào phòng trong giờ sinh hoạt và chọn nút trên bảng hướng dẫn. Có thể rời bằng nút Rời hoạt động hoặc đi ra khỏi phòng. Khi hết giờ, buổi sinh hoạt tự dừng. Lượt chơi chỉ diễn ra trong phòng, không ghi vào hồ sơ và không cộng tiền hoặc XP.

## Thử ở giáo xứ Ánh Sao

Các giờ dưới đây là giờ trong game. Chín giáo xứ khác bắt đầu muộn hơn từ 6 đến 30 phút theo lịch riêng.

| Phòng | Giờ gợi ý | Cách tham gia |
|---|---|---|
| Giáo lý 1, tầng trên nhà mục vụ | 8h | Chọn cách chào đón bạn mới. Có gợi ý nếu cần thử lại. |
| Giáo lý 2, tầng trên nhà mục vụ | 9h | Chọn cách chia sẻ công việc sau buổi sinh hoạt. |
| Ca đoàn, tầng trên nhà mục vụ | 9h–10h, 16h–17h30, 19h–20h30 | Nghe đàn mẫu, chọn Tập cùng ca đoàn và bấm Đô – Mi – Sol – Mi – Đô. Nốt tiếp theo được gạch chân. |
| Nhà bếp, tầng trệt nhà xứ | 10h | Chọn Phụ bếp, lần lượt rửa tay, nhặt rau và rửa rau. |

Các phòng còn lại có chuỗi ba thao tác theo công việc tại phòng. Mỗi thao tác kéo dài 1,6 giây. Chọn Làm lại để chơi thêm một lượt. Các bước này được mô phỏng bằng nút và thanh tiến độ.

## Kiểm tra

```sh
source "$HOME/.bash_profile"
npm test
npm run build
CHROME_CHANNEL=chrome PARISH_ACTIVITIES=1 node tests/integration/parish-houses.mjs
```

Kịch bản Node kiểm tra 16 phòng tại mỗi giáo xứ. Chrome thử lớp học, từng nốt đàn, hướng stereo, phụ bếp và hết giờ. Ảnh kiểm tra nằm trong test-results/phase-62.7/.

Mã chính trong src/game/parish-activities.js, src/game/parish-rooms.js, src/game/parish.js, src/parish-activity.jsx, src/parish.jsx, src/dat.jsx và src/world-menu.css.
