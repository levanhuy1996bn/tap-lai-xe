# Bản 54 · Tối ưu kỹ thuật

Không cần SQL hay biến môi trường mới. Khi phát hành, giữ tệp worker do Vite tạo trong cùng bản build với giao diện.

- **42.7** Khi mất WebGL, game dừng vẽ và hiển thị trạng thái khôi phục. Nếu sau 8 giây trình duyệt vẫn chưa khôi phục, game tạo canvas mới và giữ phiên lái.
- **42.8** Web Worker sắp xếp các giao lộ và điểm dừng theo hai chiều. Trong lúc chờ hoặc khi trình duyệt chặn worker, game vẫn duyệt danh sách gốc.
- **42.9** Gói vị trí phát cho đoàn xe làm tròn tọa độ tới centimét, bỏ trường phanh khi nhả và bỏ dữ liệu đi bộ khi đang lái. Dữ liệu lưu trên máy chủ giữ độ chính xác cũ.
- **42.10** Bật hiển thị FPS để xem các thuộc tính data trên bộ đếm. P95 và khung lâu nhất tính trên tối đa 240 khung gần nhất. Số khung trên 50 ms cộng dồn trong phiên. simulationMs và drawMs là thời gian CPU cao nhất mỗi kỳ báo cáo, tính bằng ms. GPU có thể hoàn tất lệnh vẽ sau đó.

## 42.6 · Đo WebGL trên Chrome

Chạy từ thư mục gốc trên máy đã cài Chrome và các gói của dự án.

```sh
source "$HOME/.bash_profile"
CHROME_CHANNEL=chrome node tests/integration/webgl-soak.mjs
CHROME_CHANNEL=chrome MINUTES=0 RESTORE=auto node tests/integration/webgl-soak.mjs
CHROME_CHANNEL=chrome MINUTES=0 RESTORE=timeout node tests/integration/webgl-soak.mjs
```

Lệnh đầu chạy 30 phút. Đặt MINUTES=60 để chạy một giờ. Hai lệnh sau chủ động làm mất WebGL, lần lượt yêu cầu trình duyệt khôi phục và để game tự dựng lại. Cả hai kiểm tra phiên lái và số khung tăng sau khi màn hình tải biến mất.

Bài đo mở Giải đua cá nhân với VF 3 ở kích thước 844 × 390, đồ họa thấp, tiết kiệm pin, xe đứng yên. Mỗi 30 giây bài đo kiểm tra tab còn hiển thị, số khung tăng và không có ngoại lệ trang. Heap là bộ nhớ JavaScript. textures và geometries đếm tài nguyên Three.js. Trên máy Apple Silicon hỗ trợ ioreg, systemGpuBytes ghi bộ nhớ dùng chung của GPU toàn hệ thống, bao gồm ứng dụng khác.

## Kết quả ngày 18/12/2026

Chrome dùng ANGLE Metal trên Apple M4. Trong 1.800 giây, 61 mẫu đều hiển thị và số khung tăng. Tổng cộng 55.755 khung, trung bình 31,0 FPS. Có 1.242 khung trên 50 ms (2,23%). Sau mẫu khởi động, FPS tại các mốc là 30–32, P95 là 49–50 ms. Heap JavaScript dao động 156,5–210,0 MB và kết thúc ở 184,7 MB. Three.js ghi nhận 149–270 texture và 531–545 đối tượng hình học.

Từ phút 15 đến phút 30, 31 mẫu ioreg đo riêng bên ngoài trình duyệt ghi nhận GPU toàn máy dùng 1,25–2,13 GiB. Có chạy thêm hai bài khôi phục Chrome trong khoảng này. Chưa thể kết luận về rò rỉ bộ nhớ GPU riêng của game hay hiệu năng khi lái qua nhiều vùng trên điện thoại.
