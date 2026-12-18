# Bản 55 · Nhạc trên xe

Trong Khám phá hoặc chuyến nghề nghiệp, bấm **P** hoặc chạm biểu tượng nốt nhạc. Trên điện thoại trong game, chọn **Nhạc trên xe**. Dấu trừ thu gọn trình phát và giữ nhạc khi lái. Phím **[** và **]** chuyển bài hoặc đổi đài. Phím **J** vẫn điều khiển gạt mưa.

- **MP3** · Chọn một hoặc nhiều tệp. Mỗi lần thêm, bài mới đầu tiên bắt đầu phát. Bật ngẫu nhiên để tránh chọn lại ngay bài vừa phát. Lặp một bài được ưu tiên khi bài kết thúc. Tên bài, ca sĩ và ảnh bìa lấy từ thẻ ID3 nếu có. Danh sách chỉ tồn tại trong chuyến, tệp không gửi lên máy chủ.
- **Radio** · Phố đêm và Đường ven biển là hai bản nhạc gốc lưu tại `public/audio/radio`. Mỗi kênh phát lặp theo đồng hồ thiết bị. Bấm trái tim để đưa đài lên đầu. Tùy chọn tự chuyển mặc định tắt. Khi bật, trình phát thử đài khác nếu nguồn báo lỗi hoặc chờ dữ liệu 12 giây. Trình duyệt lưu đài yêu thích và tùy chọn chuyển đài.
- **Có sẵn** · Sáu kênh tổng hợp cũ vẫn dùng được. Khi đổi nguồn, game dừng nguồn đang phát.
- **Âm lượng** · Thanh kéo dùng chung với radio trong cài đặt. Âm lượng tổng cũng ảnh hưởng tới nhạc. Khi xuống xe, âm thanh bị lọc sau chuyển động đóng cửa, giảm theo khoảng cách và tắt ở 32 m. Khi còn tối đa 35 m đến chỗ rẽ có chỉ dẫn hoặc có cuộc gọi đặt xe chưa xem, nhạc giảm còn 22% rồi trở lại khi hết tín hiệu.

## Thêm đài trực tiếp

Không cần SQL hay biến mới để nghe nhạc cá nhân và các kênh mặc định. Nếu có quyền phát đài ngoài, đặt `VITE_RADIO_STATIONS` trong môi trường build rồi build lại. Ví dụ dưới đây chỉ minh họa cấu trúc.

```dotenv
VITE_RADIO_STATIONS='[{"name":"Tên đài","url":"https://radio.example.org/live.mp3"}]'
```

Dùng URL âm thanh HTTPS trực tiếp mà trình duyệt hỗ trợ và máy chủ cho phép CORS từ tên miền game. Danh sách được đóng gói công khai, không đưa khóa hoặc token riêng vào URL. Khi chọn đài ngoài, thiết bị kết nối trực tiếp đến máy chủ đài.

## Kiểm tra cục bộ

```sh
source "$HOME/.bash_profile"
npm test
npm run build
CHROME_CHANNEL=chrome node tests/integration/car-music.mjs
CHROME_CHANNEL=chrome node tests/integration/traffic-audio.mjs
```
