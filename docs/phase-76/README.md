# Phase 76 · Cư dân An Bình

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

Ngày 23/12/2026. Mở **Điện thoại → Gia đình** hoặc **Danh bạ → Cư dân An Bình**. Đi bộ đến gần cư dân và nhấn F để mở đúng hồ sơ.

## 76.1–76.3 · Hồ sơ và địa điểm

| Nguồn | Phạm vi |
|---|---|
| Khách quen taxi và danh bạ | Dùng tám mã của regulars.js. Điểm tình bạn tách khỏi điểm tin cậy taxi. |
| Chung cư An Bình và nhà ở | Bốn hộ NPC ban đầu, chuyển căn, mời ở chung, vào nhà khi có quyền |
| Trường Ban Mai, Hòa An, quán và nơi làm việc | Cư dân có lịch riêng. Học viên nền, khách xếp hàng và khách qua đường vẫn là nhân vật vãng lai. |
| Điểm du lịch | Hẹn tại phố đi bộ, trung tâm thương mại hoặc quán. Khách ở khu nghỉ dưỡng không được tự động đưa vào danh bạ. |

Từ tương tác đầu tiên, lịch cư dân lưu mốc giờ Việt Nam và tiếp tục chạy với tốc độ 90 lần, kể cả khi tải lại. Một giờ cư dân dài 40 giây. Đây là lịch riêng, có thể lệch đồng hồ lái xe khi tạm dừng. Ca 8–16h hoặc 12–20h, nghỉ hai ngày mỗi tuần. Hồ sơ cho biết phương tiện thường dùng, sở thích và địa điểm GPS. Đổi vùng theo lịch, không chạy vật lý từng chuyến xe ở xa. Cùng một tương tác chỉ tăng điểm một lần mỗi ngày. Giữ 24 ký ức gần nhất.

## 76.4–76.8 · Hẹn gặp và sinh hoạt

- Sau khi làm quen, chọn ăn cùng nhau, xem phim hoặc đi dạo. Tự chọn giờ trống của khách, giữ một lịch chung, được hẹn lại hoặc hủy. Sau 10 giây tính muộn, sau 40 giây lỡ hẹn.
- Đạt 10 điểm bằng làm quen và thăm hỏi. Tạo hộ, chọn quan hệ, mời và xác nhận ở chung. Tối đa bốn cư dân ở cùng người chơi. Bốn quyền mặc định tắt. Quyền vào nhà điều khiển vị trí nội thất và dọn nhà, dùng xe cho phép đưa đón, sửa nội thất cho phép phân công sắp xếp, chi quỹ cho phép mua nhu yếu phẩm. Đây là các công việc NPC mô phỏng, không chuyển quyền sở hữu tài sản.
- Góp 1.000 ₫ từ ví, NPC tự nguyện góp 500 ₫ mỗi ngày. Mua nhu yếu phẩm trừ 500 ₫ từ quỹ. Đóng góp cũ được giữ khi rời hộ.
- Sinh nhật, họp mặt và chuyến đi có bốn ghế gồm người chơi. Thêm thành viên trước giờ bắt đầu. Chọn gặp và chụp ảnh trong khung giờ hẹn. Album dựng lại chân dung 3D từ danh sách khách, giới hạn 12 ảnh. Chủ album có thể xem thử theo từng cư dân. Chỉ khách có mặt và còn cùng lần gia nhập hộ mới xem được ảnh chia sẻ.
- Nhận giúp hoặc từ chối việc hàng xóm nhờ. Rời hộ hoặc kết thúc quan hệ thu hồi quyền và hủy lịch liên quan. Sau khi kết thúc quan hệ có thể làm quen lại từ ngày hôm sau. Các quyền và lời mời áp dụng cho NPC trong hồ sơ, không cấp quyền cho tài khoản khác.

## 76.9–76.10 · Kiểm tra ngày 23/12/2026

- Chrome tại localhost:5173 với hồ sơ khách. Chạy `node tests/integration/household76.mjs` để kiểm tra hai thành viên, phân quyền, quỹ, hẹn lại, tải lại, đến muộn, chụp ảnh và rời hộ. Ví còn 19.000 ₫, quỹ còn 1.000 ₫.
- `node tests/integration/residents76.mjs` dùng bản đồ thật và tua giờ trong bản sao trạng thái để quét 168 giờ × 8 cư dân, đổi nhà và ca. Không phát hiện trùng mã hay sai vị trí trong 1.344 mẫu. P95 cập nhật danh sách khoảng 0,10 ms. Sau đó đo cảnh An Bình 1280 × 800, 13 nhân vật lân cận, 90 khung hình sau khởi động, 60,03 FPS và P95 22 ms. Phím F mở đúng Bảo Nam. Số đo một lượt cục bộ, không đại diện cho điện thoại hay phòng nhiều người.
- Bộ chung 1.379 bài đạt. Sau chỉnh vị trí và quyền, chạy lại 22 bài liên quan, build và PGlite đều đạt. PGlite thử migration lặp, gửi lại khoản góp, giữ lịch trùng, quyền mua sắm và thu hồi quyền.
- Tài khoản cần [0115](../../supabase/migrations/202612230115_household.sql) sau 0114. Chưa áp dụng trên Supabase thật.
