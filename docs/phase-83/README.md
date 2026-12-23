# 83 · Khảo sát hình ảnh Việt Nam Life

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

[83.7–83.10 · Địa hình, bóng, mức chi tiết và so sánh chuyển động](review/README.md)

## 83.1 · Các điểm đo

[Chương trình đo](../../tests/integration/scenery-baseline.mjs) tạo bản build riêng, dùng hồ sơ khách không xe, không gọi máy chủ tài khoản. Chạy từ thư mục dự án trên Mac có Chrome.

```sh
source "$HOME/.bash_profile"
node tests/integration/scenery-baseline.mjs
```

| Cảnh | Mắt camera (x, y, z) m | Điểm nhìn (x, y, z) m | Chi tiết đối chiếu |
|---|---|---|---|
| Bắc Thành, phố trước Plaza | −389, 2.3, 246 | −361, 2, 249 | Màu nhà phố, mặt kính, vỉa hè và đèn |
| Hồ Sen | −461, 3.2, 293 | −480, 1.6, 322 | Mặt nước, đường bờ và tán cây |
| Cảng Hải Minh | −14, 5, 19 | 20, 2, 1 | Mặt biển, bến khách, biển hiệu và tàu |

Dùng khung nhìn 1280 × 720, góc dọc 58°, trời quang. Đo lúc 7h, 12h, 17h và 21h giờ Việt Nam trong game. Cảng dùng cảnh riêng có hệ đèn cố định nên bốn giờ là bốn lượt lặp cùng điều kiện sáng. Mật độ giao thông và chuyển động vẫn có thể khác nhau giữa các ảnh.

Đọc metrics.json trong test-results/scenery-83/survey. Nếu cần JPEG, chạy với TEST_MEDIA=1 và xem trong test-results/media. Chế độ --quick chỉ xem trước lúc 12h. Mỗi lượt chính chờ ổn định ít nhất 2,4 giây rồi ghi thời điểm mỗi khung hình trong 6 giây. FPS tính trên khoảng từ khung đầu đến cuối, P95 lấy phân vị 95% của khoảng cách giữa hai khung liên tiếp. Đo trước khi chụp. RSS là tổng bộ nhớ cư trú của nhóm tiến trình Chrome thử nghiệm tại cuối lượt, có thể đếm lặp vùng nhớ dùng chung. readyMs tính từ lúc mở trang đến khi cảnh đã vẽ ít nhất ba khung và màn hình tải đã ẩn, chỉ đo một lần mỗi cảnh.

## Đối chiếu Chrome · 22/12/2026

Bộ ảnh và số đo ghi sau khi chỉnh ánh sáng, trước khi sửa lỗi dọn âm thanh lúc đóng cảnh. Lượt này có bản đồ nhỏ, xe trong cảnh đi theo lịch. Bài đo đã được bổ sung kiểm tra lỗi khi đóng trang, ẩn bản đồ, đặt một xe có sẵn ở làn phía tây sau khi đo góc mẫu và ghi phơi sáng khi ra hầm. Lượt ngoại tuyến sau 83.6 được ghi ở cuối báo cáo. Ảnh mẫu ban đầu cho thấy người, cây, ghế và đường bờ, chưa bắt được xe đi ngang.

Chrome 159.0.8154.113, Apple M4, Metal, 16 GiB, đồ họa thường, tắt điều chỉnh chất lượng tự động và trang trí Noel. [Dữ liệu đầy đủ](metrics.json) ghi cả số khung, tọa độ và seed. Đây là các cảnh đứng yên, chỉ dùng so sánh khi cùng cấu hình và góc máy. Thời gian sẵn sàng thuộc từng cảnh, dùng chung cho bốn giờ.

Từ trái qua phải là 7h, 12h, 17h và 21h. Từ trên xuống là phố Bắc Thành, Hồ Sen và cảng Hải Minh.

Đối chiếu 12 ảnh Chrome

