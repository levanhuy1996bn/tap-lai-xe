# Đợt 2 · Supabase thật ngày 23/12/2026

Chạy [server-live.mjs](../tests/integration/server-live.mjs) qua HTTPS với Supabase Auth và PostgREST của dự án. Khóa máy chủ chỉ dùng để quản lý tài khoản thử. Mọi RPC game chạy bằng phiên người dùng. Các lần thử dùng tài khoản tạm đã xóa và đúng hai tài khoản chợ riêng có nhãn quản trị `vdo_qa=market82` được giữ lại theo yêu cầu. Đăng nhập bằng liên kết do quản trị tạo, không gửi thư. Không kiểm tra Google OAuth, giao diện trình duyệt hay thiết bị thật trong đợt này.

## Đối chiếu 27 migration 0095–0121

Kiểm tra dấu hiệu hành vi của từng bản trên API đang chạy. Không có kết nối SQL quản trị để đọc lịch sử hay so sánh toàn bộ định nghĩa hàm. Việc nhận đúng lỗi riêng của nghiệp vụ xác nhận máy chủ đi vào nhánh đó, chưa chứng minh toàn bộ quy trình thành công.

| Bản | Bằng chứng |
|---|---|
| 0095–0099 | Máy chủ từ chối đúng nghiệp vụ khi gửi lệnh không hợp lệ cho buýt sông, phà, thuyền trưởng, khách đi đảo và tàu hàng. |
| 0100–0105 | Hai tài khoản mua hai ghế khác nhau, lên xe và đợi đến Hải Minh theo giờ thật. Khởi hành tàu hàng theo thủy triều và bật mưa cho phi công TX246 thành công. Kiểm tra lỗi riêng cho phi công, hành khách, nhân viên sân bay và ca tàu sân bay. |
| 0106–0109 | Tạo và tham gia chuyến bay nhóm, khôi phục vali, đổi lái khi rời phòng. Hai người đặt cùng ghế cùng chuyến bị chặn bởi vdo_trip_seat107. Đổi giờ sai bị từ chối. Lưu và đọc lại ngoại hình build=2. Chủ đoàn bật season, khách nhận season qua sync. |
| 0110–0112 | Kiểm tra phản hồi riêng cho giữ vé, hành trình và nhân viên đường sắt. |
| 0113–0120 | Kiểm tra phản hồi riêng cho bệnh viện, học viện, gia đình, nhà đất, làng, nhà máy, ngân hàng và du lịch. |
| 0121 | Thử đồng thời và phục hồi theo mô tả dưới đây. |

## Lỗi và kiểm tra lại

- [0122](../supabase/migrations/202612230122_air_bag_validation.sql) sửa lỗi ép ký tự cuối của lệnh bất kỳ sang số tại băng chuyền. Trước khi sửa, air_trip với khóa invalid trả lỗi ép kiểu ký tự d. Sau khi chủ dự án chạy SQL, cùng yêu cầu trả đúng Invalid flight passage. Bộ career-pg kiểm tra cả hành trình hợp lệ và chạy migration hai lần.
- [0123](../supabase/migrations/202612230123_world_clock.sql) giới hạn ba lệnh UPDATE vào dòng đồng hồ singleton. Supabase đã chặn mở chợ với mã 21000 vì thiếu WHERE. Sau khi chủ dự án chạy SQL, tạo HTX, nhập kho, góp quỹ, chuyển chủ và tất toán thành công. Không thay đổi tốc độ nguồn cung trên máy chủ thật.
- Hai phiên gửi đồng thời hai yêu cầu góp 100 điểm cùng mã và một yêu cầu nhập hai bao. Chỉ ghi một khoản góp. Đăng nhập lại vẫn thấy hai bao. Rút tiền, chuyển chủ, thu hàng và rời HTX xong, mỗi tài khoản có 10.000 điểm, 10 bao và không thuộc HTX nào. Bản ghi HTX trống cùng lịch sử được giữ theo logic 0121.
- Ngừng gửi tín hiệu nhóm từ người lái hơn 20 giây. Chuyến bay tạm dừng, khách lên ghế lái, người lái cũ đăng nhập lại ở ghế 1. Hai người giữ đúng một và hai vali. Cả hai đã rời phòng.
- world82-pg cục bộ chạy 0123 hai lần, chênh lệch tiền và hàng bằng 0. Chưa thử khôi phục cơ sở dữ liệu thật từ bản sao hay làm gián đoạn máy chủ.

| Mẫu đo mạng từ máy phát triển | Số RPC | Trung vị | P95 |
|---|---:|---:|---:|
| Nhóm, đoàn xe, ngoại hình và nghề | 48 | 165 ms | 289 ms |
| Giao dịch chợ và đối soát | 17 | 225 ms | 608 ms |
| Đọc chợ theo 30 cặp đồng thời | 60 | 189 ms | 457 ms |

P95 tính theo thứ hạng làm tròn lên. Với 17 mẫu, P95 là giá trị lớn nhất. Thời gian gồm mạng và xử lý API, không gồm đăng nhập và thời gian đợi chuyến. Hai phiên HTTPS không chứng minh số kết nối PostgreSQL vật lý. Giữ giới hạn chợ thử cho tới khi có kiểm thử tải riêng.

## Chạy lại

Chỉ chạy với dự án được phép thử và .env.local đúng đích. Lệnh đầu tạo rồi xóa hai tài khoản tạm. Hai lệnh sau dùng lại hai tài khoản chợ đã đánh dấu. Lệnh giao dịch tạo một HTX riêng mỗi lần.

```sh
source "$HOME/.bash_profile"
node --env-file=.env.local tests/integration/server-live.mjs --live
node --env-file=.env.local tests/integration/server-live.mjs --live --market
node --env-file=.env.local tests/integration/server-live.mjs --live --market --recovery
```
