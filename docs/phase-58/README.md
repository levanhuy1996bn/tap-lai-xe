# Phase 58 · Hiệu năng trên tuyến Hải Vân

Ngày 19/12/2026 · Chrome trên Apple M4 · Màn hình cảm ứng mô phỏng 844 × 390 · DPR thiết bị 2 · Đồ họa thường, tắt điều chỉnh độ phân giải và tiết kiệm pin.

## Phương pháp

Dùng cùng Xforce, góc bám đuôi và bốn điểm cố định theo thứ tự cửa tây, trong hầm, hốc dừng và đỉnh đèo. Mỗi điểm chờ 1,8 giây rồi lấy 60 khung hình. Xe đứng yên tại mỗi điểm. Phép đo này không bao gồm giật hình lúc xe chạy qua ranh giới ô bản đồ.

- Cột 56 dùng xe nguyên vẹn, đóng chế độ chụp ảnh. Cột 57 thêm hai vùng hư hỏng ở hông và đuôi. Cả hai dùng 120 đèn rời như trước tối ưu.
- Cột 58 giữ hai vết hỏng và gom 120 đèn thành 5 cụm vẽ theo lô. Mỗi cụm có thể ẩn độc lập ngoài tầm nhìn. Giữ nguyên vị trí, màu, số đèn, quạt và va chạm.
- Đây là so sánh theo tính năng trên cùng mã nguồn. Các phase cũ không có bản dựng riêng trong phép đo này. [Dữ liệu đèn rời](before.json) và [dữ liệu đèn theo cụm](after.json) đều gồm cả xe nguyên vẹn và xe hỏng.

## Kết quả

| Điểm | Lệnh vẽ 56 → 57 → 58 | FPS 57 → 58 | P95 ms 57 → 58 | GPU ms 57 → 58 | Heap JS MiB 57 → 58 |
|---|---:|---:|---:|---:|---:|
| Cửa tây | 374 → 383 → 360 | 60 → 60 | 17.4 → 17.5 | 1.78 → 1.86 | 240 → 258 |
| Trong hầm | 431 → 440 → 408 | 60 → 60 | 17.5 → 17.3 | 1.59 → 1.7 | 254 → 271 |
| Hốc dừng | 412 → 421 → 390 | 60 → 60 | 17.4 → 17.4 | 1.9 → 1.7 | 283 → 284 |
| Đỉnh đèo | 373 → 382 → 382 | 60 → 60 | 17.5 → 17.3 | 1.69 → 1.79 | 286 → 290 |

P95 là thời gian mà 95% khung hình hoàn thành trong khoảng đó. Lệnh vẽ và thời gian GPU lấy trung vị. Truy vấn GPU WebGL thiếu kết quả được bỏ qua, số mẫu hợp lệ ở trường `gpuSamples`. Heap JS là lượng bộ nhớ JavaScript đang sử dụng tại thời điểm lấy mẫu, chịu ảnh hưởng của chu kỳ thu gom rác. Không dùng chỉ số này để suy ra RAM toàn máy hay bộ nhớ GPU. Mỗi cụm có thể gửi thêm tam giác của đèn ngoài khung hình.

## Chạy lại

Chạy hai lệnh tuần tự, đóng tác vụ nặng khác. Tệp JSON sẽ được ghi ở thư mục làm việc.

```sh
source "$HOME/.bash_profile"
CHROME_CHANNEL=chrome UNBATCHED=1 PROFILE_OUT=before.json npm run bench:route
CHROME_CHANNEL=chrome PROFILE_OUT=after.json npm run bench:route
```

## Đo Android thật · Đang chờ thiết bị

Máy thử chưa kết nối điện thoại. Không có số liệu pin, nhiệt và PSS thực tế. Để đo, dùng máy Android thử nghiệm có Chrome đang mở, đã cho phép USB debugging. Giữ màn hình ngang, cùng độ sáng, cùng trạng thái sạc, để máy nguội về cùng mức trước mỗi lượt. Có thể dùng ADB qua Wi-Fi đã ghép nối để tránh sạc qua USB.

```sh
source "$HOME/.bash_profile"
export PATH="$HOME/Library/Android/sdk/platform-tools:$PATH"
adb devices
export ANDROID_SERIAL="ma-thiet-bi"
UNBATCHED=1 FRAMES=3000 PROFILE_OUT=android-before.json npm run bench:route
FRAMES=3000 PROFILE_OUT=android-after.json npm run bench:route
```

Công cụ mở một thẻ Chrome thử nghiệm qua ADB, chuyển tiếp cổng 5598 và đọc `dumpsys battery` cùng `dumpsys meminfo com.android.chrome` trước, sau và giữa các điểm đo. So sánh khi kích thước vùng vẽ và trạng thái sạc giống nhau. PSS là phần RAM được quy cho tiến trình Chrome được báo cáo, có thể gồm thẻ khác. Nhiệt độ tính theo °C của pin, không đo nhiệt chip. Không suy ra mức tiêu hao khi đang sạc. Nếu trình duyệt không hỗ trợ truy vấn GPU, trường thời gian GPU để trống.
