# 68.1 · Khảo sát và bến đò ngang Hồ Sen

Trong **Hành trình của tôi**, mở điện thoại → GPS → **Bến đò Hồ Sen · Bờ Tây** hoặc **Bờ Đông**. Điểm đến là đường quay đầu gần bến. Dựng xe, đi giữa hai cọc vàng tới mái chờ rồi nhấn **F · Xem giờ đò ngang**. Đi tiếp theo dốc xuống sàn gỗ. Ở đầu sàn, mở lại bảng giờ để chọn ghế và lên đò sau khi mặc áo phao.

| Bờ | Điểm dừng GPS (x, z) | Đầu sàn (x, z) | Giờ khởi hành |
| --- | --- | --- | --- |
| Tây | −380, 498 | −355, 499,5 | 06h00–20h00, mỗi 30 phút |
| Đông | −270, 498 | −295, 499,5 | 06h15–20h15, mỗi 30 phút |

Hai bảng giờ lệch 15 phút để có thể dùng một đò chạy hai chiều. Đò khởi hành theo đồng hồ trong game. Phà ô tô hiện có vẫn chạy độc lập tại z = 480.

## Kết quả khảo sát bản đồ vdo3

Các số đo dưới đây tính bằng mét trong game. Mốc GPS để kiểm tra tuyến đường là (0, 0).

- Hai vòng quay xe có đường tới được từ mốc thử, khoảng 1.265 m về phía Tây và 1.505 m về phía Đông. Dọc mỗi lối đi thử ba đường song song, cách nhau 0,65 m, bước lấy mẫu 0,25 m. Cả 297 điểm mỗi bờ đều đi được. Đường dốc dài 6 m theo phương ngang, hạ 0,30 m. Sàn chờ 4 × 4,8 m cao hơn mặt nước 0,32 m.
- Lòng sông rộng 80 m giữa x = −365 và −285. Hai đầu sàn cách nhau 60 m. Mặt nước y = −0,62 và đáy y = −2 tương ứng độ sâu 1,38 m trên mặt cắt. Mô hình dòng chảy hướng +z, dùng tốc độ gợn nước 1,4 m/s làm cực đại giữa dòng, giảm theo bình phương khoảng cách từ tim. Ở đầu sàn còn khoảng 0,61 m/s. Chưa áp lực trôi vào phương tiện, phần điều khiển thuộc 68.3.
- Lấy mẫu mỗi 0,1 độ theo vòng chạy của hai tàu cảnh, tính hình chiếu thân theo hướng mũi. Thuyền nhỏ quét z ≈ 420,50–461,50. Tàu hàng quét z ≈ 506,05–593,95. Phà ô tô và cabin chiếm dải dự phòng z = 473,8–486,2. Loại các tuyến z = 460, 480, 510 và 550 vì trùng dải hoạt động. Tại z = 499,5, tim tuyến cách mép dải phà 13,3 m và cách dải tàu hàng gần nhất 6,55 m. Khoảng cách này chưa trừ bề rộng và độ trôi của đò tương lai. Lối xuống lệch 1,5 m so với tim đường vòng và cách cây ven bờ gần nhất 6,5 m theo trục z.
- Cầu thấp ở z = 390 có đáy dầm y = 3,46. [Đợt 3](../kiem-thu-dot-3/README.md) đã nối 13,5 m đến sông chính, đưa mặt nước về y = −0,62 và đáy về y = −2. Tĩnh không danh định 4,08 m, lọt giữa hai trụ 18,5 m. Giữ nguyên tuyến tàu và phà hiện tại.

## Chạy lại

```sh
source "$HOME/.bash_profile"
node tools/survey-68.mjs
node --test tests/river-piers.test.js tests/ferry.test.js
CHROME_CHANNEL=chrome node tests/integration/river-piers.mjs
```

Bài Chrome đặt nhân vật ở đầu lối đi mỗi bờ lúc ban ngày, dùng W và S để xuống và lên, mở bảng giờ bằng nút trên giao diện. Đường lái xe từ đô thị được kiểm tra bằng đồ thị GPS.

## 68.2 · Hành khách đi đò

1. Tới bến trong **Hành trình của tôi**. Dựng xe và đi bộ tới bảng giờ. Hoàn tất công việc đang làm, chuyến xe khách hoặc đặt taxi trước khi mua vé.
2. Chọn **Mua vé đò**. Giá 2.000 ₫ mỗi người mỗi lượt. Mở bán trước chuyến đầu 30 phút trong game. Vé gắn với bờ mua. Có thể trả và hoàn đủ tiền tại bờ đó trước khi lên đò. Nếu lỡ chuyến cuối, giữ vé tới hôm sau hoặc trả vé.
3. Chờ Mai và An, sau đó chọn **Mặc áo phao**. Đi bộ xuống sàn gỗ, nhấn F. Ghế 1 và 2 có khách. Chọn ghế 3–6 và nhấn **Lên đò**. Không mang xe lên đò.
4. Đợi giờ rời bến. Một lượt sang sông kéo dài khoảng 9 giây mô phỏng. Chọn **Đổi góc nhìn** để chuyển giữa góc chéo, ngang và nhìn về mũi. Đò trôi nhẹ theo chiều dòng nước trước khi chỉnh hướng. Khi cập bến, chọn **Lên bờ** rồi đi theo dốc lên đường.
5. Muốn về lại bến cũ, mua vé chiều ngược lại. Xe cá nhân ở lại bờ xuất phát trong phiên chơi. Để đưa xe qua sông, dùng phà Hồ Sen tại z = 480. Xe đò liên tỉnh dùng mục Chuyến đi trên điện thoại.

