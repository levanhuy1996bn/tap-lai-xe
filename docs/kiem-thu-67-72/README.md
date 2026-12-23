# Đợt 1 · Kiểm thử Chrome từ Phase 67 đến 72

> Đợt 5 · Đã bỏ ảnh và phim thử. Các mô tả cảnh và kết quả bên dưới dùng để đối chiếu khi chạy lại.

Ngày 23/12/2026, Google Chrome 159.0.8154.113 qua Playwright trên http://localhost:5173/. Mỗi kịch bản dùng hồ sơ thử riêng. Tổng hợp từ các lượt chạy và chạy lại sau sửa. Thư mục [tests/integration](../../tests/integration/) chứa các tệp .mjs dưới đây.

| Phase | Kịch bản | Nội dung đã kiểm tra |
|---|---|---|
| 67.6 | mall-ops, ben-ngoc-shift | Giờ cao điểm, đóng cửa giữa ca, thuê quầy. Bảo vệ Bến Ngọc làm xong bước đầu, gửi và nhận hành lý, về Bắc Thành, quay lại, tải lại, nhận đúng 15.000 đ một lần. Quyết toán |
| 68.3–68.5 | skipper, river-bus, deck-duty | Hai lượt đò với 10 hành khách, chuyển tuyến S01, phà và tàu hàng, bàn giao |
| 69.1 | hai-minh-city, semi | Hành trình qua Bến Gió, Bến Ngọc, camera cảng, luồng tàu, xe đầu kéo |
| 69.2–69.4 | harbor-helm, captain, bay-trip | Tàu máy nhỏ, tàu khách, các góc nhìn, ba hợp đồng P1/E2/Y3 tới bước bàn giao, cabin, boong, đảo và vé về |
| 69.5–69.6 | sea-freight | Điều khiển cẩu, cảnh báo thao tác sai, lưu và tiếp tục, chuyển luồng sâu, ký nhận |
| 70.1–70.3 | airfields, flight-school | Nhà ga, sân đỗ, băng chuyền, điều khiển tay và vòng bay trợ lái có gió ngang |
| 70.4–70.7 | pilot, air-passenger, air-ops | Chuyến TX246, bay lại, cửa sổ TX247, tải lại giữa chuyến, trễ chuyến, hành lý muộn, chuyến về, tiếp viên, thủ tục, sân đỗ và phi công hàng hóa |
| 71.1–71.2, 71.4 | deck-lab, carrier-tour, carrier-flight | Thang nâng và 10 máy bay, ba ảnh JPEG khi tham quan, hạ cánh khi tàu đổi hướng, trở về Hải Minh |
| 72.1, 72.3 | itinerary, trip-schedule | Lọc ngân sách và lưu lịch, album, chỉ đường, đổi giờ, hoàn vé, nghỉ giữa đường và quầy vé về |

## Lỗi đã xử lý

- Quầy vé có thể lấy điểm xuất phát số 0 khi vị trí nhân vật chưa sẵn sàng ở Hải Minh. Nếu vé về cũng tới điểm 0, hàm tính giá báo Invalid route. Nay quầy dùng điểm xuất phát Hải Minh từ hồ sơ khi đã đến, vẫn kiểm tra vị trí thực khi lên xe. Kiểm tra thêm hai trường đi và đến cùng số dư 8.000 đ.
- Màu chữ phụ của phố biển áp vào cả hộp thoại điều hành trung tâm thương mại có nền sáng. Thu hẹp quy tắc màu cho mô tả trực tiếp của phố biển. Đã kiểm tra màu tính toán và ảnh quyết toán ca bảo vệ.
- Bài thử hành khách từng tải lại khi lệnh cài dây an toàn chưa ghi xong. Nay đợi trạng thái flight trong hồ sơ khách trước khi tải lại. Giữ kiểm tra hành lý, tiền và lỗi JavaScript.

## Điều kiện đo

Khi bật 10 máy bay và gió 16 m/s, bảng đo của cảnh boong ghi 60 FPS, 51 lệnh vẽ, 21.660 tam giác, sai lệch hiển thị 0,000 mm. Tại bảng điều hành trung tâm, P95 là 18 ms ở cả hai mẫu ngắn 45 khung hình, hàng chờ 18 và 48 khách đều giữ 54 phần tử con. Đây là số đo từng cảnh, không đại diện toàn bộ game.

Một số bài đi từ màn hình nghề nghiệp, các bài khác mở trực tiếp cảnh thử trên cùng Vite. Có dùng vị trí dựng sẵn, tua thời gian, tăng tốc mô phỏng bay và khung nhìn điện thoại. Không dùng tài khoản Supabase thật hoặc điện thoại vật lý. Không đo lại 72.4.

## Chạy lại

Giữ Vite tại cổng 5173 và chạy từ thư mục dự án. Bỏ tên kịch bản để chạy cả bộ. Nhật ký nằm trong test-results/chrome67-72.

```sh
source "$HOME/.bash_profile"
node tests/integration/chrome67-72.mjs
CHROME_WORKERS=1 node tests/integration/chrome67-72.mjs trip-schedule air-passenger ben-ngoc-shift
```

Lượt Bến Ngọc trước kết thúc với mã 0. Lượt bổ sung đã qua mọi kiểm tra và in “Bến Ngọc OK”, sau đó phải ngắt thủ công khi đóng Chrome.
