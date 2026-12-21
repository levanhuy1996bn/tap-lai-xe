# Đưa đón trẻ tại 10 trường mầm non

Đứng bên lối đi trước cổng trường, chừa đường cho xe vào bãi. Lịch dùng giờ Việt Nam trong game, từ thứ Hai đến thứ Sáu. Mỗi khung 90 phút trong game kéo dài một phút ở tốc độ mặc định.

| Giờ game | Hoạt động |
| --- | --- |
| 06h30–08h00 | Bốn gia đình lần lượt tới trường. Phụ huynh dắt bé vào lớp Mầm, Chồi hoặc Lá, rồi quay ra một mình. |
| 16h00–17h30 | Phụ huynh tới một mình, gặp con trong lớp, dắt con về bãi và lên xe cùng con. |

| Ô tô mở cửa | Xe máy đến trường |
| --- | --- |
| Qua cổng | Gặp cô giáo |
| Đón con | Rời bãi |

Hai ô ngoài dành cho ô tô, hai ô trong dành cho xe máy. Phụ huynh và trẻ đội mũ khi ngồi trên xe máy. Xe chờ nếu lối đi bị người chơi hoặc xe khác chắn. Lượt đưa đón chỉ mô phỏng từ hai đầu đường nội bộ trước trường đến lớp. Nếu bị chặn quá lâu, lượt còn dang dở kết thúc khi trường chuyển sang hoạt động tiếp theo.

## Kiểm tra

- Chạy `node --test tests/preschool.test.js` để kiểm tra giờ mở cửa, các phòng, đường đi và cả hai ca ở 10 trường.
- Chạy `FAMILIES=1 CHROME_CHANNEL=chrome node tests/integration/preschool.mjs` để chụp các cảnh tại Vườn Sao và cổng chín trường còn lại. Camera kiểm thử dùng thời điểm cố định và ẩn giao diện.
