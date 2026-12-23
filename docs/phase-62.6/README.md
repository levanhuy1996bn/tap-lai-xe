# Âm thanh không gian tại giáo xứ

Vào Hành trình của tôi và bật âm thanh môi trường. Khi có lễ, đứng giữa hai hàng ghế rồi xoay camera. Ca đoàn ở bên trái và bục đọc ở bên phải khi nhìn về phía cung thánh. Khi quay lưng về phía người đọc, âm cao dịu đi. Ra sân, tiếng phát ra từ hướng cửa chính, nhỏ và trầm hơn khi cửa khép hoặc khi đi vòng sang bên hông. Ba kiểu thánh đường giữ độ vang riêng.

Ở nhà mục vụ, đến gần phòng ca đoàn tầng trên trong giờ tập. Tiếng đàn nhỏ dần khi đi xa và bị lọc qua sàn hoặc tường. Phạm vi nghe tối đa 18 m. Vào phòng để [tập cùng ca đoàn](../phase-62.7/README.md). Đàn dùng âm tổng hợp Web Audio. Mở nhạc riêng hay tắt âm môi trường sẽ ngắt tiếng đàn.

## Kiểm tra

```sh
source "$HOME/.bash_profile"
node --test tests/parish-activities.test.js tests/parish-rooms.test.js
CHROME_CHANNEL=chrome node tests/integration/holiday-audio.mjs
CHROME_CHANNEL=chrome node tests/integration/homilies.mjs
CHROME_CHANNEL=chrome PARISH_ACTIVITIES=1 node tests/integration/parish-houses.mjs
```

Phần phối âm nằm trong src/game/parish-sound.js, src/game/parish-audio.js và src/exam-audio.js. Mô hình stereo dựa trên vị trí, hướng camera, độ mở cửa và tầng của nhân vật. Tường và sàn được mô phỏng bằng lọc tần số và giảm âm lượng.
