# Vận hành Vercel và Supabase · 9.7–9.8

## Theo dõi chi phí

Sau khi build, chạy công cụ theo tổng số giờ sử dụng trong kỳ. Năm số lần lượt là giờ mở Cộng đồng khi đăng nhập, giờ chat trong đó, giờ mở danh sách phòng, giờ phòng đủ bốn người và giờ lái Nghề nghiệp online. Phòng bốn người chạy một giờ tính một giờ phòng.

```sh
source "$HOME/.bash_profile"
npm run build
node tools/usage.mjs 100 25 10 5 80
```

- Mỗi giờ mở Cộng đồng không chat có khoảng 180 lượt đọc định kỳ thay vì 570. Khi chat, nhịp lấy tin vẫn là 8 giây. Lần mở trang, làm mới thủ công, thử lại và các dịch vụ khác tính riêng.
- Phòng bốn người liên tục đổi vị trí có thể tạo 5 × 3.600 × 4 × 4 = 288.000 tin vị trí mỗi giờ, gồm một lượt gửi và ba lượt nhận mỗi lần. Khi đỗ, game bỏ qua gói giống nhau giữa các lần báo có mặt. Con số trên chưa tính Presence hay sự kiện khác. Xem [cách Supabase tính Realtime](https://supabase.com/docs/guides/platform/manage-your-usage/realtime-messages).
- Công cụ báo kích thước gzip của tất cả tệp trong dist/assets. Mỗi trang chỉ tải những phần cần dùng. Chạy lại sau build để phát hiện tệp thiếu mã phiên bản. [Cấu hình Vercel](../vercel.json) lưu lâu tệp có mã phiên bản trong assets, lưu âm thanh và tài liệu lý thuyết một ngày. Sau deploy, kiểm tra Cache-Control trong Network, tải lại cùng trang và kiểm tra số byte truyền. Không áp dụng quy tắc này cho HTML hay dữ liệu người chơi. [Tài liệu Vercel](https://vercel.com/docs/project-configuration/vercel-json).

Mỗi tuần lấy số liệu trong Usage của từng nhà cung cấp theo đúng kỳ và phạm vi gói. Theo dõi dữ liệu truyền và số yêu cầu Vercel, dữ liệu truyền và tin Realtime Supabase. Dùng số tích lũy cùng đơn vị với hạn mức. Chạy riêng khi hai kỳ khác nhau. Ví dụ sau dùng số giả định để thử công cụ.

```sh
echo '{"days":15,"totalDays":30,"metrics":[{"name":"Vercel","unit":"GB","used":40,"limit":100},{"name":"Realtime","unit":"tin","used":600,"limit":1000,"packageSize":150,"packagePrice":2,"currency":"USD"}]}' | node tools/budget.mjs
```

Dự báo tuyến tính theo số ngày đã qua. Bỏ ba trường giá cuối nếu chưa xác định đơn giá hoặc dịch vụ không tính theo gói cố định. Phí vượt mức dự kiến không gồm phí cơ bản, thuế, tín dụng và giá theo bậc. Mốc cảnh báo nội bộ là 80%. Khi dự kiến chạm 100%, kiểm tra phòng hoạt động, tải lại tài nguyên và lưu lượng tăng bất thường trước khi mở rộng Beta. Không dùng phép ngoại suy này cho dung lượng đĩa hoặc kết nối đồng thời.

## Sao lưu và diễn tập khôi phục

1. Ghi giờ UTC, mã bản triển khai Vercel, phiên bản SQL, mốc cuối có thể phục hồi và giao dịch cuối đã xác nhận. Kiểm tra bản sao thực sự có sẵn trong dự án và thời gian lưu theo gói. Nếu dùng Storage, sao lưu tệp riêng theo [hướng dẫn Supabase](https://supabase.com/docs/guides/platform/backups). Cất bản sao và cấu hình bí mật bên ngoài Git.
2. Lấy một mốc dữ liệu nhất quán. Tạm dừng ghi trong cửa sổ bảo trì hoặc đối chiếu trên hai bản sao cùng mốc. Chạy [kiểm kê 036](sql/restore-036.sql), [kiểm kê 028–029](sql/restore-028.sql), [kiểm kê 027](sql/restore-027.sql) hoặc [kiểm kê 026](sql/restore-026.sql) cho phiên bản trước và [kiểm tra quyền và sổ cái](sql/check-024.sql) bằng tài khoản quản trị. Cả hai chỉ đọc. Kiểm kê quét toàn bảng nên chạy trên bản sao khi dữ liệu lớn.
3. Phục hồi sang dự án riêng, tách khóa và kết nối ứng dụng thử nghiệm khỏi production. Kiểm tra cấu hình đăng nhập, hook đăng ký, chính sách Realtime và tài khoản thử. Đối chiếu 29 dòng ở 036, 26 dòng ở 028 hoặc 029, 25 dòng ở 027 hoặc 24 dòng ở 026 theo tên bảng, số bản ghi, mã kiểm và tổng. Dùng cùng phiên bản PostgreSQL và múi giờ. Mã kiểm chỉ hỗ trợ phát hiện sai lệch vô tình. Phần Auth chỉ đối chiếu ID người dùng. Dữ liệu khách ở trình duyệt nằm ngoài bản sao máy chủ.
4. Bốn bộ đếm đầu của kiểm tra quyền và sổ cái phải bằng 0. Xem riêng các cảnh báo 24 giờ vì cửa sổ thời gian dịch chuyển. Thử đăng nhập, đọc tiến độ trường lái, vào gara, hoàn tất một đơn và gửi lại yêu cầu nhận thưởng trên bản thử. Kiểm tra hai tài khoản vào cùng phòng.
5. Nếu lỗi chỉ ở giao diện, quay về bản Vercel tương thích với schema hiện tại. Nếu sai dữ liệu, giữ nguyên bản gốc, ngăn ghi mới, lưu bằng chứng và đối chiếu từng giao dịch sau mốc sao lưu theo chủ tài khoản, mã yêu cầu và hành động. Dừng chuyển đổi khi còn chênh lệch. Chỉ chuyển sang dữ liệu đã xác nhận, mở lại từng phần và kiểm tra số dư, lỗi RPC và số phòng. Ghi thời gian gián đoạn và khoảng dữ liệu chưa khôi phục.

## Diễn tập cục bộ

Với @electric-sql/pglite trong môi trường kiểm thử, chạy `node tests/integration/career-pg.mjs`. Bộ thử tự tạo cơ sở dữ liệu trong bộ nhớ, áp dụng 001–029 với Auth và Realtime mô phỏng, phục hồi sang instance khác, đối chiếu và thử sai lệch số dư trong giao dịch được hoàn tác. Không nhập thông tin đăng nhập thật.
