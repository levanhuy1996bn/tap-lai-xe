# Phase 61.10 · Lễ đêm tại 10 giáo xứ

Chrome trên Mac, vùng vẽ 844 × 390, đồ họa thấp, tắt tự điều chỉnh, bật trang trí Giáng sinh. Nhân vật ngồi trong nhà thờ vào lễ 21 giờ ngày 24/12 với 12 giáo dân trong danh sách mô phỏng. Mỗi mẫu dài 2,5 giây sau 1,6 giây chờ. P95 là thời gian mà 95% khoảng cách giữa hai khung hình liên tiếp không vượt quá. Ảnh liên kết minh họa hang đá ngoài trời, số đo lấy ở ghế dự lễ.

Giảm 18.1% số tam giác trung bình mỗi khung hình. FPS sau tối ưu từ 59.2 đến 60, trước tối ưu khoảng 60. Số lượt vẽ tăng 3 mỗi khung hình. Kết quả trên máy tính chưa phản ánh hiệu năng kéo dài, RAM, nhiệt độ hay mức tiêu thụ pin trên điện thoại. Cần đo riêng trên Android và iPhone.

| Giáo xứ | Tam giác trước | Tam giác sau | Lượt vẽ sau | FPS sau | P95 (ms) |
|---|---:|---:|---:|---:|---:|
| anh-sao | 512500 | 418861 | 349 | 60 | 17.5 |
| an-binh | 502186 | 408662 | 292 | 59.6 | 17.7 |
| thien-an | 437817 | 375757 | 416 | 59.2 | 25.6 |
| duc-ba | 486289 | 392151 | 279 | 60 | 17.6 |
| thanh-giuse | 501770 | 397634 | 278 | 60 | 17.2 |
| fatima | 443778 | 371950 | 296 | 60 | 17.5 |
| la-vang | 462669 | 371361 | 272 | 60 | 17.6 |
| man-coi | 470581 | 397557 | 320 | 60 | 17.5 |
| thanh-phero | 441334 | 365202 | 292 | 60 | 17.5 |
| kito-vua | 523690 | 416922 | 296 | 60 | 18.5 |

## Đo lại

```sh
source "$HOME/.bash_profile"
ALL_CHURCHES=1 CHROME_CHANNEL=chrome node tests/integration/night-performance.mjs
CHROME_CHANNEL=chrome node tests/integration/night-grotto.mjs
```