| Ảnh gốc | Vùng vẽ | FPS | P95 khung (ms) | RSS Chrome (MiB) | Sẵn sàng (ms) |
|---|---|---:|---:|---:|---:|
| Bắc Thành · 7h | 1280 × 664 | 57,58 | 19 | 987 | 2811 |
| Bắc Thành · 12h | 1280 × 664 | 60 | 17,6 | 990 | 2811 |
| Bắc Thành · 17h | 1280 × 664 | 60,02 | 17,5 | 989 | 2811 |
| Bắc Thành · 21h | 1280 × 664 | 60,01 | 17,6 | 960 | 2811 |
| Hồ Sen · 7h | 1280 × 664 | 59,99 | 17,7 | 1035 | 2611 |
| Hồ Sen · 12h | 1280 × 664 | 60 | 17,6 | 1024 | 2611 |
| Hồ Sen · 17h | 1280 × 664 | 60,01 | 17,6 | 1041 | 2611 |
| Hồ Sen · 21h | 1280 × 664 | 60 | 17,6 | 1058 | 2611 |
| Góc mẫu · 12h | 1280 × 664 | 60,01 | 17,6 | 1273 | 2512 |
| Hải Minh · 7h | 1280 × 720 | 60,01 | 17,5 | 754 | 319 |
| Hải Minh · 12h | 1280 × 720 | 60 | 17,5 | 759 | 319 |
| Hải Minh · 17h | 1280 × 720 | 60,01 | 17,5 | 759 | 319 |
| Hải Minh · 21h | 1280 × 720 | 60 | 17,5 | 747 | 319 |

Phố có các dải cửa kính và mặt tiền lặp lại, ít khác biệt về bề mặt. Hồ có vài vệt sáng trên mặt phẳng và bờ cắt thẳng. Mặt biển tại cảng gần như đồng màu, độ sáng của cảng giữ nguyên cả bốn lần. Ưu tiên thử vật liệu và chiều sâu ô cửa ở 83.5–83.6, sau đó dùng góc bờ thấp để so độ gợn ở 86.

## 83.2 · Góc phố mẫu

Góc mẫu Hồ Sen lúc 12h trong Chrome

Camera ở (−462.8, 2.15, 240.3) nhìn tới (−478, 1.45, 252), góc dọc 58°.

Chọn đoạn đường phía tây vòng xuyến Hồ Sen. Từ hè trước dãy nhà nhìn qua làn xe tới vườn và hồ. Góc chéo giúp kiểm tra tỷ lệ người so với xe và khoảng sáng giữa hàng cây. Dùng thêm góc hồ cho mặt nước bị khuất sau vòng quay. Đặt nhân vật ở (−477, 244), theo dõi xe qua z = 252 và khách ở (−480, 266). Nguồn bố trí là [luồng xe và khách](../../src/game/lake-life.js), [địa hình](../../src/lake-district.js) và [hình khối](../../src/lake-district.jsx).

| Mốc kiểm tra | Kích thước trong game | Màu gốc sRGB | Kiểm tra khi làm mẫu |
|---|---|---|---|
| Người đi bộ | Tâm đầu cao 1,555 m, vai cao 1,322 m | Da #D1A27F, tóc #2E251F | Chân chạm hè, đầu thấp hơn mái hiên |
| Xforce | Dài 4,39 m, rộng 1,81 m, trục cơ sở 2,65 m | Sơn #171B22, mái #12151A | Phân biệt sơn và kính trong bóng râm |
| Nhà phố phía tây | Rộng 19 m, sâu 13 m, tầng cao 3,4 m | Kính #27586A, viền #FFEDCC | Tách kính khỏi khung dưới nắng |
| Hè và cột đèn | Hè rộng 5 m, mạch cách 4 m, cột cao 8 m | Hè #CCBFAB, thép #384E59 | Nhìn thấy mép hè và bóng chân cột |
| Cây và hồ | Thân cao 3 m, hồ 56 × 48 m | Tán #428958 và #81AE57, nước #348FA1 | Phân biệt tán sáng, tối và đường bờ |

Mốc người lấy từ [DatPeople](../../src/dat-people.jsx), mốc xe lấy từ [cấu hình Xforce](../../src/vehicles.js). Đây là tỷ lệ đặt mô hình và màu đầu vào, không phải màu pixel sau chiếu sáng. Dùng ảnh tự chụp trong game cho đối chiếu nội bộ, không đưa tài nguyên ảnh bên ngoài vào bản phát hành.

### Đo riêng chi phí tạo hình học

