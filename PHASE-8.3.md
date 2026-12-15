# Phase 8.3 · Bảo vệ tiến độ và kinh tế game

Ngày lập 15/12/2026. Trạng thái **đã triển khai và thử cục bộ 8.3.1–8.3.7**, chờ kiểm tra Supabase và Vercel trước Beta 9.0.

## Hiện trạng cần kiểm chứng

Theo mã nguồn, tài khoản đăng nhập dùng `vdo_profiles` và `vdo_ledger` cho tiền, XP, tài sản và giao dịch. Khách dùng `vdo:career:guest:1` trên trình duyệt. Dữ liệu khách có thể sửa nên không dùng làm căn cứ cấp tiền, tài sản hay xếp hạng. Chưa xác minh phiên bản migration và quyền truy cập trên production.

Bản 023 cho đồng bộ bảo dưỡng, dấu và kỷ vật. Việc xác thực chủ tài khoản và định dạng chưa chứng minh người chơi đã thực hiện hoạt động. Công việc đã có kiểm tra điểm dừng và thời gian tối thiểu. Vị trí, tốc độ, hao mòn và một phần kết quả học tập vẫn đến từ máy người chơi.

## Các bước và điều kiện nghiệm thu

| Bước | Công việc | Kiểm tra trước khi đánh dấu xong |
|---|---|---|
| 8.3.1 | Đối chiếu migration, quyền bảng, chính sách RLS, RPC và quyền thực thi hàm nội bộ | Thử khách, hai tài khoản độc lập và tiến trình máy chủ trên môi trường thử. Không đọc hồ sơ riêng của người khác hoặc ghi trực tiếp số dư. |
| 8.3.2 | Máy chủ quản lý nhiên liệu, hư hỏng, lốp, má phanh và bảo dưỡng theo xe. Chuyển đổi bản cũ có phiên bản và phương án khôi phục | Sau đăng nhập lại, đổi máy hoặc xóa dữ liệu trình duyệt, trạng thái xe khớp lần xác nhận cuối. Mỗi dịch vụ chỉ trừ tiền một lần. |
| 8.3.3 | Theo dõi các chặng giao hàng, thứ tự điểm nhận trả, thời gian máy chủ và tiến độ hợp lý theo xe | Thử mất mạng, nối lại, giao trùng và giao thiếu chặng. Không trả trùng, cho phép tiếp tục chuyến hợp lệ. |
| 8.3.4 | Xác nhận điểm danh tháng, bảy ngày đầu, nhiệm vụ, vật phẩm, dấu khám phá và thành tích có thưởng bằng sự kiện máy chủ | Thử giao ngày giờ Việt Nam, hai thiết bị cùng nhận, nhập lịch sử khách. Tách lịch sử luyện tập cá nhân khỏi thành tích được xác nhận. |
| 8.3.5 | Chỉ tính quãng đường hợp lệ cho bảng xếp hạng, kiểm tra phiên trùng và gián đoạn mạng | Đoạn đã tính không được cộng lại. Thử chuyển vùng, lên xe người khác và kết nối lại. |
| 8.3.6 | Nhật ký bất thường có mã sự kiện, lý do, thời gian, quyền quản trị, thời hạn lưu và cảnh báo | Thử quyền đọc, lọc dữ liệu nhạy cảm và xử lý cảnh báo trùng. Không tự khóa tài khoản chỉ từ một lần mạng chậm. |
| 8.3.7 | Kiểm thử hồi quy giao dịch, phân quyền và khôi phục dữ liệu trên bản sao | Đối chiếu sổ giao dịch với số dư, kiểm tra khôi phục trước khi phát hành. Ghi kết quả và các rủi ro còn lại vào TIEN-DO.md. |

## Quy tắc khi mất mạng

Cho phép lưu tùy chỉnh, ngoại hình, vị trí chơi tự do và tiến độ luyện tập cá nhân cục bộ. Thao tác có thưởng chưa được máy chủ xác nhận phải hiện đang chờ. Dùng cùng mã giao dịch khi thử lại, kiểm tra chủ tài khoản và phiên bản trước khi ghi. Không cộng số dư khách khi đăng nhập. Giữ khả năng chơi thử ngoại tuyến.

Chỉ triển khai migration sau khi kiểm tra dữ liệu hiện có, sao lưu và thử chuyển đổi. Phép kiểm tra hành trình dựa trên tín hiệu từ trình duyệt có giới hạn, cần theo dõi cả sai lệch do mạng và thiết bị chậm.


## Bàn giao bản 024

