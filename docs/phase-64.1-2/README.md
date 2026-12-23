# 64.1–64.2 · Đô thị ↔ Hải Minh

Ngày 22/12/2026 · [Mở sơ đồ ngoại tuyến](map.html) · [Dữ liệu đo](results.json)

Chọn phương tiện, chạy thử hoặc kéo thanh tiến độ qua vạch giữa. Dùng **Đảo chiều** để về. Cuối trang có 22 mốc khảo sát, chọn tên để xem tọa độ và trạng thái. Sơ đồ mô phỏng hiển thị hai lớp SVG. Số liệu tải bên dưới đến từ chương trình riêng tạo dữ liệu thế giới trong Node.

## 64.1 · Nơi giữ lại và nơi cần nối thêm

Khảo sát bản đồ nghề nghiệp `vdo3` theo trục X, Z tính bằng mét. Vùng gốc có 352 đường nhánh và 3.717 đối tượng. Đường sinh thêm khi đi xa cần kiểm tra riêng.

| Khu vực | Hiện trạng và quyết định |
|---|---|
| Đường bộ và đường sắt | Giữ đường chính, kho (909, −17) và ba ga dọc Z = 0. Tàu hỏa chạy qua vào giờ chẵn trong game. Thử đầu cầu xe khách (−640, 0). Cần nối đường dẫn và kiểm tra nút giao trước khi mở tuyến. |
| Sông Hồ Sen | Vùng sông trong ferry.js nằm giữa X −365 và −285, Z 410–610. Hai bến (−376, 480) và (−274, 480), qua phà 14 giây. Giữ tuyến nội địa riêng vì chưa có luồng liên tục ra vịnh. |
| Cảng và đảo | Bến cảng (2223, −5) nằm ngoài vùng nước. Giữ điểm giao hàng và mở kết nối đường bộ tới bến mới. Loại luồng Z = 520 vì cắt đường du thuyền tại X khoảng −1133 và −1228. Giữ ba đảo, lịch du thuyền 60 giây một lượt và cáp treo chu kỳ 264 giây, cách cabin 24 giây. |
| Sân bay | Giữ ga, sân đỗ, kho và đường băng 230 × 28 m tại (1120, −867). Giữ chu kỳ TX246 120 giây với các mốc 15, 55, 95 giây. Với giả định bay thẳng về tây từ mép X = 1005, cao độ 3 m và tăng 14%, mẫu đầu chạm địa hình ở 150 m. Đây là thử nghiệm hướng mới, TX246 vẫn chạy theo kịch bản cũ. |
| Thương mại | Giữ Hồ Sen Plaza (−367, 257) và hai lô Vịnh Sao (333, −366), (2880, 437). Ưu tiên tuyến gom khách từ Hồ Sen đến đầu cầu. Thử giờ mở cửa Vịnh Sao 9–22 và giờ đông khách Hồ Sen 11–14, từ 17 giờ khi ghép NPC. |

## 64.2 · Hai đầu tuyến thử

Dùng cùng bộ sinh đô thị, công nghiệp, đồng bằng và ven biển với hai seed vdo3 và hai-minh. Phản chiếu vùng đích theo X thế giới = −6400 − X cục bộ, đổi vùng tại X = −3200. Hải Minh hiện dùng địa hình mẫu và các mốc đối xứng. Tỷ lệ dưới đây phục vụ thử nghiệm trong game.

| Tuyến | Quãng đường và thời gian một chiều | Kết quả sơ bộ |
|---|---|---|
| Xe khách | 5.120 m ở 24 m/s, 213 giây | Thử cầu cao từ 3 lên 18 m với dốc 4%. Khoảng cách nhỏ nhất đến nền ở đầu đô thị là 1,16 m. Cần thử va chạm mặt cầu và đường dẫn. |
| Tàu khách | 4.870 m ở 12 m/s, 406 giây | Dịch xuống Z = 940 phía nam đảo San Hô. Bờ X ≈ −735,21, đầu bến X = −765, cần cầu tàu khoảng 30 m. Mỗi nửa tuyến có 1.464 mẫu nằm trong vịnh, độ sâu mô hình tối thiểu 4 m. Cần thử quay đầu, cập bến và tránh tàu ngược chiều. |
| Máy bay | 4.000 m ở 65 m/s, 62 giây | Thử dải 480 × 36 m ở (−1440, −800), chạy đà 340 m, lên 168 m rồi hạ đối xứng. Địa hình dải thử từ −1,48 tới 1,93 m. Cần san nền và đổi hướng hai đường tự sinh `-5/-3/z`, `-4/-3/z` tại mỗi vùng. |

Lấy mẫu mỗi 5 m ở tim và hai mép hành lang rộng 18, 10 và 26 m tương ứng. Đối chiếu hình chiếu vật thể tĩnh có footprint và rào nhánh. Không phát hiện điểm cắt địa hình trên ba quỹ đạo mới. Chưa kiểm tra toàn bộ đường sinh thêm, vật thể động, tầm nhìn buồng lái, vật lý bánh đáp hay dòng chảy. Chưa chốt kích thước xây dựng.

### So sánh cách tải

Node 22.23.3, mỗi chế độ một tiến trình, mỗi phương tiện hai vòng khứ hồi. Cập nhật 0,1 giây mỗi bước, tuần tự hóa trạng thái chuyến ở 60% rồi tiếp tục. Cả 24 lượt đến đúng vùng và qua ranh giới đúng một lần.

| Cách tải | Nạp đầu | Heap lớn nhất trong các mẫu sau GC | 12 lần qua ranh giới |
|---|---|---|---|
| Giữ sẵn hai vùng | 434,5 + 365,1 ms | 95,8 MiB | Không sinh lại vùng |
| Chỉ giữ một vùng | 469,8 ms | 55,0 MiB | 354,4–420,4 ms mỗi lần |

**Đề xuất tải trước vùng đích trong lúc di chuyển** bằng worker và giữ hình nền nhẹ ở xa. Tải đồng bộ ngay tại ranh giới có nguy cơ khựng dù giảm 42,6% heap lấy mẫu. Cần đo lại khi hai vùng cùng tồn tại lúc bàn giao. Số đo chưa bao gồm GPU, dựng cảnh 3D hay RAM toàn tiến trình.

Chrome 159 đã thử điều khiển, đổi vùng, đảo chiều, chọn mốc và bố cục rộng 390 px. Chưa đo FPS, P95 khung hình hoặc điện thoại thật. Thử nghiệm chỉ lưu tiến độ sơ đồ cục bộ. Đi bộ sau khi đến, gửi xe, thuê phòng, mua vé về và khôi phục hồ sơ thật thuộc các bước tích hợp sau.

### Chạy lại từ gốc repo

```sh
source "$HOME/.bash_profile"
node tools/hai-minh-bench.mjs
node tools/hai-minh-map.mjs
CHROME_CHANNEL=chrome node tests/integration/hai-minh.mjs
npm test
npm run build
```

Hai lệnh đầu sau khi nạp môi trường ghi lại results.json và map.html. Thời gian đo có thể thay đổi theo máy.