[Chương trình CPU](../../tests/integration/scenery-cpu.mjs) gọi trực tiếp các hàm tạo hình dùng trong game. Chạy ba lượt làm nóng và 30 lượt đo bằng Node 22.23.3 trên Apple M4, RAM 16 GiB. Bắc Thành và Hồ Sen cùng dùng một khối phố và vòng quay nên chỉ tính một lần.

| Phần đo | Tam giác | Bộ đệm thuộc tính | Trung vị | P95 tạo hình |
|---|---:|---:|---:|---:|
| Phố và vòng quay | 18.168 | 2.174.976 byte | 9,11 ms | 11,90 ms |
| Bến cảng và tàu hàng | 27.600 | 2.980.800 byte | 10,34 ms | 12,19 ms |

[Số liệu CPU gốc](cpu.json) gồm cả RSS của tiến trình Node. Phép đo dừng sau khi tạo hình học, trước khi tải lên GPU. Cần giữ lại hình học đã dựng khi đổi giờ và ánh sáng để tránh trả lại chi phí này trong từng khung hình.

## 83.3 · Mẫu GLB tại Hồ Sen

**Trạng thái** · Đã kiểm tra GLB trong Three.js. Máy không có Blender và hai lần duyệt tải Blender sau khi được cho phép đều hết thời gian. Quy trình xuất lại bằng Blender chưa chạy.

Mô hình ghế nhìn từ phía trước, dựng kiểm tra hình học trên CPU

Ghế do dự án tự dựng bằng [mã nguồn tạo mẫu](../../tools/sen-bench.mjs), dùng hình học và màu tự tạo, không có tệp ảnh hoặc mô hình bên thứ ba. Bản [sen-bench.glb](../../public/models/sen-bench.glb) do Three.js xuất có hai phần gỗ và khung thép, dung lượng 39.984 byte. Gốc ở mặt đất, Y hướng lên, người ngồi nhìn theo +Z. Kích thước đo được 1,800 × 0,865 × 0,562 m theo X/Y/Z. Vùng va chạm sâu 0,64 m tính cả phần tựa nghiêng phía sau tâm ghế.

Ở gần vị trí (−468, 241,15), game tải mô hình một lần. Khi đang tải, không có tệp, tệp quá 128 KiB hoặc sai kích thước, game dùng ghế ghép từ bốn khối. Kiểm tra lại đường xuất của Blender bằng các lệnh sau, giữ kết quả thử riêng khỏi mô hình phát hành.

```sh
source "$HOME/.bash_profile"
node tools/sen-bench.mjs
node --test tests/sen-bench.test.js
blender -b --factory-startup --python-exit-code 1 -P tools/sen-bench-blender.py
SEN_BENCH_GLB=test-results/scenery-83/sen-bench-blender.glb node --test tests/sen-bench.test.js
```

## 83.4 · Ánh sáng trên đường

- Đầu ra dùng sRGB và ánh xạ tông ACES Filmic. Bầu trời qua cùng bước ánh xạ tông với cảnh đường. Trả lại cấu hình ban đầu khi rời cảnh. Giữ bản đồ màu ở sRGB và dữ liệu cường độ sáng ở dạng tuyến tính.
- Giảm tối đa 6,5% ánh sáng môi trường lúc trời trong để phân biệt mặt đứng trong bóng râm. Phơi sáng đích là 0,96 khi nắng trưa, 1,045 khi đêm quang và 1,14 trong hầm. Khi ra sáng mức phơi sáng thích nghi nhanh hơn lúc vào tối.
- Biển chữ dùng lọc dị hướng 4×. Mặt biển chữ và đèn tín hiệu bỏ ánh xạ tông riêng ở đường vẽ trực tiếp. Khi bật hậu kỳ, bước xử lý cuối vẫn áp dụng lên toàn ảnh.
- [Kiểm tra ánh sáng](../../tests/scene-light.test.js) bao gồm khôi phục cấu hình, thay đổi ở 30, 60 và 120 FPS mô phỏng, hai chiều hầm Hải Vân giữa trưa và đêm mưa. Kết quả mô phỏng dùng để kiểm tra độ liên tục của thông số.

## 83.5–83.6 · Phố Hồ Sen sau nâng cấp

Hình học mặt tiền nhìn từ phía tây, dựng thử trên CPU

