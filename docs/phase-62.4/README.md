# Giáo dân tại 10 giáo xứ

Chạy `source "$HOME/.bash_profile" && npm run dev`, mở Hành trình của tôi và đến nhà thờ trước giờ lễ. Quan sát lối giữa sân khi có người trực đón khách. Người đi ngang quay đầu và giơ tay phía người đón. Trong nhà thờ, đến gần hàng ghế khi ca đoàn hát. Một số người nâng sách và nhìn xuống trang, những người khác hát không cầm sách. Kính và nét mặt được giản lược ở xa khi giảm chất lượng đồ họa.

Ngoại hình giữ nguyên theo vị trí trong đoàn và giáo xứ. Khi bật giảm chuyển động, người dự lễ vẫn cầm sách nhưng không mấp máy môi hoặc vẫy tay. Không thay đổi ghế, giờ lễ, âm thanh, dữ liệu tài khoản hay đường đi.

## Kiểm tra

```sh
source "$HOME/.bash_profile"
node --test tests/parish*.test.js
CHROME_CHANNEL=chrome PARISH_VISITORS=1 node tests/integration/parish.mjs
```

Ảnh cận cảnh Ánh Sao, An Bình và Thiên An nằm trong `test-results/phase-62.4/`. Phần dựng hình ở `src/parish.jsx`, quy tắc ở `src/game/parish-visitors.js`. Hai tệp kiểm thử là `tests/parish-visitors.test.js` và `tests/integration/parish.mjs`.
