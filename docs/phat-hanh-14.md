# Việt Nam Life 14.0.0 · 24/12/2026

Bản ứng viên. Chưa triển khai production. Bằng chứng chi tiết theo đợt trong [TIEN-DO.md](../TIEN-DO.md).

## Lỗi đã sửa ở đợt 35

| Lỗi | Ảnh hưởng | Kiểm tra |
|---|---|---|
| Bản lưu khách hỏng làm kẹt ở màn báo lỗi | Không vào được game | save-upgrade, save-recovery |
| Xe hoặc công việc đã gỡ khỏi game còn trong bản lưu | Màn hình không mở được | save-upgrade, save-recovery |
| Bản lưu đời đầu thiếu history hoặc homes | Sập giao diện, có thể sập khi mở ngân hàng, nhà đất | save-upgrade, save-recovery |
| Bảng FPS đè bản đồ khi đi bộ trên màn cảm ứng | Che thông tin | beta-mobile |
| Bản đồ đè nút đèn cảnh báo ở 812 × 300, bố cục tay trái | Khó bấm nút | beta-mobile |

## Giới hạn đã biết

- Gói `dat` khoảng 2,37 MB trước nén, 880 kB gzip. Ảnh hưởng tải lần đầu trên mạng chậm.
- Vé tàu đảo chỉ lưu trong trình duyệt, chưa đồng bộ giữa các thiết bị.
- Phiên khách hỏng được giữ lại trên máy nhưng chưa có giao diện để mở lại bản sao.
- Chưa có số đo trên điện thoại thật, chưa thử giao lái trên hai thiết bị vật lý.

## Tiêu chí phát hành

- [x] npm test đạt 1.471/1.471
- [x] test:db đạt, áp dụng tới 0128 trên PGlite
- [x] Bộ nhớ ổn định qua mô phỏng 60 phút, ô địa hình được giải phóng
- [ ] `CHROME_CHANNEL=chrome npm run release:check` đạt trọn trên máy Mac
- [ ] `npm run test:perf` trên GPU thật. So với [đợt 28](../TIEN-DO.md) khoảng 60 FPS và P95 18–20 ms ở đồ họa thường. Mốc nb xuất hiện ba lần, số hình học không tăng dần
- [ ] Sao lưu Supabase theo [hướng dẫn vận hành](van-hanh.md) rồi chạy 0128. Mọi dòng của [kiểm tra 128 migration](kiem-tra-migrations.sql) trả về found = true
- [ ] Giao lái, mất mạng và phục hồi ghế bằng hai tài khoản trên hai thiết bị
- [ ] Lái 20 phút trên iPhone và Android cấu hình thấp, theo dõi nhiệt, xoay màn, chuyển ứng dụng
- [ ] Vercel Preview trả đúng mã build trong version.json trước khi lên production

## Phương án quay lui

1. Ghi lại mã deployment Vercel đang chạy và mốc sao lưu Supabase trước khi phát hành.
2. Lỗi giao diện thì quay về deployment trước. 0126–0128 thêm bảng vị trí, trạm nghỉ và hai thao tác giao lái, giữ các thao tác cũ. Không cần gỡ SQL. Nên thử trên Preview trước.
3. Nếu kiểm tra dịch chuyển của 0128 từ chối nhầm vị trí hợp lệ, tắt riêng `guard_checkpoint` trên `vdo_world_positions`. Ví và nhiệm vụ không phụ thuộc trigger này. Khi đó [kiểm tra migration](kiem-tra-migrations.sql) sẽ báo thiếu 0128.
4. Nếu lệch tiền, dừng ghi và đối chiếu sổ cái trước khi phục hồi.
5. Bản lưu khách đã nâng cấp vẫn dùng khóa `vdo:career:guest:1` và cùng định dạng, phiên bản web trước đọc được.
