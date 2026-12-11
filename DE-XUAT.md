# Đề xuất game sát hạch lái xe

[Trao đổi gốc · Đề xuất game sát hạch lái xe](chatgpt-conversation://6b1a5162-2d04-83ec-9ac9-81521a3a73f5)

Các mốc và quy định dưới đây được lưu theo nội dung đề xuất gốc.

Tôi đề xuất làm **Trường Lái Ảo** theo kiểu game mô phỏng. Người chơi có thể ôn lý thuyết trên điện thoại, rồi lên máy tính để tập lái, chạy DAT và thi lấy bằng trong game. Phần đáng làm đầu tiên là **một chiếc xe có góc nhìn từ ghế lái và một bài ghép xe có chấm lỗi**. Nếu lái chậm, lùi và căn qua gương thấy thú vị, bạn đã có nền tảng cho cả sa hình lẫn đường trường.

## Lấy bộ 600 câu hỏi ở đâu?

Tải hai tài liệu từ Cục Cảnh sát giao thông:

- [PDF bộ 600 câu hỏi sát hạch lái xe cơ giới đường bộ](https://www.csgt.vn/upload/services/273963059_B%E1%BB%99%20600%20c%C3%A2u%20h%E1%BB%8Fi%20d%C3%B9ng%20cho%20s%C3%A1t%20h%E1%BA%A1ch%20l%C3%A1i%20xe%20c%C6%A1%20gi%E1%BB%9Bi%20%C4%91%C6%B0%E1%BB%9Dng%20b%E1%BB%99.pdf). Đáp án đúng được gạch chân trong PDF.
- [Công văn 2262/CSGT-P5 hướng dẫn sử dụng bộ câu hỏi](https://www.csgt.vn/upload/services/2071319603_H%C6%B0%E1%BB%9Bng%20d%E1%BA%ABn%20s%E1%BB%AD%20d%E1%BB%A5ng%20b%E1%BB%99%20c%C3%A2u%20h%E1%BB%8Fi%20s%C3%A1t%20h%E1%BA%A1ch%20GPLX%20%28CV%202262.07.5.2025%29.pdf). Tài liệu có cơ cấu đề theo từng hạng để bạn sinh đề đúng tỷ lệ từng nhóm câu.

Trong app, tôi sẽ làm **ôn theo chủ đề**, **ôn câu điểm liệt**, **làm lại câu sai**, **bộ đề cố định** và **thi thử đề ngẫu nhiên**. Khi nhập PDF vào dữ liệu, giữ nguyên số câu gốc, hình minh họa, đáp án và phiên bản nguồn. Nên đối chiếu kỹ phần gạch chân và các câu có hình vì chuyển PDF sang văn bản dễ làm mất hai phần này. Trước khi đăng công khai toàn bộ ngân hàng, xác minh phạm vi được phép tái sử dụng nội dung và hình minh họa.

Có một mốc nên tính ngay từ đầu. Hạng B hiện dùng cấu trúc **30 câu, 20 phút, đạt từ 27/30 và phải trả lời đúng câu điểm liệt**. Một số nội dung sát hạch mới theo Thông tư 108/2026/TT-BCA áp dụng từ **01/03/2027**. Vì vậy, lưu phiên bản bộ câu hỏi và cấu hình luật chấm cùng mỗi lượt thi để sau này cập nhật mà vẫn xem lại được kết quả cũ.

## Luồng chơi và cấp bằng trong game

| Tính năng | Cách tôi đề xuất làm |
|---|---|
| **Đăng nhập và đăng ký hồ sơ** | Dùng Supabase Auth cho Google và email/mật khẩu. Hồ sơ game gồm tên hiển thị, hạng muốn thi và tiến độ. Cho khách ôn hoặc lái thử trước khi đăng nhập. |
| **Tập sa hình** | Chọn từng bài như ghép xe dọc, qua vệt bánh hoặc dừng ngang dốc. Chế độ tập hiện điểm căn và cho thử lại ngay. Chế độ thi tắt gợi ý, chấm theo vạch, bánh xe, vị trí dừng và thời gian. |
| **Chạy DAT** | Chia thành các chặng ngắn qua khu dân cư, đường ven đồng và ngoại ô. Lưu nhật ký từng chuyến, cộng tiến độ khi hoàn thành chặng. |
| **Thi đường trường** | Sát hạch viên ảo phát lệnh bằng giọng Việt, kèm phụ đề. Các lệnh như khởi hành, tăng tốc, giảm tốc và dừng xe xuất hiện tại đoạn đường phù hợp. Xe số sàn có thêm thao tác chuyển số. |
| **Thi lấy bằng** | Thi theo thứ tự **Lý thuyết → Sa hình → Đường trường**. Đạt cả ba thì Supabase cấp thẻ **“Bằng lái trong game”** vào hồ sơ, kèm hạng, ngày đạt và kết quả từng phần. Thứ tự này cũng khớp với quy trình sát hạch ô tô hiện hành. |
| **Đăng ký nâng hạng** | Nếu đã có đúng hạng hoặc hạng hiện tại đã bao phủ lựa chọn đó theo luật game, báo **“Hồ sơ của bạn đã có hạng này”** và vẫn cho luyện tập. Nếu có lộ trình hợp lệ, tạo hồ sơ nâng hạng riêng. Dùng bảng lộ trình, ví dụ **B tự động → B số sàn** trong game, để sau này thêm các nhánh xe tải, xe khách và xe kéo moóc. |

**Về DAT**, hai mốc bạn đưa ra đúng cho hạng B. Quãng đường thực hành trên đường là **710 km cho B số tự động**, **810 km cho B số sàn** và **825 km cho C1**. Khi thêm hạng cao hơn, đặt cấu hình riêng theo từng lộ trình. Trong game, tôi sẽ cho người chơi chọn **chế độ giải trí** với số chặng ngắn để mở kỳ thi, hoặc **chế độ đầy đủ** để tích lũy theo mốc km. Như vậy người thích chạy đường dài có mục tiêu, còn người muốn thử thi có thể chơi trọn vòng sớm.

## Phần 3D nên làm thế nào?

Với kinh nghiệm làm game bóng đá bằng **React Three Fiber + Rapier** của bạn, tôi sẽ giữ **React/Vite + React Three Fiber + Rapier**. Dùng **Blender** để chỉnh xe và dựng sân, rồi xuất mô hình `.glb` lên web. Bạn có thể lấy xe mẫu từ [Kenney Car Kit](https://kenney-assets.itch.io/car-kit) và ghép đường từ [Kenney City Kit Roads](https://kenney-assets.itch.io/city-kit-roads). Cả hai có giấy phép CC0 và phù hợp để dựng bản chơi thử.

**Khó nhất là cảm giác căn xe từ ghế lái.** Một chiếc xe nhìn giống thật vẫn có thể khó điều khiển nếu camera đặt sai tầm mắt, góc đánh lái quá nhạy hoặc gương khó nhìn. Tôi sẽ ưu tiên ba việc:

1. **Làm một xe số tự động thật dễ điều khiển ở tốc độ thấp.** Có ga, phanh, đánh lái, số tiến/lùi, xi-nhan và hai góc nhìn từ ghế lái và phía sau xe. Khi nâng chất lượng hình ảnh, đầu tư vào một mẫu xe có nội thất, vô-lăng và gương rõ ràng.
2. **Dùng bài ghép xe để kiểm tra cả camera lẫn chấm điểm.** Khi tập, cho bật vạch hướng dẫn và xem từ trên cao. Khi thi, ẩn hướng dẫn và ghi nhận lỗi từ vị trí bánh xe, thân xe và ô đỗ. Kết thúc bài, cho xem lại vị trí cán vạch để người chơi hiểu mình trượt ở đâu.
3. **Dựng đường theo từng đoạn có thể tái sử dụng.** Bắt đầu bằng một tuyến có đoạn thẳng, ngã tư, cua và chỗ dừng. Dùng cùng tuyến cho DAT và đường trường, thay đổi nhiệm vụ bằng điểm kích hoạt hiệu lệnh. Sau đó mới ghép thêm các tuyến qua làng, ngoại ô hoặc đường đèo.

## Thứ tự triển khai

| Giai đoạn | Kết quả chơi được |
|---|---|
| **1. Thử cảm giác lái** | Một xe B tự động, một sân nhỏ, một bài ghép xe, góc nhìn ghế lái và bảng lỗi. Ưu tiên bàn phím trên máy tính. |
| **2. Hoàn thành vòng chơi hạng B** | Ôn 600 câu, bộ đề cố định và đề ngẫu nhiên, đăng nhập, hồ sơ, thêm bài sa hình, một tuyến đường trường có hiệu lệnh và thẻ bằng trong game. |
| **3. Mở rộng DAT và nâng hạng** | Nhật ký chuyến đi, thêm cung đường, B số sàn với côn và chuyển số, rồi thêm C1 cùng hồ sơ nâng hạng. |

Tôi sẽ chọn **ghép xe dọc từ góc nhìn ghế lái** làm màn chơi đầu tiên. Chỉ cần người chơi có thể nhìn gương, lùi vào ô và hiểu vì sao mình bị trừ điểm, bạn đã kiểm chứng được phần khó nhất trước khi đầu tư dựng nhiều xe và cung đường.

## Bản chơi thử Phase 1 trong repo

- Chơi trực tiếp với một xe B số tự động trên sân 3D, ở góc nhìn ghế lái hoặc từ trên cao. Ba gương lấy hình trực tiếp từ các camera gắn theo xe.
- Mốc vàng ứng với trục bánh sau khi bắt đầu lùi. Sơ đồ hiện hướng đầu xe, trục bánh sau và vị trí đã cán vạch.
- Luật của bản chơi thử là 100 điểm lúc bắt đầu, trừ 5 cho mỗi đợt bánh xe chạm một vạch biên. Xe phải nằm trọn trong ô, thẳng với vạch, dừng hẳn và về P để kết thúc lượt.
- Bản chơi thử dùng Vite, React và React Three Fiber. Xe và sân được dựng bằng hình khối 3D. Mô hình động học theo trục bánh sau dùng chung cho chuyển động và chấm vạch, đủ để thử bài lái chậm trước khi bổ sung vật lý và mô hình xe chi tiết.
