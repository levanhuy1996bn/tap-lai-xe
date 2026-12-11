# Trường Lái Ảo

Trường Lái Ảo có phần ôn lý thuyết mở cho khách. Đăng nhập để thi sa hình liên hoàn, lái tự do hoặc luyện đường trường. Mỗi tài khoản có 5 lượt thi sa hình miễn phí mỗi ngày, làm mới lúc 00:00 giờ Việt Nam. Lái tự do không chấm điểm và không tính lượt. Xem [tiến độ và lộ trình triển khai](TIEN-DO.md) hoặc [đề xuất ban đầu](DE-XUAT.md).

## Chạy thử

Cần Node.js 22 trở lên và trình duyệt có WebGL 2. Trên máy phát triển hiện tại, chạy `source "$HOME/.bash_profile"` trong cùng phiên shell trước khi dùng `npm` hoặc `nvm`.

```sh
npm install
npm run dev
```

Mở địa chỉ Vite in trong terminal. Dùng `npm run build` để tạo bản tĩnh trong `dist/`.

## Tài khoản và đồng bộ Supabase

1. Tạo `.env.local` từ [.env.example](.env.example). Điền Project URL và **Publishable key** trong Supabase. Khởi động lại Vite sau khi đổi biến môi trường.
2. Với dự án Supabase mới, áp dụng các [migration trong thư mục Supabase](supabase/migrations) theo thứ tự bằng SQL Editor hoặc Supabase CLI. Tiến độ, lịch sử và hạn mức được lưu theo tài khoản.
3. Trong **Authentication → Auth Hooks**, gắn `public.truong_lai_validate_signup` với **Before User Created**. Hook kiểm tra định danh nội bộ và chặn tạo tài khoản mật khẩu khi email đã có tài khoản Google. Trong **Authentication → Sign In / Providers**, cho phép tạo tài khoản, bật Email và tắt **Confirm email** cho luồng đăng ký mật khẩu. Chế độ mật khẩu hiện chưa có khôi phục qua email.
4. Để bật Google, tạo OAuth client loại Web trong Google Cloud. Dùng URL callback hiển thị trong nhà cung cấp Google của Supabase làm **Authorized redirect URI**. Nhập Client ID và Client Secret trong Supabase. Thêm URL gốc của game vào **Authentication → URL Configuration → Redirect URLs**, ví dụ `http://localhost:5173/` cho bản thử. Đặt `VITE_SUPABASE_GOOGLE_ENABLED=true` và chạy lại Vite. [Thiết lập Google OAuth cho Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)

### Google OAuth cho dự án hiện tại

