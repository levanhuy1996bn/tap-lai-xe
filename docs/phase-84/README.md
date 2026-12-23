# 84.1–84.2 · Phòng thử nhân vật

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

Mở [phòng thử](http://localhost:5173/tests/integration/human.html) khi Vite chạy. Chọn mẫu và bật Cận cảnh. Mẫu thử tách khỏi hồ sơ người chơi.

## 84.1 · Quan sát mô hình hiện tại

Ba video đầu dùng WalkerModel với và không có ngoại hình riêng cùng SeatedDriver. Máy quay xoay quanh mẫu, chuyển từ toàn thân sang cận cảnh sau khoảng 2,8 giây. Người đi bộ bước tại chỗ để quan sát khớp.

| Video | Vị trí cần chỉnh |
|---|---|
| Người chơi | Khi bước, đầu lớn so với bề ngang vai. Cổ tay tròn liền khối, gối có đường nối cứng. Kính che hướng nhìn. |
| Tài xế | Ở góc nghiêng, cẳng tay nối thẳng tới vô lăng, thiếu khuỷu và ngón ôm vành. Mắt cố định theo đầu. |
| Khách bộ hành | Bàn chân tiếp tục quét ngang khi đế đang thấp nhất. Khi quay cận, mắt thiếu điểm nhìn riêng. |

Trong bước thường của WalkerModel, nửa chu kỳ chống chân dài π/9,6 ≈ 0,327 m theo quãng đường. Bàn chân quét 2 × 0,24 = 0,48 m so với hông. Chênh khoảng 15 cm giải thích nguy cơ trượt khi đi thẳng đều. Đây là ước lượng theo công thức, chưa đo trượt thực trên địa hình.

## 84.2 · Nhân vật thử

Một SkinnedMesh, 25 xương gồm hông, ngực, đầu và mỗi bên 11 xương. Các đỉnh quanh khớp có trọng số pha giữa hai xương. Mỗi ngón có một xương. Kiểm tra nâng vai, gập khuỷu và cuộn ngón, gập gối và ngồi. Ghế thử cao 37,6 cm. Hông lùi và hạ theo cung tròn để giữ cổ chân đứng yên. Chưa thay các nhân vật đang chơi hoặc điều khiển ánh mắt.

| Nâng vai | Gập tay | Ngồi |
|---|---|---|
| Vai | Tay | Gối |

Chạy lại từ thư mục gốc với Vite ở cổng 5173. Lệnh cuối ghi lại sáu video và ảnh.

```sh
source "$HOME/.bash_profile"
node --test tests/human-rig.test.js
node tests/integration/human.mjs
```

## 84.3–84.4 · Diện mạo và hội thoại

Tủ đồ có bốn mẫu phối sẵn. Vóc dáng, mặt, màu da, kiểu và màu tóc, kiểu và màu áo, quần và phụ kiện chỉnh riêng được. Hồ sơ cũ mặc định vóc dáng cân đối. Khi có áo đang mặc từ trung tâm thương mại, game ưu tiên màu của áo đó. Khi đạp xe, game vẫn giữ mũ bảo hiểm và điểm tiếp xúc với xe.

Bốn mẫu trong Chrome

Video hội thoại quay hai NPC bằng bộ vẽ đám đông trong game. Cảnh thử lặp ba giây rưỡi chú ý người đối diện rồi thả lỏng. Trong game, NPC được tương tác gần sẽ dõi theo người chơi ba giây. Hướng cổ giới hạn khoảng 47° mỗi bên. Tốc độ chuyển hướng phụ thuộc thời gian giữa các khung hình. Mắt chớp lệch nhịp, miệng thay đổi nhẹ khi chú ý. Bộ xương thử ở 84.2 vẫn tách riêng.

### Kiểm tra trên Chrome

Mở [cảnh thử](http://localhost:5173/tests/integration/portrait.html) hoặc chạy lệnh dưới khi Vite đã mở. Bài kiểm tra dùng hồ sơ Chrome tạm, mở tủ đồ, lưu mẫu 2 rồi tải cảng Hải Minh và trang game trong cùng tab. Đối chiếu các chỉ số ngoại hình và màu áo đã lưu sau mỗi lần tải. Đây là phép thử tải lại giữa các cảnh, chưa đi hết tuyến du lịch bằng phương tiện.

```sh
source "$HOME/.bash_profile"
node tests/integration/portrait.mjs
```

Để đồng bộ vóc dáng qua tài khoản, chạy [migration 108](../../supabase/migrations/202612220108_avatar_build.sql) sau 107. Đã kiểm tra bằng PGlite với hai lượt áp dụng, hồ sơ cũ, hồ sơ mới và dữ liệu sai kiểu hoặc ngoài khoảng.

## 84.5–84.6 và 83.7 · Chuyển động trên bờ Hồ Sen

Video Chrome · Ảnh tại điểm dừng · [Số đo](stride.json)

Nhịp thở, dồn trọng tâm, xem đồng hồ, chỉnh quai ba lô và nhìn về đường khi chờ xe được phân theo từng người. Cử động của người chơi nhường chỗ cho hoạt động như dùng điện thoại, bơi, vẫy tay và nghi thức. Lựa chọn giảm chuyển động tắt nhóm cử động chờ của người chơi.

Khi đi ngoài phố, tốc độ và góc rẽ điều khiển nhịp bước. Bàn chân chịu lực giữ vị trí trên mặt đất cho đến khi nhấc lên hoặc vượt tầm chân. Độ cao dưới mũi và gót giày quyết định độ nghiêng trên dốc. Khi chênh lệch vượt 6,5 cm, đế giày nằm ngang trên mặt bậc cao hơn. Bờ cát dùng cùng các tam giác với cảnh Hồ Sen.

Chrome mở trang chủ trước khi chạy tuyến thử trong hồ sơ tạm. Bài đo đặt vị trí và hướng theo một đường cong ven hồ, chuyển từ đi sang chạy rồi dừng. Chỉ lấy mẫu khi cùng chân chịu lực hai khung liên tiếp, tốc độ 1–5 m/s và tốc độ quay trên 0,12 rad/s. Trường slide là khoảng dịch ngang lớn nhất của điểm đặt chân giữa hai khung, tính bằng mét. Trường step là chênh cao tuyệt đối lớn nhất giữa chân và nền dưới người. Các trường watch, strap và run là mức chuyển động lớn nhất trên thang 0–1.

Mở Vite trên cổng 5173 trước khi chạy lại.

```sh
source "$HOME/.bash_profile"
node --test tests/stride.test.js
node tests/integration/stride.mjs
```
