# Phase 75 · Học tập tại Bắc Thành

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

Ngày 23/12/2026. Mở **Điện thoại → Học tập** hoặc đi bộ tới cơ sở và nhấn F. Chọn **Khu học tập → Xem cảnh 3D** để xem lớp, thư viện, sân, phòng thực hành và điểm đón xe. Đây là các cảnh xem theo khu trong bảng tương tác. Cơ sở đại học dùng chung khuôn viên thư viện.

## 75.1–75.2 · Cơ sở, kỹ năng và hồ sơ cũ

| Chương trình | Nơi học | Kết quả được công nhận |
|---|---|---|
| Mầm non giáo xứ | Các lớp Mầm, Chồi, Lá Phase 62 | Giữ sinh hoạt hiện có, không cấp chứng chỉ nghề |
| Sát hạch hạng B | Trường lái, lý thuyết, sa hình và đường trường | Đọc kết quả 3/3 trong hồ sơ tiến độ, phân biệt số sàn và tự động khi có thông tin |
| Trường bay | Mạch bay huấn luyện và nghề phi công | Hiển thị biên nhận chuyến bay nếu có, giữ điều kiện bay cũ |
| Phổ thông | Ban Mai | Trợ giảng, vị trí 21 |
| Du lịch | Đại học Ánh Dương | Hướng dẫn viên, vị trí 10 |
| Vận tải | Đại học Ánh Dương | Văn phòng nghiệp vụ vận tải, vị trí 23 |
| Sửa xe | Gara trung tâm | Thợ sửa xe, vị trí 12 |
| Bếp | Bếp Phố, mở lớp từ quán cà phê | Đầu bếp, vị trí 5 |
| Vận hành kho | Kho Hoa Nắng, mở lớp từ chợ | Nhân viên kho, vị trí 4 |

Hồ sơ có ít nhất 2 điểm nghề Phase 66 giữ quyền nhận ca sáng. Từ 6 điểm vẫn có quyền nhận ca chiều. Khi tốt nghiệp, hệ thống nâng điểm tương ứng lên tối thiểu 2, không hạ điểm cũ. Chứng chỉ học tập không thay thế bằng lái.

## 75.3–75.7 · Học và dạy

- Lớp mở ngay hoặc sau một phút, nhận học viên trong 90 giây. Có thể đổi lớp, học bù, bảo lưu và trở lại khi hết ca làm. Học phí 2.000 ₫ mỗi tín chỉ hoặc khóa nghề, học bổng 50% khi ví dưới 25.000 ₫. Ban Mai miễn phí.
- Điểm đón có xe BM01. Chọn đúng xe, chờ chuyến mô phỏng 5 giây, điểm danh, làm bài chung, ra chơi và đến CLB đọc sách.
- Đồ án du lịch và vận tải có 1 hoặc 2 tín chỉ, tương ứng 4 hoặc 5 bước phối hợp cùng bạn học NPC. Nộp để xem số lựa chọn đã sửa.
- Mỗi khóa nghề dùng hai phiếu 6 thao tác từ Phase 66, lần đầu có hướng dẫn, lần sau tự làm.
- Giáo viên và giảng viên chuẩn bị lớp, giao bài, hỗ trợ học viên và chấm điểm theo tiêu chí hiển thị. Ca hoàn tất từ 10 giây được trả 2.500 ₫.

## 75.8–75.10 · Thực tập, thi và nhận việc

Hệ thống ghép ngành với mô hình doanh nghiệp qua bảng nghề 66.9. Hai nơi thực tập A và B là các cơ sở mô phỏng mở 30 và 180 giây từ lúc nhận. Khi đóng cửa, chọn nơi khác và tiếp tục phiếu còn dở. Hoàn thành ba thao tác nghề và xác nhận đơn vị sau ít nhất 5 giây để nhận đánh giá và 1.500 ₫ một lần.

Thi 3 câu. Sai một câu thì chờ 5 giây để thi lại từ đầu. Chứng chỉ có mã BM kèm UUID khóa học. Bấm nhận ca sáng để sang bảng Việc làm.

## Kiểm tra cục bộ

- Chrome tại localhost:5173, hồ sơ khách riêng. Chạy `node tests/integration/academy-access75.mjs` để đặt nhân vật ở ba điểm thử và kiểm tra phím F, ngày học Ban Mai. Chạy `node tests/integration/academy-legacy75.mjs` với hồ sơ cũ mô phỏng để kiểm tra hạng B, hai phiếu bếp, bảo lưu và ca thợ sửa xe.
- `node tests/integration/academy75.mjs` tua thời gian chờ. Đăng ký du lịch hai tín chỉ, vắng học, học bù, tải lại giữa bài, đổi cơ sở, thi lại, nhận chứng chỉ, chấm lớp và vào ca hướng dẫn viên.
- `node --test tests/academy.test.js` bao phủ sáu khóa, hai vai dạy và ca làm hiện có. `npm run test:db` thử PGlite với migration lặp, chặn sai trình tự, trả phụ cấp một lần, cấp chứng chỉ và mở ca.
- Tài khoản trực tuyến cần [0114](../../supabase/migrations/202612230114_academy.sql) sau 0113. Chưa áp dụng trên Supabase thật.
