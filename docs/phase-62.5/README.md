# Nghi thức cộng đoàn tại 10 giáo xứ

Chạy `source "$HOME/.bash_profile" && npm run dev`. Trong Hành trình của tôi, đi bộ đến một hàng ghế trống khi có lễ và nhấn Enter hoặc chọn **Tham dự lễ**. Bảng hướng dẫn hiện tên nghi thức và tư thế. Nhân vật tự làm dấu Thánh Giá lúc nhập lễ, quay về phía lối giữa và cúi đầu chúc bình an, rồi làm dấu khi linh mục ban phép lành cuối lễ. Lên rước lễ vẫn là lựa chọn riêng.

Đây là mô phỏng rút gọn theo thời gian trong game. Không áp dụng ba cử chỉ này cho nghi thức Thứ Sáu Tuần Thánh. Không thay đổi bản thu, lịch lễ hay dữ liệu người chơi.

## Kiểm tra cục bộ

```sh
source "$HOME/.bash_profile"
npm test
npm run build
CHROME_CHANNEL=chrome MASS_GESTURES=1 MASS_DOCS=phase-62.5 node tests/integration/mass.mjs
```

Ảnh ở `test-results/phase-62.5/`. Logic theo thời gian trong `src/game/rites.js`, `mass.js`, `parish.js` và `parish-visitors.js`. Hiển thị trong `src/parish.jsx`, `src/dat-people.jsx` và `src/dat.jsx`. Kiểm thử trong `tests/rites.test.js`, `tests/mass.test.js`, `tests/liturgical-calendar.test.js` và `tests/integration/mass.mjs`.