Trong [Google Auth Platform](https://console.cloud.google.com/auth/clients), tạo OAuth client loại **Web application**. Nếu chưa thiết lập, điền **Branding** và chọn **External** trong **Audience**. Khi ứng dụng ở chế độ thử nghiệm, thêm tài khoản Google sẽ dùng để thử vào **Test users** nếu Console yêu cầu.

| Trường trong Google Cloud | Giá trị khi chạy thử |
| --- | --- |
| Authorized JavaScript origins | `http://localhost:5173` |
| Authorized redirect URIs | `https://jqyjrneumdyddcieiyxj.supabase.co/auth/v1/callback` |

Nhập Client ID và Client Secret trực tiếp vào nhà cung cấp Google trong [Supabase Authentication](https://supabase.com/dashboard/project/jqyjrneumdyddcieiyxj/auth/providers). Client Secret chỉ lưu tại Supabase. Địa chỉ quay về app `http://localhost:5173/` đã được thêm trong **Redirect URLs** của dự án. Giữ Google tắt cho đến khi hoàn thành bước tách định danh ở mục 3.

Mục **Tài khoản** hiển thị lịch sử lý thuyết, sa hình và đường trường. Sau khi đăng nhập, có thể nhập tiến độ khách từ trình duyệt hiện tại. Ứng dụng lưu thay đổi cục bộ khi mất kết nối và thử đồng bộ lại khi kết nối trở lại.

## Lý thuyết hạng B

Chọn **Lý thuyết** trên thanh điều hướng. Có thể ôn đủ 600 câu, lọc theo 6 chủ đề hoặc 60 câu điểm liệt, tìm theo số câu hoặc từ khóa và làm lại câu sai. 20 đề luyện cố định giữ nguyên câu và thứ tự qua các lần làm. Đề ngẫu nhiên lấy câu theo tỷ lệ từng nhóm của hạng B.

Phần ôn chấm ngay khi chọn đáp án và đánh dấu câu điểm liệt. Trước khi mở đề cố định, chọn **Chấm từng câu** để xem đúng sai ngay hoặc **Chấm cuối bài** để xem kết quả sau khi nộp. Ở chế độ chấm từng câu, câu đã chấm giữ nguyên đáp án đã chọn. Đề ngẫu nhiên luôn chấm cuối bài. Mọi đề đều ẩn nhãn điểm liệt, kể cả khi xem lại từng câu sau khi nộp.

Cả hai loại đề có 30 câu, 20 phút, đạt từ 27 câu đúng và phải trả lời đúng câu điểm liệt. Ở chế độ chấm cuối bài, phải trả lời đủ 30 câu để tự nộp. Khi hết giờ, hệ thống tự nộp và chấm cả các câu còn bỏ trống. Tiến độ ôn tập, lượt đang làm và kết quả được lưu trong trình duyệt và đồng bộ khi đăng nhập.

### Nguồn dữ liệu

Bản này dùng ngân hàng Cục CSGT áp dụng từ ngày 01/06/2025 và cấu trúc đề 30 câu áp dụng đến hết ngày 28/02/2027. Đề cố định do ứng dụng biên soạn từ ngân hàng. [Bộ 600 câu hỏi](https://xaydungchinhsach.chinhphu.vn/600-cau-hoi-dung-cho-sat-hach-lai-xe-co-gioi-duong-bo-119250513095211625.htm) · [Công văn 2262/CSGT-P5](https://xaydungchinhsach.chinhphu.vn/huong-dan-su-dung-bo-600-cau-hoi-dung-de-sat-hach-lai-xe-co-gioi-duong-bo-119250513110514585.htm) · [Mốc chuyển tiếp 01/03/2027](https://xaydungchinhsach.chinhphu.vn/nhung-diem-moi-trong-sat-hach-lai-xe-119260703113320777.htm).

Tệp [questions-2025.json](src/theory/questions-2025.json) giữ số câu và trang PDF gốc. Hình minh họa được cắt và lưu trong `public/theory/csgt-2025/`. Chạy lại trình nhập với Python có `pdfplumber`, `pypdfium2` và `Pillow`, dùng [bản sao bộ câu hỏi](https://taplai.app/tai-lieu/bo-600-cau-hoi-sat-hach-lai-xe-cuc-csgt.pdf) và [bản sao công văn đầy đủ phụ lục](https://taplai.app/tai-lieu/cong-van-2262-csgt-p5-huong-dan-bo-600-cau.pdf).

```sh
python3 tools/import-theory.py questions.pdf rules.pdf
```

## Sa hình hạng B

Chọn bài trong menu **Sa hình**. Mỗi lượt bắt đầu với 100 điểm và trừ 5 điểm khi bánh cán một vạch. Bảng lỗi ghi thời điểm và sơ đồ đánh dấu vị trí cán vạch.

Chọn **Thi liên hoàn** để đi qua sáu bài theo thứ tự **Nhường người đi bộ → Ngang dốc → Qua vệt bánh → Ghép dọc → Ghép ngang → Đường sắt**. Lượt thi ẩn điểm căn, dùng một đồng hồ 18 phút và đạt từ 80/100 khi hoàn thành cả sáu bài. Nút **Âm báo** bật hoặc tắt chuông và giọng báo.

### Ba bài dừng xe

Dừng với cản trước nằm trước vạch trong khoảng **0–50 cm**. Ở bài ngang dốc, giữ phanh đến lúc sẵn sàng khởi hành, nhả phanh và lên ga ngay. Lái qua vạch trong 30 giây và tránh tụt dốc quá 50 cm. Ở bài đi bộ và đường sắt, tiếp tục sau khi đã dừng, rồi lái qua vạch ra.

### Ghép xe dọc

1. Vào số **D** (phím **1**) và tiến thẳng. Dùng đồng hồ khoảng cách và sơ đồ để dừng khi trục bánh sau ngang mốc vàng.
2. Giữ phanh, vào **R** (**2**) và giữ **D** để hết lái sang phải. Thả phanh cho xe tự bò lùi.
3. Khi xe gần song song với vạch ô, thả phím đánh lái. Dùng gương hoặc góc nhìn từ trên để lùi tiếp, chỉnh lái nhẹ khi cần.
4. Khi cả xe đã nằm trong ô, dừng và về **P** (**4**).

### Ghép xe ngang

Tiến thẳng đến khi trục bánh sau ngang mốc vàng, rồi giữ phanh và vào **R**. Đánh hết lái phải, thả phanh cho xe lùi chậm đến mốc **Đổi lái** trên sơ đồ. Giữ phanh khi đánh hết lái trái, rồi thả phanh để lùi tiếp. Dừng và về **P** khi xe song song với lề và nằm gọn trong ô.

### Qua vệt bánh

Vào **D** và bò chậm. Căn giữa xe theo đường chấm vàng để bánh trước và bánh sau bên phải đi giữa hai vạch. Bấm **C** để nhìn từ trên cao khi cần. Khi cả hai bánh phải đã qua vệt, đưa đuôi xe qua vạch đích, dừng trong vùng đánh dấu và về **P**. Nếu bỏ qua vệt, lùi về trước vệt để căn lại.

Giữ **W** để tăng ga, **S** hoặc **Space** để phanh, **A/D** để đánh lái. Các phím mũi tên cũng điều khiển được xe. Giữ **Space** rồi chọn **1 = D**, **2 = R**, **3 = N**, **4 = P** trên hàng số hoặc bàn phím số. Nếu xe đang giảm tốc, giữ phanh đến khi xe dừng để vào số đã chọn. Bấm **C** để đổi góc nhìn và **G** để bật/tắt điểm căn khi tập.
