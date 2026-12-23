# Phase 88 · 23/12/2026

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

Trong Hành trình của tôi, mở **Điện thoại → Thời tiết** để xem dự báo 7 ngày, tua theo giờ hoặc chọn nhanh mùa. **Theo giờ game** xóa độ lệch lịch. Tua thời tiết giữ nguyên giờ nhiệm vụ, sự kiện và vị trí mặt trời. Chế độ chọn tay thay thời tiết hiện tại, dự báo vẫn theo lịch tự động. Lịch cá nhân lưu trên trình duyệt theo hồ sơ. Chủ phòng chọn Theo mùa để dùng giờ bắt đầu chung, thời tiết phụ thuộc vùng của từng người chơi. Phòng chung dùng tuyết vùng lạnh.

Bốn mùa bên Hồ Sen

Điện thoại · Video cây ven hồ · Video toàn hồ và NPC · [366 mốc](days.json)

## Lịch mô phỏng

Xác suất cơ sở mỗi ngày trong game, không phải dự báo ngoài đời. Sương tính riêng lúc sáng sớm. Mưa được xét nếu ngày đó không có tuyết. Mây còn tăng trước các đợt mưa, tuyết.

| Mùa | Mưa | Nhiều mây | Sương | Tuyết vùng lạnh |
|---|---:|---:|---:|---:|
| Xuân, tháng 3–5 |39%|24%|37%|0%|
| Hạ, tháng 6–8 |51%|14%|8%|0%|
| Thu, tháng 9–11 |26%|19%|24%|0%|
| Đông, tháng 12–2 |18%|26%|32%|46%|

Ven biển nhân xác suất mưa với 1,18. Vùng khô nhân mưa với 0,22 và sương với 0,25. Vùng cao nhân sương với 1,9. Mưa hè bắt đầu khoảng 11–16h, các mùa còn lại 4–12h. Hai đợt cách nhau 1,6 giờ tạnh. Đường khô dần trong khoảng 3 giờ, tuyết tan trong khoảng 10 giờ sau đợt cuối.

## Kiểm tra Chrome trên Apple M4

So [mốc 83.1](../phase-83/metrics.json) → [lần đo 88](metrics.json). Bản build có điểm đo, 1280 × 720, chất lượng thường, cùng góc máy lúc 12h, mỗi mẫu 6 giây. RAM là tổng RSS các tiến trình Chrome thử nghiệm, có thể đếm trùng vùng nhớ dùng chung. Thời gian tải đến lúc cảnh sẵn sàng. Mỗi góc đo một lần, có cả thay đổi từ các phase trung gian. Hải Minh dùng cảnh cảng riêng. Số đo lấy trước khi quay video và trước tinh chỉnh cuối về sương và vùng che hạt trong cabin.

| Góc | FPS | P95 ms | RSS MiB | Tải ms |
|---|---:|---:|---:|---:|
| Bắc Thành |60 → 60,01|17,6 → 18,9|990 → 1067|2811 → 3599|
| Hồ Sen |60 → 60,01|17,6 → 18,1|1024 → 1081|2611 → 2677|
| Góc mẫu |60,01 → 60|17,6 → 17,4|1273 → 1051|2512 → 2670|
| Hải Minh |60 → 60|17,5 → 17,5|759 → 767|319 → 338|

- Chrome tại http://localhost:5173/ đã mở điện thoại, chuyển đông → xuân, bật tuyết toàn bản đồ, xem dự báo, tải lại lúc mưa và lúc tuyết đang tan còn khoảng 70%. Không ghi nhận lỗi shader trong các lượt này.
- Hai video tua từ 01/03/2026 đến 01/03/2027, mỗi ngày lấy một mốc 13h theo lịch thời tiết, giữ ánh sáng trưa. Hồ Sen có 192 mốc nắng, 85 nhiều mây, 55 mưa, 34 tuyết. Kiểm tra theo giờ trong bộ test bao gồm sương. Video không đo thời lượng tự nhiên của từng trận mưa.
- Kiểm thử logic che hạt trong nhà, khoang xe, hầm và trên cao. Xem kết quả kiểm tra trực quan bổ sung bên dưới. Tuyết phủ áp dụng cho các vật liệu đã nối hiệu ứng.
- PGlite chạy migration 0109 hai lần, thử chủ phòng bật Theo mùa, khách nhận chung giờ và bị từ chối đổi thời tiết. [Đợt 2](../kiem-thu-may-chu-67-88.md) đã xác nhận chủ đoàn và khách đồng bộ season trên Supabase thật.

Chạy lại với Vite ở cổng 5173 và Chrome đã cài.

```sh
source "$HOME/.bash_profile"
npm test
npm run test:db
npm run build
node tests/integration/weather-phone.mjs
node tests/integration/scenery-baseline.mjs --annual
node tests/integration/scenery-baseline.mjs --annual --grove --reuse
```

## Kiểm tra bổ sung ngày 23/12/2026

Bắc Thành mở mô-đun hành trình song song với khôi phục tài khoản, nạp 9 ô gần trước và bổ sung 40 ô xa theo khoảng cách. Bản build Chrome M4, cùng góc Bắc Thành, ba ngữ cảnh mới mỗi lần chạy. Lệnh đo là `node tests/integration/scenery-baseline.mjs --annual --bac`.

| Thời gian sẵn sàng (ms) | Lần 1 | Lần 2 | Lần 3 | Trung vị |
|---|---:|---:|---:|---:|
| Trước |2950|2685|2648|2685|
| Sau |2954|2606|2593|2606|

Trung vị giảm 79 ms (2,9%). Lượt đầu tăng 4 ms. Mốc đo khi đã có ít nhất ba khung hình và màn chờ biến mất, không đợi mọi ô xa nạp xong. Mốc 3599 ms trước đây là một lượt riêng.

Chrome tại localhost:5173 với `node tests/integration/cover88.mjs` đã ghi [22 mẫu](cover/checks.json). Thử cả mưa lẫn tuyết ở năm điểm trên đường và ba độ cao theo hành trình của hai vai bay. Kiểm tra vị trí hạt trong bộ đệm WebGL, trạng thái hiển thị, ảnh và độ mờ. Cảnh bay dùng thành phần thật với thời điểm đặt sẵn. Tuyết bay lấy từ lựa chọn tuyết cá nhân khi chuyến không bắt buộc mưa.

| Cảnh | Mưa | Tuyết |
|---|---|---|
| Mái trạm xăng | Ảnh | Ảnh |
| Cabin Xforce | Ảnh | Ảnh |
| Trong hầm Hải Vân | Ảnh | Ảnh |
| Cách cửa hầm 5 m | Ảnh | Ảnh |
| Hành khách bay cao | Ảnh | Ảnh |
| Phi công bay cao | Ảnh | Ảnh |

Không phát hiện hạt lọt vào vùng kiểm tra. Ở cửa hầm vẫn thấy hạt bên ngoài. Độ mờ hạt bay từ 0,55 xuống 0 rồi về 0,55. Đây là các cảnh mẫu, chưa bao quát mọi công trình hoặc kiểu xe.

`node tests/integration/room88.mjs` chạy hai ngữ cảnh Chrome độc lập với cùng thời điểm bắt đầu phòng mô phỏng, khác đồng hồ xe và tùy chọn tuyết. Cả hai trả cùng giờ và tuyết vùng cao. Chưa xác minh máy chủ thật.
