# Phase 79 · Nhà máy gạo Đồng Nam

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

Mở **Điện thoại → Nhà máy → Ca làm**. Chọn **Chỉ đường** để đến cổng, ruộng, chợ, ga hoặc bãi cảng. Trên bản đồ, nhà máy nằm trong nhóm Nông trại Đồng Nam.

Cổng, trạm cân, kho, dây chuyền, bãi chờ và cửa xuất

## 79.1–79.3 · Sơ đồ và định mức

Từ ruộng Đồng Nam, chuyển lúa loại A đã đóng gói, còn hạn và chưa giữ cho đơn khác vào nhà máy. Đường nhánh ở z = 540 đi từ x = 1612 đến 1679. Xe tải đi giữa sân, xe nâng theo dải vàng cạnh kho, người đi bộ theo lối xanh phía nam. Chợ ở z = 670, quầy gạo bên đông đường. Gạo có thể đi thẳng tới quầy, trung chuyển bằng tàu hàng hoặc ra cảng Hải Minh đi Vịnh Ngọc.

| Định mức | Mẻ nhỏ | Mẻ lớn |
| --- | ---: | ---: |
| Lúa đầu vào | 6 kg | 12 kg |
| Gạo thành phẩm | 5 kg | 10 kg |
| Cám tách ra | 1 kg | 2 kg |
| Bao bì 500 g, mỗi túi 25 ₫ | 10 túi | 20 túi |
| Điện, mỗi kWh 50 ₫ | 2 kWh | 4 kWh |
| Thời gian tiêu chuẩn | 12 giây | 24 giây |
| Pallet 2,5 kg | 2 | 4 |

Phiếu dự toán tính đủ giá lúa, kể cả phần tách thành cám. Mỗi phần 3 kg lúa tạo một pallet 5 túi. Sổ lưu nguồn DN theo số lô Đồng Nam hoặc HTX theo lần nhập. Mã CT dùng chung hàm tạo mã với Phase 69.5. Mã gốc của mẻ là UUID, từng kiện có số P trong container.

## 79.4–79.6 · Thu mua, vận hành và kiểm phẩm

- Chủ xưởng tự làm mẻ nhỏ hoặc thuê Mai với lương 500 ₫ để tăng công suất. Khi làm thuê, xưởng cấp vốn, chỉ dùng lúa mua ngoài và trả người chơi 1.000 ₫ khi ký nhận.
- Đặt từng phần 3 hoặc 6 kg, đối chiếu cân và nhập đúng số kg. Trả lô ẩm, sai loại hoặc quá hạn. Lúa nhà chuyển nội bộ giá 400 ₫/kg, giảm tồn kho ruộng và ghi thu cho trang trại, ghi chi cho xưởng. Ví không bị trừ lần hai.
- Tốc độ nhanh rút thời gian còn 60%. Bảo trì trước khi chạy tốn 200 ₫. Nếu bỏ qua, máy ngắt ở 50%. Dừng máy, hẹn sửa, chờ 5 giây, sửa hết 400 ₫ rồi chạy tiếp. Bàn giao ca bảo lưu thời gian đã chạy.
- Lấy mẫu sau khi chạy xong. Mẻ bị sự cố phải cách ly, xử lý lại 200 ₫ và lấy mẫu mới. Thu hồi trước niêm phong trả toàn bộ kiện về kiểm phẩm. Sau khi ký nhận, chọn **Thu hồi và hoàn tiền** trong ca hoặc trong **Sổ lô** với 12 lô gần nhất. Kiểm tra mã lô rồi xác nhận. Biên nhận sau tải lại ghi giờ, số tiền và nguồn nguyên liệu.
- Xưởng hoàn toàn bộ giá bán cho bên mua mô phỏng. Chủ xưởng chi từ ví và giảm lợi nhuận, giữ nguyên phí vận chuyển và phạt. Với ca làm thuê, xưởng chi trả và giữ nguyên tiền công. Lô nội địa rời kệ, lô biển không trừ tồn nội địa. Hàng đã cách ly ở phiên bản cũ được hoàn tiền riêng, không cách ly hai lần. Ví thiếu tiền thì toàn bộ giao dịch bị từ chối.
- Đợt 4 ngày 23/12/2026, Chrome thử lô giao bằng xe tải và tàu hàng. Sau chốt ca và hoàn 5.600 ₫, ví từ 20.050 ₫ còn 14.450 ₫, xưởng lỗ 4.400 ₫, 5 kg vào kho cách ly. Tải lại vẫn còn biên nhận và không thể hoàn lần hai. Node và PGlite kiểm tra thêm lô xuất biển, tiền công, ví thiếu và hồ sơ cũ.