Tải lại khi đã lên đò sẽ chạy lại chặng trên sông từ đầu, giữ ghế và không trừ thêm vé. Vị trí tức thời trên mặt nước không được lưu. Đồng hồ xuất bến do trình duyệt mô phỏng. Tài khoản trực tuyến cần [migration 093](../../supabase/migrations/202612220093_skiff.sql) sau 092, kiểm tra bờ mua, số dư, thời gian chờ, áo phao, ghế, thời gian tối thiểu và bờ đến.

### Kiểm tra hành khách

- `node --test tests/skiff.test.js` kiểm tra điều kiện vé, hướng đi hai bờ, dòng chảy, giới hạn luồng tàu và khôi phục.
- `node tests/integration/career-pg.mjs` chạy migration 093 hai lần trên PGlite, kiểm tra giao dịch đúng và sai.
- `CHROME_CHANNEL=chrome node tests/integration/skiff.mjs` dựng xe ở điểm xuất phát của hồ sơ khách, đặt nhân vật gần bảng giờ bờ Tây và chỉnh giờ ban ngày. Các thao tác mua và trả vé, đi bộ tới sàn, chọn ghế, đổi góc nhìn, đi hai chiều và lên bờ dùng giao diện game.

## 68.3 · Nghề lái đò

Đến đầu sàn gỗ ở một trong hai bờ, đi bộ và nhấn **F · Xem giờ đò ngang**. Kết thúc công việc khác và xử lý vé hành khách đang giữ trước khi nhận ca. Chọn **Tập lái không khách** để tập cập bến miễn phí hoặc **Nhận ca lái đò** để chở khách. Người lái tự chọn lúc rời bến, độc lập với lịch hành khách.

1. Chọn số người trong hàng chờ, tối đa sáu người. Nhấn **Nhận khách**, **Thu vé** (2.000 ₫ mỗi người) rồi **Rời bến**.
2. Nhấn W/S hoặc ↑/↓ từng lần để đổi ga giữa lùi, 0 và ba mức tiến. A/D hoặc ←/→ chỉnh hướng, C trả thẳng, Space hãm về ga 0. B bật hoặc tắt bù dòng. Chỉnh tay sẽ tắt bù dòng. Màn hình có nút tương ứng và ba góc nhìn.
3. Theo dõi độ lệch ngang và khoảng cách tới bến. Ở tốc độ 5,5 m/s, thử hãm khi còn khoảng 5,5 m. Nếu đò bật ra vì vào quá nhanh, tiến lại bằng ga 1. Nếu lệch nhiều ở sát bờ, lùi để lấy khoảng trống rồi chỉnh hướng.
4. **Neo đò** mở sau ít nhất 8 giây khi còn cách bến tối đa 1,6 m, lệch ngang tối đa 1 m, góc lái trong khoảng ±10°, ga 0 và tốc độ không quá 0,65 m/s. Khách xuống bến và tiền vé được ghi vào quỹ ca.
5. Nhận khách chiều về hoặc **Chốt ca** để chuyển toàn bộ quỹ vào ví một lần. **Bàn giao ca** trả người lái về đầu lượt đang đi và chỉ trả tiền những lượt đã neo. Nếu tải lại giữa sông, đò khởi hành lại từ bến cũ với danh sách khách đã thu vé.

Các thông số trên dành cho mô phỏng trong game. Kiểm thử bằng `node --test tests/skipper.test.js`, `node tests/integration/career-pg.mjs` và `CHROME_CHANNEL=chrome node tests/integration/skipper.mjs`.

## 68.4 · Buýt sông S01

Trong **Hành trình của tôi → Điện thoại → GPS**, chọn một bến buýt sông. GPS dẫn xe tới đường vòng trên cùng bờ. Dựng xe và đi bộ theo bờ về hạ lưu tới mái vàng ghi S01. Nhấn **F** để mở quầy. Có thể lên tàu ở cả bốn bến.

| Bến theo thứ tự tuyến | Bờ | Khoảng cách dọc sông từ đường vòng |
| --- | --- | --- |
| Hồ Sen Tây | Tây | 12 m |
| Vườn Lau | Tây | 52 m |
| Bến Trúc | Đông | 52 m |
| Hồ Sen Đông | Đông | 12 m |

