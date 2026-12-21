# Dự lễ tại 10 giáo xứ · Phase 60.10

## Cách đo

Chrome trên máy tính, khung hình ngang 844 × 390, cấu hình đồ họa thấp, tắt tự đổi độ phân giải. Nhân vật ngồi nghe giảng, xe đỗ cách cửa 14 m theo trục X và −31 m theo trục Z. Sau khi khung hình ổn định, lấy số lượt vẽ và tam giác từ WebGLRenderer, tính FPS trung bình theo thời gian giữa khung hình đầu và cuối.

Kết quả chỉ phản ánh cảnh ngồi nghe giảng sau khi tải, không đo thời gian ban đầu khi đến giáo xứ, lúc cửa mở hoặc khi chụp ảnh. Đây là phép đo trên máy tính, chưa xác nhận hiệu năng hay nhiệt độ trên điện thoại thật.

## Kết quả

Đo 8 giây tại Ánh Sao, trước và sau đều đạt 60 FPS. Lượt vẽ trung bình mỗi khung hình giảm từ 338 xuống 56, tam giác từ 461.847 xuống 101.184. Bảng dưới là lượt kiểm tra riêng trong 2,5 giây mỗi nơi.

| Giáo xứ | FPS | Lượt vẽ mỗi khung hình | Tam giác mỗi khung hình |
|---|---:|---:|---:|
| Ánh Sao | 60 | 56 | 101184 |
| An Bình | 60 | 56 | 87492 |
| Thiên Ân | 59.2 | 56 | 77299 |
| Đức Bà | 60 | 56 | 95391 |
| Thánh Giuse | 60 | 56 | 87028 |
| Fatima | 60 | 56 | 108356 |
| La Vang | 60 | 56 | 85647 |
| Mân Côi | 60 | 56 | 110355 |
| Thánh Phêrô | 60 | 56 | 109232 |
| Chúa Kitô Vua | 60 | 56 | 121002 |

## Thay đổi

- Khi cả người và camera ở trong thánh đường đóng cửa, tạm ẩn cảnh ngoài trời, xe đỗ và ngừng cập nhật các hoạt ảnh sân vườn, trường học, cửa hàng. Khi cửa mở, camera ra ngoài hoặc chuyển sang chế độ chụp ảnh, khôi phục cảnh đầy đủ.
- Cấu hình thấp giảm số mặt trên mô hình giáo dân và cập nhật chuyển động nhóm gần tối đa khoảng 30 lần mỗi giây. Camera và nhân vật người chơi vẫn theo từng khung hình.
- Camera chuyển êm từ hàng ghế qua lối giữa tới góc nghiêng ở cung thánh. Giáo dân có nhịp thở, chớp mắt và tốc độ quỳ khác nhau. Linh mục xoay người, bước và đưa tay khi trao lễ.
- Tải trước đoạn giảng theo đúng thứ tự của từng buổi lễ. Âm thanh chuyển nhẹ ở đầu và cuối đoạn, vị trí nghe theo người chơi lên rước lễ, khẩu hình theo cường độ giọng nói.

| Nghe giảng | Quỳ cầu nguyện |
|---|---|
| **Hiệp lễ** | **Trở về chỗ** |

## Chạy lại phép đo

```sh
source "$HOME/.bash_profile"
CHROME_CHANNEL=chrome node tests/integration/mass-performance.mjs
ALL_CHURCHES=1 CHROME_CHANNEL=chrome node tests/integration/mass-performance.mjs
```