Đây là bản xem hình khối trên CPU cùng góc phố Bắc Thành. Ảnh bỏ qua lớp kính trong, ánh sáng WebGL, người, xe, vân lát hè và hiệu ứng ướt. Các ảnh Chrome ở đầu báo cáo là mốc trước 83.5.

- **Mặt đường.** Vật liệu chi tiết dùng lại độ ướt và độ mòn vệt bánh. Mối vá dọc lề và nhựa vá đổi độ nhám, vạch sơn giảm độ tương phản cục bộ. Giảm chi tiết dưới một điểm ảnh khi nhìn xiên. Không thay đổi lực bám hoặc tiêu chí chấm thi.
- **Hè phố.** Ba dải gạch so le, bó vỉa, rãnh, song chắn và sáu nắp cống trên hai đoạn đường phía tây và đông vòng xuyến. Giữ cao độ kê ghế 0,14 m. Thử ở góc gần và tại làn xe trong điều kiện khô và ướt.
- **Mặt tiền.** 16 công trình thuộc khu phố mẫu dùng năm bảng màu. Cửa lùi, quầy và kệ sau kính, đèn cửa hàng, ban công, tay vịn, chậu cây và mái vải xen kẽ. Giữ nguyên ba vị trí cửa tự động và khoảng trống phía sau. Phần chi tiết được gom thành ba nhóm dùng chung hình hộp để hạn chế số lệnh vẽ.
- **Chi phí CPU.** [Kết quả 30 lượt](cpu-streets.json) tính cả việc tạo ma trận, màu và vùng bao các chi tiết mới. Khối phố, hè và vòng quay có 47.004 tam giác tính cả các bản sao, 2.414.340 byte bộ đệm, trung vị 9,00 ms và P95 12,52 ms để dựng hình học. Mốc trước là 18.168 tam giác, 2.174.976 byte, 9,11 ms và 11,90 ms. Chênh lệch thời gian nhỏ trong một lượt đo chưa đủ để kết luận tốc độ thay đổi.

Bài đo `node tests/integration/scenery-baseline.mjs --streets` dùng Playwright phục vụ tệp build ngoại tuyến. Bài đo đặt cùng góc camera, chụp thêm mặt đường ướt, di chuyển điểm nhìn từ trong hầm qua cửa đông và lưu dãy phơi sáng 210 khung. Dùng `--quick` để chỉ chụp buổi trưa. Bản thử không mở cổng và không lấy RSS.

### Chrome ngoại tuyến · Kiểm tra sau thay đổi

| Phố trước Plaza lúc 12h | Góc mẫu khi ướt |
|---|---|
| Cửa lùi và ban công | Mặt đường ướt |

[Lượt ngắn trên Chrome](streets/metrics.json) ghi 60,04 FPS và P95 18,7 ms trước Plaza, 59,99 FPS và 18,5 ms ở góc mẫu khô. Thời gian lấy mẫu khoảng 1,2 giây mỗi cảnh, chưa đủ để kết luận thay đổi FPS so với bài đo sáu giây. Ảnh ướt dùng độ ướt tối đa dưới trời quang để tách hiệu ứng vật liệu khỏi mưa.

**Cửa hầm.** Lần đầu bài kiểm tra chọn x = 835 m để đo ánh sáng trong hầm. Vị trí này đã cách cửa đông 5 m và nằm trong dải chuyển sáng dài 22 m. [Phép kiểm tra đã sửa](../../tests/integration/tunnel-exposure.mjs) đọc lại [dữ liệu Chrome](streets/tunnel.json) và đối chiếu riêng x = 818 m, 840 m và 865 m. Hệ số phơi sáng tương ứng là 1,092, 0,983 và 0,960. Mức thay đổi lớn nhất giữa hai khung từ đầu dải chuyển sáng là 0,00392. Lượt chạy lại đã đưa máy ảnh thử ra trước người đi bộ 1,5 m, chụp được cả hai phía và không còn lỗi khi đóng cảnh.

| Trong hầm | Sau cửa đông |
|---|---|
| Trong hầm Hải Vân | Sau khi ra khỏi hầm |

Ảnh trong hầm còn cho thấy hai mảng địa hình xanh lộ ở chân tường. Đưa vào kiểm tra chỗ giao giữa địa hình và công trình của 83.7.
