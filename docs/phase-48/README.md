# Phase 48 · Ánh sáng và chuyển động trên Đèo Mây

Ảnh chụp trực tiếp từ game ngày 18/12/2026. Vào **Khám phá → Ngoại thành · Đèo Mây**, chọn đồ họa Cao, đổi giờ và thời tiết trong lúc lái. Để thấy bụi, chạy trên đường đất khô trên 11 km/h với góc nhìn sau xe và bật chuyển động.

## Bình minh và hoàng hôn

Ánh sáng buổi sáng thiên vàng đào, cuối ngày thiên cam đỏ. Viền mây, sương xa và màu ánh sáng môi trường thay đổi theo hướng mặt trời. Ngọn thông dao động theo gió chung với cờ, chân cây và đá đứng yên.

![Bình minh trên đèo](dawn48.png)

![Hoàng hôn nhìn về phía tây](sun48.png)

## Đường đất và mưa

Hai vệt bánh bám theo cao độ từng mép lốp. Vệt mờ dần sau 12 giây và mất sau 24 giây hoặc khi bộ đệm quay vòng. Bụi tỏa theo tốc độ. Khi trời mưa, hơi nước thay cho bụi và mặt đường nhựa phản chiếu ánh trời, đèn và bóng xe giản lược.

![Bụi và dấu lốp ở bãi tránh chân đèo](dust48.png)

![Mưa trước cầu](rain48.png)

## Vật liệu xe

Sơn và kính có độ phản xạ riêng. Xe chuyên dụng dùng mã vật liệu theo đỉnh để phân biệt kính, thép và sơn trong cùng một khối hình học.

![Xe cứu hộ dưới nắng chiều](towsun48.png)

## Kiểm tra hiệu năng

Đếm lệnh WebGL2 và tam giác trong Chrome ở điểm xuất phát Đèo Mây, Xforce đứng yên, cửa sổ 1000 × 600. Sáu khung cuối mỗi lần đo cho cùng kết quả.

| Cấu hình | Lượt vẽ mỗi khung | Tam giác mỗi khung |
|---|---:|---:|
| Cao trước khi sửa | 295 | 172.232 |
| Cao sau khi sửa | 295 | 172.232 |
| Thấp, tiết kiệm pin sau khi sửa | 190 | 104.483 |

- Bụi, hơi nước và khí xả dùng chung 24 hạt, mỗi hạt từ 80 xuống 2 tam giác. Mức thấp tắt hiệu ứng hạt và phản chiếu trên nhựa.
- Vệt bánh dùng tối đa 112 cặp đoạn, 448 tam giác và một lượt vẽ khi có dấu. Không nối dấu qua dịch chuyển xa, xuống xe hoặc đổi nền đường.
- Gió chạy trên GPU. Phản chiếu dùng hướng nhìn và mặt phẳng đuôi xe, không dựng lại cảnh. Hình phản chiếu không khớp hoàn toàn với từng mẫu xe.
- Kịch bản thử đặt xe ở các vị trí chụp và mô phỏng chạy trên đất. Số lượt vẽ tại điểm xuất phát chưa cho biết FPS khi lái hoặc chi phí shader trên điện thoại thật.
