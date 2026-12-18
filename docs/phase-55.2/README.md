# Phase 55.2 · Rừng và địa hình

Cùng một điểm trên đường rừng ở Đèo Mây, cách đầu nhánh thứ ba 135 m. [Ảnh trước khi sửa](before.png) và [ảnh sau khi sửa](forest.png).

![Rừng hỗn hợp và bụi cây bên đường](forest.png)

Thông có năm tầng tán. Cây lá rộng mọc theo cụm xen với thông. Tre, bụi thấp và cỏ chỉ hiện trong chín ô địa hình gần người lái, mỗi ô rộng 32 m. Vị trí cây lặp lại theo mã bản đồ và tọa độ ô. Màu nền ở Đèo Mây thay đổi theo cùng quy luật với mật độ bụi cây.

![Cỏ và đá dọc vách đèo](summit.png)

Cỏ bám theo các đỉnh lưới của sườn đèo. Đá ven vách có thêm các khối nhỏ. Các chi tiết này dùng chung lượt vẽ với đoạn địa hình dài 100 m và được ẩn khi tâm đoạn cách vị trí cập nhật từ 151 m. Đồ họa Thấp và chế độ giảm chi tiết giữ cây đơn giản. Không sửa tim đường, độ cao vật lý hoặc vùng va chạm.

## Đo Chrome cục bộ ngày 18/12/2026

Dùng `tools/pass-profile.mjs` trên Apple M4, Chrome giả lập màn hình cảm ứng 844 × 390, DPR 2, giảm tốc CPU hai lần. Đặt `PASS_QUALITY=high` để đo mức Cao. Khi đặt `PASS_QUALITY=low`, công cụ bật tiết kiệm pin với mục tiêu 24 FPS. Mỗi điểm lấy mẫu 20 khung có lệnh vẽ. Số đo GPU là trung vị thời gian truy vấn lệnh vẽ WebGL. Đây là mẫu ngắn, chưa phản ánh hiệu năng trên điện thoại thật.

| Mức Cao | Tam giác trước → sau | Lượt vẽ trước → sau | FPS trước → sau | GPU sau |
|---|---:|---:|---:|---:|
| Xuất phát | 150.735 → 160.377 | 296 → 296 | 58,8 → 57,3 | 2,12 ms |
| Cầu | 136.818 → 149.657 | 270 → 276 | 61,3 → 61,8 | 2,40 ms |
| Rừng | 146.983 → 171.572 | 265 → 271 | 61,6 → 60,8 | 2,56 ms |
| Đỉnh đèo | 134.547 → 144.189 | 279 → 279 | 60,3 → 59,4 | 1,86 ms |

Ở đoạn rừng, số tam giác tăng 16,7%, bộ đệm JS tăng từ 65,77 lên 66,94 MiB. [Mức Thấp](low.png) có 111.583 tam giác, 197 lượt vẽ và 24,8 FPS tại đây. Không mất ngữ cảnh WebGL ở bốn điểm. Bảng dùng lượt đo riêng. Khi chạy đồng thời bộ kiểm thử, đoạn rừng đạt 48,4 FPS ở mức Cao.