1. Xác nhận Supabase đã có 023. Sao lưu cơ sở dữ liệu, gồm tài khoản, hồ sơ, sổ cái và dữ liệu cloud. Thử khôi phục ở môi trường riêng trước khi triển khai. Ghi lại số hồ sơ, tổng số dư, số giao dịch và phiên bản cao nhất để so sánh cùng thời điểm.
2. Chạy trọn [migration 024](supabase/migrations/202612150024_integrity.sql) bằng SQL Editor với quyền quản trị. Kết quả cần có phiên bản 024, hàm checkpoint và không có chênh lệch. Không mở schema vdo_private qua Data API. Bản này yêu cầu các hàm 022 và 023. Không chạy lại các migration cũ sau 024.
3. Chạy [kiểm tra 024](docs/sql/check-024.sql). Bốn cột đầu phải bằng 0. Nếu có chênh lệch, đối chiếu dữ liệu gốc và bản sao lưu trước khi mở lại nhận thưởng. Mốc ban đầu được tính từ số dư và sổ cái hiện hữu nên không chứng minh tính đúng đắn của các giao dịch trước 024.
4. Triển khai phiên bản web tương ứng, yêu cầu các tab đang chơi tải lại. Client cũ không gửi điểm hành trình nên có thể chưa nhận được thưởng. Không cần thêm khóa hay dịch vụ ngoài. Thử bằng hai tài khoản, chuyển thiết bị giữa chuyến, thử lại sau mất mạng và xác nhận mỗi giao dịch chỉ ghi sổ một lần.
5. Nếu phải phục hồi, tạm ngừng ghi giao dịch, khôi phục vào dự án tách biệt, kiểm tra quyền và đối chiếu sổ cái, so sánh các giao dịch phát sinh sau mốc sao lưu rồi mới chuyển ứng dụng sang phiên bản tương thích. Không ghi đè production khi chưa đối soát.

## Kết quả từng phần

- **8.3.1** Bật RLS cho bảng public.vdo_*, hạn chế quyền ghi, chuyển hàm nội bộ sang schema riêng. Đã thử vai trò khách, chủ hồ sơ và tài khoản thứ hai.
- **8.3.2** Chuyển bảo dưỡng 023 một lần vào hồ sơ, ưu tiên bản đã chuyển. Khách vẫn lưu trên thiết bị. Dữ liệu chỉ có trong trình duyệt không được nhập làm tình trạng xe tài khoản. Tính hao mòn cơ bản theo quãng đường xác nhận. Giữ giá dịch vụ cũ, gồm các mục miễn phí. Nhiên liệu không tự tăng và độ hư hỏng không tự giảm ngoài nghiệp vụ hợp lệ. Mức va chạm và tiêu hao bổ sung vẫn phụ thuộc tín hiệu máy khách.
- **8.3.3** Lấy mẫu khi có thay đổi mỗi 3 giây trong Nghề nghiệp online, kiểm tra phiên, thứ tự, thời gian, một điểm giữa tuyến, quãng đường và điểm giao. Không cộng đoạn gián đoạn dài. Không tự trả tiền cho dữ liệu chưa xác nhận. Có thể phải lái lại một đoạn khi mạng kém. Có thể thử lại yêu cầu bị mất phản hồi bằng cùng mã giao dịch.
- **8.3.4** Sổ giao dịch và hồ sơ máy chủ quyết định tiền, XP, tài sản và huy hiệu tài khoản. Thử nhận lặp, đổi tháng và bảy ngày đầu theo giờ Việt Nam. Kỷ vật, dấu khám phá và lịch sử luyện tập cá nhân có thể sửa trên thiết bị, không cấp tiền hoặc XP từ các dữ liệu này.
- **8.3.5** Giới hạn quãng đường theo thời gian từng tài khoản, kiểm tra ghế, trạng thái hành khách và thời gian lấy mẫu trước khi ghi bảng tháng. Đã thử gửi lại cùng tọa độ và hai lần ghi sát nhau.
- **8.3.6** Gộp cảnh báo theo tài khoản, lý do và giờ. Khi số lần đạt 3, PostgreSQL phát NOTIFY vdo_alert chỉ chứa mã lý do. Không có email hay webhook tự động. Quản trị viên xem số liệu qua file kiểm tra hoặc truy vấn dưới đây. Không cấm tài khoản tự động. Dọn bản ghi quá 30 ngày khi tạo nhóm cảnh báo mới. Bảng track lưu điểm gần nhất của phiên để đối chiếu và tiếp tục chuyến, không lưu toàn bộ lộ trình.
- **8.3.7** Đã chạy migration hai lần trên PGlite, thử giao dịch lặp, phát hiện sai số dư trong giao dịch kiểm thử rồi rollback, khôi phục bản sao sang instance PGlite khác và so sánh hồ sơ, giao dịch và kết quả kiểm tra. Còn kiểm thử bản sao lưu Supabase thật, kết nối thực và tải đồng thời.

Truy vấn quản trị nội bộ, chỉ dùng trong SQL Editor có quyền phù hợp.

```sql
select reason, bucket, hits, owner
from vdo_private.alerts
where hits >= 3 and bucket > now() - interval '24 hours'
order by bucket desc, hits desc;

select * from vdo_private.discrepancies;
```
