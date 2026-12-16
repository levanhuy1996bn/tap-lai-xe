# 12.0.0 · Bản ứng viên ngày 16/12/2026

Đã kiểm tra cục bộ. Chưa xác nhận trên điện thoại thật, Supabase thật hoặc Vercel.

## Kiểm tra lại từ thư mục dự án

```sh
source "$HOME/.bash_profile"
CHROME_CHANNEL=chrome npm run release:check
git diff --check
```

Đã qua 354 bài kiểm thử Node, SQL trên PGlite, build, kiểm tra trang, điều khiển mobile, tải JPG ở 320×640 và 568×260 và Đoàn xe cục bộ. Vite còn cảnh báo gói lớn hơn 500 kB.

Chrome máy tính mô phỏng màn hình nhỏ đạt khoảng 31 FPS khi tiết kiệm pin và 60 FPS ở chế độ thường. Sáu lượt mở camera, đổi thời tiết và đóng cho kết quả heap JavaScript sau thu gom 143–150 MiB, trước lần đầu 131 MiB. Khi rời chuyến trong bài kiểm tra mobile còn 21–22 MiB. Các số này chưa bao gồm bộ nhớ GPU.

## Trước khi phát hành

- [ ] Sao lưu dữ liệu và ghi lại deployment đang chạy theo [hướng dẫn vận hành](van-hanh.md). Hai phase này không thêm biến môi trường hay migration.
- [ ] Xác nhận phiên bản cơ sở dữ liệu. Chỉ chạy [SQL 030 của biển số](../supabase/migrations/202612160030_personal_plates.sql) nếu đã có 029 và chưa áp dụng 030. Kiểm tra [029](sql/check-029.sql), [024](sql/check-024.sql) và [030](sql/check-030.sql). Ở 030 cần ba cờ true, ownership_mismatches và duplicates đều bằng 0.
- [ ] Trên Vercel Preview, đối chiếu /version.json với dist/version.json của chính lần build đó. Thử đăng nhập, tải lại hồ sơ, đi một chuyến và gửi góp ý thử trong môi trường kiểm thử.
- [ ] Dùng hai tài khoản thử trên Supabase. Cùng đăng ký một biển, chỉ một người được cấp và trừ tiền. Thử nhận lại cùng phần thưởng, kiểm tra ví và lịch sử sau đăng nhập lại. Vào chung đoàn, một người đổi giờ và thời tiết chụp, người kia vẫn thấy thế giới chung. Thoát camera và kiểm tra đồng bộ lại.
- [ ] Lái 20 phút trên mỗi máy iPhone và Android, xoay dọc/ngang, bật tiết kiệm pin, ẩn rồi mở lại trình duyệt. Kiểm tra nút thoát, lưu và mở JPG, đổi thời tiết nhiều lần, trở về góc lái và theo dõi giật hình, nóng máy hoặc tải lại trang.

## Sau khi đưa lên production

Kiểm tra phiên bản, đăng nhập, ví, chuyến lái và ảnh. Theo dõi góp ý theo bản build, lỗi RPC và HTTP 5xx. Nếu có lỗi nghiêm trọng, khôi phục deployment Vercel ổn định trước đó, giữ SQL 030 và sổ giao dịch. Nếu số dư hoặc biển sai, tạm dừng giao dịch liên quan và đối soát trước khi mở lại. Chạy lại các truy vấn kiểm tra và thử đăng nhập, lái xe, đồng bộ hồ sơ.