- **Tuyến thường** chạy hai chiều. Chọn bến đến để mua vé và lên tàu ngay. Mỗi chặng dài 10 giây, giá 2.000 ₫. Ví dụ từ Vườn Lau tới Hồ Sen Đông qua Bến Trúc hết 4.000 ₫.
- **Ngắm cảnh** đi vòng theo thứ tự bảng trên rồi nối Hồ Sen Đông với Hồ Sen Tây. Vé 8.000 ₫ gồm bốn chặng dài 16 giây mỗi chặng, trở về bến xuất phát. Có ba góc nhìn.
- **Báo bến** hiển thị tên bến tiếp theo và thông báo khi đến nơi. Có thể tắt chuông mà vẫn xem được thông báo.
- **Tại bến giữa** chọn đi tiếp để dùng phần vé còn lại hoặc xuống sớm để kết thúc vé. Phần chưa đi không được hoàn tiền. Nếu tải lại khi đang đi, chặng hiện tại chạy lại từ đầu, không thu vé lần nữa.
- **Nối chuyến** sau khi lên bờ, nhấn F tại quầy. Buýt một chiều 2.000 ₫ đưa khách đến trạm Showroom trong 24 giây bằng mô phỏng khoang xe. Từ đó có thể mua vé xe tuyến khác. Nút gọi taxi mở điện thoại để chọn điểm đến, tìm tài xế và theo GPS ra lề đường đón xe. Xe cá nhân ở lại nơi đã dựng.

Tài khoản trực tuyến cần migration 095 sau 094. Kiểm thử bằng `node --test tests/river-bus.test.js`, `node tests/integration/career-pg.mjs` và `CHROME_CHANNEL=chrome node tests/integration/river-bus.mjs`.

## 68.5 · Ca lái phà và tàu hàng sông

Mở **Hành trình của tôi → Điện thoại → GPS → Bến phà Hồ Sen** ở bờ Tây hoặc Đông. Dừng xe ở gần bến, xuống xe và đi bộ tới làn vé. Nhấn **F · Điều độ phà và tàu hàng**. Người ngồi trên xe vẫn có thể mua vé phà như trước.

| Ca | Luồng đi | Giới hạn | Tải có thể chọn |
| --- | --- | --- | --- |
| Lái phà | Ngang sông | 10 tấn | Ô tô 1,5 tấn, xe khách nhỏ 3,5 tấn, xe tải 8 tấn |
| Tàu hàng sông | Vòng lên thượng lưu rồi về bến đối diện | 18 tấn | Nông sản 4 tấn, máy móc 7 tấn, vật liệu 10 tấn |

1. **Hạ cầu nhận tải**. Chọn một hoặc nhiều xe hay lô hàng. Bỏ bớt nếu quá tải. Xếp lên boong, khóa tải, nâng cầu rồi rời bến. Cầu chuyển động trong 1,5 giây mỗi lần.
2. Điều khiển dọc luồng bằng W/S hoặc nút ga, từ lùi đến ba cấp tiến. A/D chỉnh hướng ngang, C trả thẳng, B bật hoặc tắt bù dòng, Space hãm. Có ba góc nhìn. Tàu đi theo luồng định sẵn và cho phép chỉnh lệch ngang trong phạm vi 3,5 m.
3. Mưa tăng sóng và độ trôi. Tải nặng khiến tàu tăng tốc và hãm chậm hơn. Quan sát nhắc hãm theo tốc độ. Nếu va bến, tiến lại bằng ga 1. Nếu lệch nhiều, bật bù dòng, lùi lấy đà rồi tiến.
4. **Neo** khi đã đi ít nhất 10 giây, còn tối đa 1,5 m, lệch không quá 1 m, ga 0, tốc độ tối đa 0,5 m/s và tay lái cách giữa tối đa một nấc. Hạ cầu và dỡ tải. Mỗi lượt cộng 3.000 ₫ cùng 500 ₫ mỗi tấn vào quỹ ca. Chốt ca ở bến để nhận tiền.
5. Khởi hành từ 06h00 đến trước 20h00 theo đồng hồ game. Từ 19h30, lượt khởi hành được tính là chuyến cuối. Được dỡ hàng sau giờ đóng bến. Nếu hết giờ khi đang xếp hàng, chọn **Bàn giao ca**.
6. Bàn giao giữa sông kết thúc ca tại bờ xuất phát của lượt dở. Nếu đã neo, người lái ở bờ đến. Chỉ những lượt đã dỡ xong mới được trả tiền. Khi tải lại giữa sông, tải đã khóa vẫn được giữ và lượt đang đi bắt đầu lại từ bến xuất phát.

Đây là thông số mô phỏng trong game. Tài khoản trực tuyến cần migration 096 sau 095. Kiểm thử bằng `node --test tests/deck-duty.test.js`, `node tests/integration/career-pg.mjs` và `CHROME_CHANNEL=chrome node tests/integration/deck-duty.mjs`.