## 79.7–79.9 · Kho và điều phối

1. Nâng từng pallet, tiến tới kệ, nhập mã A hoặc B, hạ xuống. Nâng lại và đưa tới cửa xuất, nhập X. Niêm phong chỉ mở khi đủ kiện.
2. Chọn giờ bốc ngay hoặc sau 15 giây. Có thể chọn dỡ muộn thêm 15 giây. Khung bốc 20 giây. Tại điểm trung chuyển có thể ký nhận hoặc đổi xe tải sang tàu hàng hay tàu biển. Cước lần lượt là 450, 300 và 600 ₫. Trễ mỗi khung bị phạt 300 ₫.
3. Xe nâng điều khiển theo vị trí trên điện thoại và cập nhật mô hình trong sân. Xe tải và tàu đường sắt được điều phối theo thời gian. Với tàu biển, tới Hải Minh và hoàn thành ca hàng Phase 69.5 đúng container trong hàng đợi. Tiền công cảng tách khỏi tiền công nhà máy.
4. Ký nhận để cập nhật quầy gạo hoặc biên nhận cảng. Quầy trưng bày tối đa 30 túi, biển ghi toàn bộ tồn kho. Chốt ca để lưu sổ lô. Giữ 12 mẻ gần nhất cùng tổng lãi chủ xưởng, công làm thuê và tồn kho.

## 79.10 · Kiểm tra ngày 23/12/2026

- Chrome tại http://localhost:5173/ qua `node tests/integration/mill79.mjs`. Dùng hồ sơ khách riêng, tạo lô thật bằng logic Phase 78, đặt vị trí và góc quan sát thử nghiệm, tua đồng hồ. Sau khi thu hoạch, ví có 17.650 ₫ và kho có 12 kg lúa. Nhập 3 kg nhà và 3 kg HTX, còn 9 kg. Đã thử tải lại khi bàn giao, quá nhiệt, sửa máy, cách ly, thiếu kiện, đổi xe sang tàu hàng và phạt trễ. Quầy hiện 10 túi, tổng 5 kg. Ví cuối 20.050 ₫.
- Mẻ thử thu 5.600 ₫. Chi 2.400 ₫ nguyên liệu, 350 ₫ điện và túi, 600 ₫ sửa và xử lý, 750 ₫ cước, 300 ₫ phạt. Lãi xưởng 1.200 ₫. Ví tăng 2.400 ₫ vì 1.200 ₫ tiền lúa nhà là chuyển nội bộ.
- Node kiểm tra hình học đường vào, ba lối di chuyển, quầy, lô quá hạn, tách gộp, thu hồi, ca làm thuê và giao biển. PGlite chạy lặp migration, thử quyền ký nhận, số dư, tiền công và toàn bộ thao tác cảng. Chưa thử trên Supabase thật.
- Tài khoản cần [0118](../../supabase/migrations/202612230118_factory.sql) sau 0117. Hoàn tiền cần [0124](../../supabase/migrations/202612230124_factory_refunds.sql) trên máy chủ. Đã chạy lặp hai lần bằng PGlite. Kiểm tra dòng cuối trả về found bằng true.
