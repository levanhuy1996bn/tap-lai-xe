# Hành trình của tôi · 18/12/2026

## Tìm và sử dụng trạm

Nhấn **M** để mở bản đồ. Đưa chuột vào vùng bản đồ rồi cuộn để đổi tỷ lệ từ **0,5× đến 4×**. Chọn biểu tượng định vị để quay về xe. Tìm ký hiệu ⚡ Xăng & sạc.

![Trạm trong thành phố](tram.png)

Lái vào sân, dừng hẳn bên trụ rồi chọn **Bơm xăng**. Có thể chọn 1, 5, 10 lít, nhập số lít lẻ hoặc đổ đầy. Bấm hủy trước khi thanh toán để giữ nguyên tiền và nhiên liệu. Trong Nghề nghiệp, 5 lít × 18.000 đồng = 90.000 đồng. Khám phá một mình vẫn miễn phí. Xe điện dùng pin.

![Xforce sau khi bơm 5 lít](bom.png)

## Thiết kế và dữ liệu

- Sân 22 × 11,2 m, hai đảo bơm, mái che, vòi, bình chữa cháy và biển giá. Bố cục tham khảo [tài liệu cửa hàng xăng dầu Petrolimex, trang 8](https://fs.petrolimex.com.vn/Downloads/69101F1F5C544E138EBD26CB2D19E5A7/1/QuyChuanTkCHXD.pdf#page=8). Dùng chung hình học giữa các trạm.
- Bình Xforce 42 lít theo [Mitsubishi Motors Việt Nam](https://www.mitsubishi-motors.com.vn/new-xforce). Các dung tích còn lại là [thông số trò chơi](../../src/game/fuel.js). Đơn giá cố định trong game. Số tiền theo ml nguyên, dữ liệu cũ vẫn lưu phần trăm.
- Trước khi phát hành cần áp dụng [migration 065](../../supabase/migrations/202612180065_fuel.sql) sau 064 và phát hành đồng bộ giao diện mới vì giao dịch xăng có thêm số ml.
- Thử trình duyệt bằng `CHROME_CHANNEL=chrome node tests/integration/fuel.mjs`. Kịch bản đặt xe tại trạm đầu, thử hai giới hạn cuộn, nhập quá dung tích, hủy và bơm 5 lít.
- Ảnh [Open Graph](https://ogp.me/) dùng ảnh chụp game. Chạy `CHROME_CHANNEL=chrome node tools/social-cards.mjs` để dựng lại JPEG 1200 × 630 trong public/og trước khi build. Các trang con của cùng một chế độ dùng chung thẻ của chế độ đó.
