# Phase 82 · Chợ thử nghiệm Đồng Nam

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

Ngày 23/12/2026. Vào **Hành trình của tôi → Điện thoại → Chợ liên vùng**. Khách xem giới thiệu. Tài khoản đăng nhập cần [migration 0121](../../supabase/migrations/202612230121_world.sql) sau 0120 và hàm du lịch của 0106. Cần thêm [0123](../../supabase/migrations/202612230123_world_clock.sql) cho đồng hồ chợ. [Đợt 2](../kiem-thu-may-chu-67-88.md) đã kiểm tra hai tài khoản thật.

## Phạm vi và quyền

| Dữ liệu | Ai thấy và điều khiển |
|---|---|
| Vé, ngân hàng, doanh nghiệp cá nhân, ví nghề | Giữ nguyên trong hồ sơ cũ. Không dùng làm tài sản chợ. |
| Điểm, gạo cá nhân, danh sách chặn, lịch sử và báo cáo | Chủ tài khoản qua RPC. Khi mở chợ lần đầu, mỗi tài khoản có 10.000 điểm và 10 bao. Không chuyển đổi sang ví nghề. |
| Nhóm du lịch 72.2 | Thành viên thấy tên, ghế, số vali và trạng thái nối mạng. Máy chủ quyết định chặng và quyền lái. |
| Kho, quỹ, hợp đồng HTX | Tối đa 12 người. Nhân viên góp quỹ, nhập kho, đóng gói và giao hàng. Quản lý thêm quyền đăng bán, ký và hủy hợp đồng. Chủ được rút, cấp quyền, chuyển chủ và đổi mã mời. |
| Lô bán | Giá, số bao, vùng, trạng thái và mã chợ của người đăng. Người ngoài không thấy UID đăng nhập hoặc quỹ riêng. |
| Tranh chấp | Người gửi xem kết quả của mình. Quản trị viên cơ sở dữ liệu thao tác theo mã lô. |

Khi chủ rời nhóm, quyền chuyển cho quản lý trước rồi đến nhân viên, cùng cấp xếp theo mã chợ. Người cuối cần rút hết tài sản và tất toán các lô. Chủ nên đổi mã sau khi thành viên rời. Các chuyến đi, hội xe và chợ có khóa xử lý riêng.

## Đồng hồ và đồng bộ

Một ngày chợ kéo dài 12 phút. Kho NPC hoạt động từ 0h tới trước 20h. Mai, An và Bình thay ca bốn phút một lần. Lịch xe hàng 90 giây và tàu 150 giây được tính từ thời gian máy chủ. Khi không có ai, lịch vẫn tiến theo mốc thời gian. Lần đọc tiếp theo bù tối đa 12 phút nguồn cung, mặc định hai bao/phút tới 60 bao. Lịch trong chợ là thông tin giờ khởi hành. Khu giao nhận là lựa chọn trên điện thoại, không yêu cầu lái xe tới tọa độ GPS.

Đoàn xe dùng ô 200 m. Trong 120 m gửi theo nhịp gốc, ô kề trong 400 m tối thiểu 250 ms, xa hơn 1 giây. Người ngồi cùng xe, thao tác phanh và tín hiệu quan trọng được ưu tiên. Kênh truyền vẫn thuộc phòng riêng. Khi nhóm có cả người gần và xa, bên gửi theo nhịp nhanh nhất cần thiết, bên nhận lọc tiếp.

Chuyến nhóm lấy mốc từ máy chủ. Người lái mất mạng quá 20 giây thì dừng chuyến và ưu tiên người đang trực tuyến. Ghế và vali gắn với người chơi, ghế quá 90 giây mất liên lạc được dọn khi truy cập phòng. Phòng vắng quá một giờ hết hạn. Khôi phục dùng cùng tài khoản trên thiết bị khác. Bay · Tàu · Xe khách.

## Giao dịch

