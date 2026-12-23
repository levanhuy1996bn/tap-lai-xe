# Đồng Nam · Phase 78

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

Mở **Điện thoại → Đồng Nam** để giao việc và xem sổ thu chi. Trong bản đồ, chọn **Nông trại Đồng Nam → Đình Đồng Nam** để tới làng.

Góc quan sát toàn làng trên Chrome

## Đường làng và dịch vụ · 78.1–78.2

Khảo sát bản đồ vdo3 cho thấy dải đất phía đông đường access/2/4 có cao độ bằng 0, nằm giữa ruộng lúa (1614, 320) và vườn cam (1612, 450). Đường nhánh mới từ (1614,7 m phía đông gốc bản đồ, 385 m phía nam) tới sân đình có lối qua hàng rào và khoảng quay đầu 12 × 12 m. Xe tải dừng ở sân. Đi bộ qua cầu kênh tưới ở (1646, 385) tới đồng cỏ, chuồng, ao cá và hai thửa. Kho lạnh nằm cạnh nhà dân và ba quầy chợ.

Chợ đầu mối ở (1608, 670) dùng lại điểm giao của nghề nông. Bến đò phía đông Hồ Sen ở (−281, 499,5) là điểm du lịch riêng. Kênh trong làng phục vụ tưới tiêu. Đi đò thực tế dùng tuyến Hồ Sen có sẵn. Quy tắc tạm ngừng do mưa áp dụng cho đơn và đoàn khách Đồng Nam, không thay đổi toàn bộ phà trên bản đồ.

## Một vụ mùa · 78.3–78.6

1. Nhận một thửa miễn phí hoặc thuê đất 1.500 ₫ rồi chia hai thửa. Đất miễn phí có thể nâng lên đất thuê lúc chưa cày. Chi phí thuê thu một lần.
2. Thuê máy cày, chọn lần lượt ba luống rồi trả máy. Máy tốn 300 ₫ lúc nhận, 100 ₫ lúc trả cộng 50 ₫ mỗi vạch xăng đã dùng. Bình ba vạch, nạp đầy khi cạn tốn 150 ₫.
3. Chọn lúa (60 giây), cam (90 giây) hoặc cải đông (45 giây). Dấu ✓ báo giống đúng mùa, cộng 3 kg. Chơi khách dùng lịch Phase 88, tài khoản dùng tháng máy chủ theo giờ Việt Nam. Mùa chốt lúc gieo.
4. Theo dõi độ ẩm. Gieo khi mưa hoặc đón nước mưa giữa vụ để chuyển sang chế độ mưa kéo dài cho vụ này. Mỗi 20 giây, ẩm tăng 14 điểm nếu mưa hoặc giảm 12 nếu khô. Sâu và độ ẩm ngoài khoảng 30–80% mỗi yếu tố làm mất 3 kg. Chỉ tính ba nhịp đầu, kể cả khi đóng game lâu. Tưới hoặc thoát nước thay đổi 25 điểm.
5. Thuê máy gặt, phủ đủ ba luống để nhập kho. Máy chạy theo luống được chọn trên điện thoại. Đây là giao việc cho máy, chưa có chế độ tự lái bằng vô lăng.
6. Trong Vật nuôi, mở từng khu, cho ăn và vệ sinh trước khi thu. Trứng, sữa và cá có ca 30, 60 và 90 giây. Sau mỗi lần thu phải chuẩn bị ca kế tiếp.

## Kho và hợp tác xã · 78.7–78.8

Kho có tám chỗ. Mỗi lô giữ mã riêng qua phân loại, cân và đóng gói. Hạn thường hai phút tính từ lúc thu. Làm lạnh một lần cộng bốn phút. Hàng quá hạn chỉ có thể hủy. Cam, trứng và cá đóng gói có thể chuyển vào kho nghề Phase 66.7–66.8.

Bán ngay hoặc chọn đơn hợp tác xã của chợ, nhà hàng hoặc siêu thị. Sau 15 giây, dùng xe kéo để giao. Hộ Mai góp 8 kg loại A, hộ Bình góp 5 kg loại B. Loại B nhận 80% đơn giá. Chỉ phần của người chơi vào ví. Đường bộ phụ thu 300 ₫. Sổ ghi riêng tiền bán và chi phí vận chuyển. Giao hàng được mô phỏng bằng lệnh điều phối trên điện thoại.

## Khách và kiểm tra · 78.9–78.10

Mỗi ca 20 giây phục vụ một đoàn, có thể ghép thêm khách trước hạn. Nhà dân có hai chỗ, vườn bốn, đò sáu và chợ năm. Lịch tham quan vườn dựa vào thời điểm thu hoạch. Các ca mô phỏng dịch vụ và thu tiền, không tự di chuyển người chơi.

- Google Chrome tại http://localhost:5173/ qua `node tests/integration/village78.mjs`. Dùng hồ sơ khách riêng 20.000 ₫, đặt vị trí ở sân đình, camera toàn cảnh và tua giờ. Thử mưa, lưu giữa vụ, tải lại, gặt 12 kg, vào kho lạnh, chờ đơn siêu thị, kiểm tra nút phà bị khóa và giao đường bộ.
- Sổ đối chiếu ghi tổng bán 10.800 ₫. Người chơi nhận 5.400 ₫ trước phí đường bộ. Chi cả vụ 4.600 ₫, còn 20.800 ₫. Mở chuồng và cho ăn tốn 1.200 ₫, hủy trứng quá hạn không thu tiền, ghép hai khách ở nhà dân thu 1.000 ₫. Ví cuối 20.600 ₫.
- `tests/village.test.js` kiểm tra đường, luống trùng, mùa, thiệt hại khi vắng mặt, chuồng trại, chuyển kho, giao trùng và sức chứa. `npm run test:db` dùng PGlite với [0117](../../supabase/migrations/202612230117_village.sql) sau 0116. Chưa chạy trên Supabase thật.
