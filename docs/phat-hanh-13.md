# Vietnam Driving Online 13.0.0 · 16/12/2026

Bản ứng viên cục bộ. Chưa triển khai Vercel hoặc chạy migration trên Supabase thật.

## 12.9 · Bang hội vận tải

1. Đăng nhập và mở **Đoàn xe → Bang hội vận tải**. Chọn **Lập hội**, nhập biệt danh và tên hội. Hội trưởng chia sẻ mã 12 ký tự với bạn bè.
2. Bạn bè chọn **Nhập mã mời**, nhập biệt danh và mã rồi bấm **Tham gia hội**. Mỗi tài khoản tham gia một hội, tối đa 12 người mỗi hội. Hội trưởng có thể đổi mã và mời thành viên rời hội. Khi hội trưởng rời, người tham gia lâu nhất còn lại tiếp quản. Thành viên cuối cùng rời sẽ giải tán hội.
3. Một thành viên tạo phòng riêng, mở bảng đoàn và chọn **Mời bang hội**. Các thành viên khác bấm **Làm mới → Vào phòng**. Mỗi phòng vẫn có tối đa 4 người. Lời mời phòng chỉ hiển thị khi chủ phòng đang trực tuyến và chưa bắt đầu chuyến. Ẩn phòng hoặc đổi mã hội không thu hồi đường dẫn phòng đã chia sẻ. Nếu cần thay đường dẫn, hãy tạo phòng mới.
4. Tất cả dừng xe, chọn **Sẵn sàng** rồi trưởng đoàn chọn **Giao hàng nhóm**. Đi theo GPS và cùng dừng trong 12 m. Mục tiêu tuần là 3 chuyến được máy chủ thanh toán với ít nhất 2 người cùng hội. Chuyến thử, chuyến thất bại và gửi lại cùng giao dịch không làm tăng tiến độ. Mốc tuần là thành tích chung, mỗi tài xế vẫn nhận tiền chuyến theo quy tắc hiện có. Tuần mới bắt đầu 0h thứ Hai giờ Việt Nam.

## 13.0 · Tải cảnh và bộ nhớ

- Dùng chỉ mục ô 80 m cho vỉa hè, vật thể và lan can. Phạm vi hiển thị, va chạm, bản đồ và GPS giữ nguyên.
- Không tính vị trí hoa ngoài vùng nhìn thấy hoặc trong chế độ nhẹ. Giữ chuỗi số ngẫu nhiên để cây thông và đá không dịch chuyển. Tái sử dụng dung lượng bộ đệm theo lũy thừa hai. Tắt chuyển động cây ven đường khi giảm chi tiết.
- Đo bằng `node tools/bench-scenery.mjs`. Trung vị 7 lượt trên máy phát triển cho 60 cửa sổ với 2.492 đoạn vỉa hè là 0,84 ms khi quét và 0,06 ms với chỉ mục có sẵn. Tạo 49 ô thảo nguyên mất 29,85 ms đầy đủ và 0,85 ms ở chế độ nhẹ. Phép đo không gồm tạo thế giới, khởi tạo chỉ mục hay kết xuất GPU.

### Kết quả cục bộ

Build `13.0.0.mxprzs3j` qua 373 bài Node, kiểm thử SQL và Chrome. Chrome máy tính giả lập kích thước điện thoại ghi nhận 31–32 FPS ở chế độ tiết kiệm pin, 60–61 FPS ở chế độ thường. Heap JavaScript sau khi rời sân tập và thu gom rác là 22–23 MiB, chưa tính GPU. Tệp chính trước nén còn 271,57 kB và tệp riêng Supabase 232,04 kB. Trình duyệt có thể giữ tệp Supabase qua các bản cập nhật không đổi thư viện.

## Kiểm tra và phát hành

```sh
source "$HOME/.bash_profile"
CHROME_CHANNEL=chrome npm run release:check
node tools/bench-scenery.mjs
git diff --check
```

- [ ] Sao lưu và ghi lại phiên bản Vercel đang chạy theo [hướng dẫn vận hành](van-hanh.md). Kiểm tra các migration đã chạy đến [035](sql/check-035.sql).
- [ ] Chạy [036](../supabase/migrations/202612160036_guilds.sql) trên Supabase, sau đó [kiểm tra 036](sql/check-036.sql). Ba cờ phải là true và over_capacity bằng 0. Kiểm tra [quyền và sổ cái](sql/check-024.sql). Không cần biến môi trường mới.
- [ ] Đối chiếu [29 bảng sau khôi phục](sql/restore-036.sql) trên hai bản sao cùng mốc. Không ghi thử trên dữ liệu thật.
- [ ] Trên Vercel Preview, kiểm tra version.json khớp mã build và thử hai tài khoản vào chung phòng hội. Đối chiếu một lần trả tiền nhóm với lịch sử hai ví và một lượt tính mục tiêu. Thử mua xe, lưu ngoại hình, tải lại và đổi thiết bị.
- [ ] Lái 20 phút trên iPhone và Android cấu hình thấp. Xoay ngang dọc, chuyển ứng dụng, mở bản đồ, camera, đổi vùng, thử tiết kiệm pin, theo dõi nóng máy và bộ nhớ. Kiểm tra lại thoát phòng và mời hội sau khi mất kết nối.
- [ ] Chỉ đưa lên production sau khi xác nhận các bước trên. Nếu giao diện lỗi, quay về deployment ổn định trước đó, giữ bảng hội và lịch sử. Nếu lệch tiền, dừng ghi và đối chiếu sổ cái trước khi phục hồi.
