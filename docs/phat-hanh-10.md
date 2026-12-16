# Phát hành Vietnam Driving Online 10.0

Bản ứng dụng 10.0.0 dùng Vercel và Supabase đến migration 029. Số sau 10.0.0 trong mã bản dựng thay đổi mỗi lần build. Đối chiếu mã của đúng deployment đang kiểm tra.

## 1. Kiểm tra bản ứng viên

Trên máy có Chrome và Node 22, sau khi cài phụ thuộc bằng npm ci, chạy từ thư mục dự án.

```sh
source "$HOME/.bash_profile"
CHROME_CHANNEL=chrome npm run release:check
```

Lệnh chạy kiểm thử Node, tạo và phục hồi dữ liệu PGlite tạm thời, build, rà hai giá trị khóa máy chủ nếu có trong môi trường cục bộ và thử Chrome. Không nạp dữ liệu production vào bộ thử. Nếu dùng Chromium của Playwright, cài bằng `npx playwright install chromium` rồi bỏ biến CHROME_CHANNEL.

- Bản build cần mở được 12 trang ở 360 và 1366 px. Sảnh và /version.json phải hiện cùng mã trong mục Góp ý.
- Vite dev dùng hồ sơ thử nghiệm khi đo thao tác giữ phanh chân bằng ngón phải và hạ, kéo lại phanh tay bằng ngón trái. Thử màn hình dọc và ngang, xe tự động và số sàn, HUD giao hàng, hai trình duyệt trong cùng phòng mô phỏng.
- Bản thử chưa xác nhận Auth, Realtime, Turnstile hay độ ổn định trên điện thoại thật.

## 2. Trước khi mở cho người chơi

1. Lưu mã commit và URL deployment Vercel đang chạy tốt. Ghi mốc sao lưu Supabase, thử khôi phục vào dự án riêng theo [quy trình vận hành](van-hanh.md). Đảm bảo Git chứa cả các tệp nguồn và migration mới.
2. Kiểm tra [cấu hình Góp ý](beta.md) trên môi trường đích. Nếu đã có 028, chỉ áp dụng [029](../supabase/migrations/202612160029_city_supplies.sql) trước khi chuyển lưu lượng. Kết quả cần có version 029 và city_supplies true.
3. Trong SQL Editor quản trị, chạy [kiểm tra quyền và sổ cái](sql/check-024.sql) và [kiểm tra 029](sql/check-029.sql). Bốn bộ đếm đầu của 024 phải bằng 0. Bốn cờ đầu của 029 phải true khi mở góp ý. ledger_mismatches và invalid_bags phải bằng 0. Nếu cố ý tạm dừng góp ý, ghi rõ thời gian và người phụ trách mở lại. Xác nhận tác vụ vdo-expire-feedback đang chạy qua lịch sử Cron.
4. Dùng hai tài khoản thử riêng trên bản thử. Mua xe đủ điều kiện, mua và dùng đồ, giao hàng, tải lại và đăng nhập lại. Đối chiếu số dư, vật phẩm và đúng một phần thưởng. Thử vào cùng phòng, mất kết nối, trở lại và rời phòng. Gửi một góp ý có mã thử trên tên miền được cấu hình và đối chiếu [hộp phản hồi](sql/beta-inbox.sql).
5. Trên Android và iPhone thật, lái ít nhất 20 phút qua nhiều khu, đổi hướng màn hình và về sảnh. Thử giữ phanh chân, hạ phanh tay, gài số, xuống xe giao hàng, vào lại xe và tiếp tục chuyến. Ghi thiết bị, phiên bản hệ điều hành, FPS, hiện tượng tải lại tab hay mất điều khiển. Dừng phát hành nếu mất tiến độ, sai tiền, không đăng nhập được, không điều khiển được hoặc liên tục văng game.

## 3. Theo dõi và quay lui

- Khi chuyển lưu lượng, ghi giờ Việt Nam, URL bản mới và mã /version.json. Kiểm tra ngay sảnh, đăng nhập, gara và một phòng thử. Sau 15 phút, 1 giờ và 24 giờ, so sánh lỗi Vercel 5xx, lỗi RPC, số phòng, tải Realtime và phản hồi theo mã bản dựng với khoảng tương ứng trước đó. Kiểm tra sổ cái và túi đồ. Chạy truy vấn quét bảng vào lúc tải thấp.
- Nếu phát hiện lỗi chặn do client, ngừng chuyển lưu lượng và đưa production về deployment tốt đã lưu. Đối chiếu lại /version.json, thử đăng nhập, đọc gara và vào phòng. Giữ 029 vì đã có giao dịch và túi đồ. Không chạy lại 026 để hạ phiên bản.
- Nếu dữ liệu lệch, tạm dừng luồng ghi bị ảnh hưởng, lưu mã yêu cầu, thời điểm và bản dựng rồi thực hiện [đối soát](van-hanh.md). Quay lui giao diện không hoàn tác giao dịch. Nếu chỉ lỗi góp ý, dùng [công tắc riêng](beta.md) để tránh ảnh hưởng lưu tiến độ.
