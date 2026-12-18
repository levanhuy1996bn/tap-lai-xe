# Nghiên cứu Strada · 18/12/2026

Phạm vi gồm bản Strada-main trong Downloads, [kho nguồn](https://github.com/Leonxlnx/Strada) và đối chiếu mã game hiện tại. Đây là phân tích tĩnh. Chưa đo FPS, nghe thử đối chứng hay nhập tài sản vào game.

## Điểm có thể áp dụng

| Hạng mục | Strada | Áp dụng vào Thế Giới Tài Xế |
|---|---|---|
| Nền tảng | Three.js 0.180.0, WebGL 2, Vite | Giữ Three.js 0.182.0 và React Three Fiber 9.8.2. Dùng lại Canvas hiện tại, không tạo renderer thứ hai. |
| Xe | Blender 5.2, Verona.blend, Cockpits.blend, Lampglass.blend. Thân xe, kính đèn và nội thất được dựng riêng. Dữ liệu chạy game dùng định dạng .car riêng. | Dựng thân vỏ có mép bo, hốc bánh, khe cửa và cụm đèn nhiều lớp. Xuất GLB cho game mình, đặt trục quay bánh và vô lăng riêng. Khớp kích thước thân, vị trí mắt lái, trục bánh và vùng va chạm hiện tại. |
| Vật liệu | src/light.js, glazing.js, lamp-glass.js và reflection-band.js xử lý ánh sáng, kính và phản xạ. | Thử môi trường phản chiếu dùng chung, lớp sơn bóng trên thân xe người chơi, kính và đèn có độ nhám khác nhau. Giảm phản xạ động trước khi giảm độ nét thân xe. |
| Hiệu năng | src/coach-lod.js loại mặt khuất trong phạm vi camera sau đã kiểm chứng. src/fidelity.js có 6 mức chất lượng. Địa hình nạp theo đoạn 80 m bằng worker. | Giữ hệ thống vùng hiện tại. Chỉ nạp xe chi tiết khi chọn lái hoặc mở showroom. Xe giao thông dùng bản nhẹ. Kiểm tra đủ 6 góc X và chuyển cảnh trước khi bỏ mặt khuất. |
| Âm thanh | src/sonic-power.js, engine.js, audio.js và sonic-*.js tổng hợp tiếng máy, đường, mưa, xe xung quanh. AudioWorklet có phương án dự phòng. | Giữ engineFrame trong src/game/engine-sound.js và đường trộn âm trong src/exam-audio.js. Chỉ thay nguồn tiếng máy của xe đang lái, giữ âm báo, còi, xi-nhan và âm thanh giao thông. |

Ba thân xe chính trong bảng coach-lod có 112.860, 121.302 và 120.296 tam giác. Góc sau phù hợp chỉ cần 78.671, 92.634 và 83.511. Các tệp 0–2.car chiếm khoảng 2,8–3,1 MiB mỗi tệp trên đĩa, bản lite khoảng 188–224 KiB. Đây không phải số đo bộ nhớ GPU hay mức tăng FPS. Các bảng mặt khuất phụ thuộc đúng thứ tự tam giác và camera của Strada, cần tạo lại nếu đổi mẫu xe.

## Vì sao nghe khác nhau

Corsa 6S dùng máy 6 xi-lanh đối đỉnh tăng áp kép, Falco R dùng V10 hút khí tự nhiên, Strale 82 dùng V6 tăng áp. Trong sonic-power.js, mỗi cấu hình có khoảng cách giữa các lần nổ trong 720 độ quay, biên độ từng xung, cộng hưởng đường ống và tham số turbo riêng. engineBank tạo sẵn đáp ứng âm học theo tần số lấy mẫu của thiết bị. Hai MP3 trong public/sound là nhạc. Game mình đã tính vòng tua và có bộ hài âm riêng từng xe qua PeriodicWave. Phần nên bổ sung là độ biến thiên từng xung và phản ứng với tải, nhả ga, sang số.

## Thứ tự thử nghiệm đề xuất

1. **Âm thanh BMW 330i.** Tạo bộ tổng hợp 4 xi-lanh riêng dùng RPM, ga, tải và trạng thái chuyển số hiện có. Tách tiếng hút, xả, turbo và lọc theo trong/ngoài cabin. Đưa xử lý theo mẫu vào AudioWorklet, không tạo đối tượng mỗi mẫu. Nếu không khởi tạo được hoặc ở chế độ tiết kiệm pin, dùng âm hiện tại. Giữ nguyên động lực học và độ nhạy lái.
2. **So sánh cùng âm lượng.** Thu hai bản ở ga-lăng-ti, tăng tốc, sang số, nhả ga, qua hầm và chuyển góc X. Kiểm tra tiếng nổ lách tách ngoài ý muốn, vỡ tiếng, trễ khi tua thay đổi, tắt tiếng khi dừng máy và giải phóng luồng khi đổi xe.
3. **Một xe chi tiết.** Gắn GLB thử vào src/vehicle-model.jsx, giữ xe hiện tại làm dự phòng. Kiểm tra showroom, sáu góc máy, gương, đổi màu và bánh xe khi đánh lái. Chỉ hiển thị nội thất đầy đủ khi cần.
4. **Đo trước khi nhân rộng.** Cùng tuyến, mật độ giao thông và thời tiết, đo thời gian khung hình trung vị và p95, số lệnh vẽ, tam giác, texture, thời gian tải và bộ nhớ sau nhiều lần đổi xe. Mục tiêu thử nghiệm là p95 dưới 16,7 ms trên máy đạt 60 FPS hoặc 33,3 ms trên điện thoại mục tiêu 30 FPS. So với bản gốc trên cùng thiết bị. Đo riêng âm thanh, riêng hình ảnh rồi bật cả hai.

## Nguồn và giấy phép

[README](https://github.com/Leonxlnx/Strada#license) ghi mã, tài sản gốc, bộ tạo và cảnh Blender theo [MIT](https://github.com/Leonxlnx/Strada/blob/main/LICENSE). Khi đưa mã hoặc phần đáng kể của tài sản vào dự án, giữ thông báo bản quyền và nội dung giấy phép trong bản phân phối. Hai bản nhạc phim có điều khoản riêng trong [FILMS.md](https://github.com/Leonxlnx/Strada/blob/main/FILMS.md). Chưa sao chép mã hoặc tài sản Strada.