- HTX dùng mã mời riêng. Chọn số bao và giá cả lô. Hàng đăng bán rời kho ngay. Chợ cho lọc bán kính và tổng giá. Giữ một lô trong 30 giây. Máy chủ kiểm tra lại người giữ, số dư, trạng thái chặn và thời hạn trước khi chuyển tiền và hàng trong cùng giao dịch.
- Hợp đồng giữ toàn bộ tiền công. Người đóng gói dùng gạo cá nhân ở vùng xuất, nhận 60% làm tròn xuống. Một đồng đội khác xác nhận ở vùng kế tiếp theo vòng Đồng Nam → Bắc Thành → Hải Minh → Đồng Nam. Khi hủy, phần công còn lại về quỹ, hàng đã đóng chuyển vào kho HTX.
- Mỗi lệnh ghi có mã riêng. Khi mất phản hồi, dùng **Đối chiếu giao dịch** trên trình duyệt đã gửi lệnh. Máy chủ kiểm tra mã và nội dung trước khi xử lý lại. Sổ hiển thị 25 thao tác gần nhất cùng số điểm phát, thu, lượng gạo, giá bình quân và tỷ trọng hàng của kho lớn nhất.
- Chọn lý do trước khi báo cáo. Báo cáo không tự khóa hàng. Người vận hành đọc w82_cases và đối chiếu w82_log với w82_orders. Ví dụ dưới đây dành cho quản trị viên sau khi kiểm tra mã lô, không chạy mặc định.

```sql
select * from public.w82_cases where decision is null;
select * from public.w82_log where lot=3 order by stamp;
select public.w82_control('freeze',3);
select public.w82_control('resolve',3,'Đã đối chiếu biên nhận và mở lại lô');
select public.w82_control('rate',2);
```

Tạm khóa chỉ áp dụng cho một lô. Người chơi vẫn có thể rời chuyến. Giải quyết ghi kết luận và mở lại lô, không tự đảo giao dịch đã hoàn tất. Mức cấp NPC từ 0 đến 6 bao/phút chỉ áp dụng cho kho thử.

## Kiểm tra cục bộ

Chrome 159.0.8154.113 tại http://localhost:5173/ dùng ba phiên riêng và cầu nối thử nghiệm tới PostgreSQL nhúng PGlite. [Bài chợ](../../tests/integration/world82-chrome.mjs) kiểm tra khách, lập nhóm, góp quỹ, kho, chia công, mua lô và ngắt phản hồi sau khi ghi. Tải lại và đối chiếu vẫn còn 9.900 điểm cùng 11 bao. [Bài du lịch](../../tests/integration/travel-party.mjs) thử tải lại với hai vali, chuyển vùng, rời nhóm, đóng phiên người lái và giao lái.

[Bài tải](../../tests/integration/world82-pg.mjs) chạy migration hai lần, kiểm tra quyền, hết hạn giữ hàng, chặn, khóa lô, đổi nguồn cung NPC và khôi phục hai bản sao PGlite trước và sau thanh toán. Mỗi nhóm tạo chuyến, đi qua ranh giới, tranh mua lô cuối rồi rời chuyến. Đối soát tính cả tiền ký quỹ, hàng đăng bán, hàng đang giao và kho NPC. [Số đo gốc](pilot.json).

| Nhóm | RPC | P95 (ms) | Thời gian lô (ms) | CPU (ms) | RSS (MiB) | Lệch điểm / bao |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 16 | 2,79 | 18 | 52 | 908 | 0 / 0 |
| 4 | 62 | 4,30 | 32 | 77 | 908 | 0 / 0 |
| 12 | 184 | 7,95 | 79 | 148 | 911 | 0 / 0 |

P95 tính cả thời gian đợi của lời gọi trong tiến trình Node. CPU và RSS bao gồm Node cùng PGlite. Các yêu cầu được phát đồng thời nhưng PGlite xếp hàng trên một kết nối. Bài thử mất phản hồi và mở lại từ bản sao không mô phỏng mất điện giữa lúc ghi đĩa. Đợt 2 đã đo mạng với hai phiên HTTPS, chưa xác định số kết nối PostgreSQL vật lý. Giữ giới hạn thử nghiệm 100 lô đang xử lý và khóa tuần tự cho chợ đến khi kiểm tra tải trên máy chủ thật.

## Chạy lại

```sh
source "$HOME/.bash_profile"
node tests/integration/world82-pg.mjs
# Khi Vite đang chạy tại localhost:5173
node tests/integration/world82-chrome.mjs
WORLD82_LOCAL=1 CHROME_CHANNEL=chrome node tests/integration/travel-party.mjs
```
