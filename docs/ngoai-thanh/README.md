# Ngoại thành · Một vòng qua Đèo Mây

**Đã triển khai cục bộ · 18/12/2026** · Bản đồ và [24 xe chuyên dụng](#xe-3d) có trong Khám phá.

Trong **Khám phá**, chọn xe rồi bấm **Ngoại thành · Đèo Mây**. Đây là chuyến mới trong thế giới `deo-may`, dùng chung ô tự lưu của Khám phá. Khi lái tự do, ô tô nhỏ xuất phát cách đỉnh khoảng 210 m. Xe tải C1 và đầu kéo xuất phát trước cầu và GPS bỏ qua đoạn đèo hẹp. Nhấn **M** để chọn một trong 13 điểm đến ở nhóm Ngoại thành.

## Phase 45 · Đèo Mây và vận tải vùng cao

![Ruộng bậc thang bên đèo và xe ngược chiều](phase45-deo.png)

**Chọn tuyến.** Trong Khám phá, chọn ô tô, chọn **Hợp đồng vùng cao** rồi nhấn **Ngoại thành · Đèo Mây**. Để **Lái tự do** nếu chỉ muốn ngắm cảnh. Xe hai bánh đi tự do.

| Hàng | Nơi nhận | Nơi giao | Phương tiện |
|---|---|---|---|
| Chè 85 kg | Đỉnh Mây | Chân đèo | Ô tô nhỏ |
| Cam 360 kg | Đồi Thông | Chợ ven suối | Ô tô hoặc xe chuyên dụng |
| Gạo 240 kg | Bến Đá | Chợ ven suối | Ô tô hoặc xe chuyên dụng |

**Nhận và giao hàng.** Theo GPS, dừng trong bán kính 10 m rồi chọn **Nhận hàng** hoặc **Giao hàng**. Bấm tên điểm trên bảng chuyến để dẫn đường lại. Sau khi nhận, giới hạn hiển thị tối đa 40 km/h. Giữ nguyên độ bền để đạt 3 sao. Hư hại thêm tối đa 5 điểm được 2 sao, nhiều hơn được 1 sao. Chuyến đang làm dùng ô lưu Khám phá, không cộng tiền hay XP vào Nghề nghiệp.

**Qua đèo.** Giảm tốc khi gặp biển đá rơi. Dùng ba bãi tránh có trên bản đồ để nhường xe. Đỉnh có bãi quay đầu và chòi ngắm cảnh. Sương dày dần theo độ cao. Đoạn sạt lở là đá cố định bên lề.

| Cầu Suối | Thác Bạc |
|---|---|
| ![Cầu treo](phase45-0.png) | ![Thác và suối](phase45-7.png) |
| **Chợ ven suối** | **Làng Lúa** |
| ![Quầy trái cây](phase45-5.png) | ![Làng và đồng lúa](phase45-8.png) |
| **Đỉnh Mây** | **Trạm nghỉ Đồi Chè** |
| ![Bãi quay đầu](phase45-2.png) | ![Quán và chỗ đỗ](phase45-6.png) |

[Vườn cam](phase45-10.png) · [Giao diện ngang trước Phase 45](deo-may-ngang.png)

**Đo cảnh xuất phát.** Chrome 1000 × 600, mức thấp, xe đứng yên ở đầu chuyến tự do. Đếm lệnh vẽ WebGL và ước lượng tam giác từ số đỉnh hoặc chỉ mục, có nhân số bản sao. Trước Phase 45 là 185 lượt vẽ và khoảng 102.533 tam giác mỗi khung. Sau khi gộp cảnh và đơn giản hóa xe ngược chiều là 190 và khoảng 104.483. Đây là một điểm đo, chưa đo FPS trên điện thoại thật.

### Chiều dài trong game

Đường vòng chân đồi dài khoảng 4,37 km tính cả 80 m qua cầu để khép vòng. Đường nối từ trục phía bắc đến vòng dài 330 m. Nhánh đèo dài 3,30 km và đường ven suối dài 1,42 km. Đường nối đi về phía tây sân bay. Các con số phía dưới thuộc bản phác thảo ban đầu.

### Ý tưởng ban đầu

Từ Gara nhánh Bắc, người chơi chạy qua cầu, leo lên trên tầng mây rồi đổ dốc xuống chợ. Lúc quay về, có thể men theo suối để ngắm ruộng và ghé Bến Đá nhận hàng. Xe khách và xe tải dài có đường vòng qua chân đồi.

## Ba đường nối thành nhiều vòng

![Sơ đồ từ Gara nhánh Bắc qua Cầu Suối, Đèo Mây và Chợ ven suối](tuyen.png)

Gara nhánh Bắc là mốc có sẵn trong [dữ liệu nghề nghiệp](../../src/game/career.js). Các điểm còn lại là địa danh đề xuất. Sơ đồ thể hiện các ngã rẽ, chưa theo tỷ lệ hay tọa độ địa hình. Các đoạn băng qua dòng nước dùng cầu.

| Tuyến | Kích thước dự kiến | Cảnh quan và cách chơi |
|---|---|---|
| 01 · Vòng chân đồi | 4,8 km · rộng 7 m | Đường nhựa hai làn nối gara, cầu, chân đèo, đồi thông và chợ. Bố trí bến đón khách ngoài làn chạy. Xe dài đi tuyến này. |
| 02 · Đèo Mây | 2,1 km · rộng 4,5 m | Từ Chân đèo lên Đỉnh Mây rồi xuống Đồi Thông. Đường cấp phối, hai cua tay áo, ba chỗ tránh xe rộng 7 m và sân ngắm cảnh trên đỉnh. Ưu tiên xe máy và ô tô nhỏ. |
| 03 · Ven suối | 1,6 km · rộng 5,5 m | Từ Cầu Suối qua Bến Đá đến chợ. Đường bê tông qua bờ ruộng, cầu thấp và bãi quay đầu cho xe chở nông sản. |

### Góc nhìn từ sau xe trên Đèo Mây

- **Lúc lên dốc** — Bên phải là vách đá xám rêu, bên trái là vực mở ra thung lũng. Cho người lái thấy đoạn đường kế tiếp vắt ngang sườn núi trước khi khuất sau mỏm đá.
- **Ở mép đường** — Mặt đường màu cát, hai vệt bánh nhạt, sỏi nhỏ dồn về lề. Đặt cọc trắng đầu đỏ cách nhau 12 m trên đoạn thẳng và 6 m trong cua. Dùng hộ lan ở mép cua gắt. Chừa khoảng trống để nhìn xuống vực giữa các cụm thông.
- **Trên đỉnh** — Mở rộng tầm nhìn ra ba lớp núi xanh xám nhạt dần. Sương nằm dưới đường chân trời, giữ rõ mặt đường và cọc tiêu gần xe. Bãi ngắm cảnh nằm tách khỏi dòng xe.
- **Khi xuống dốc** — Để người lái thấy mái chợ và dòng suối qua các khoảng trống giữa cây. Đặt biển chỉ đường về gara trước ngã ba Đồi Thông.

<a id="xe-3d"></a>
## 24 phương tiện trong game

![Ảnh 24 xe chụp trong Showroom](xe-3d.png)

**Showroom** → **Xe chuyên dụng** → chọn mẫu, xoay, đổi màu, thử thiết bị và chọn **Thử trong Khám phá**. Có thể chọn trực tiếp trong Khám phá, nhóm **Ô tô** → **Xe chuyên dụng** hoặc **Xe hai bánh** → **Xe máy giao hàng**.

Với 23 mẫu ô tô và máy chuyên dụng, bấm **U** hoặc nút thiết bị trên màn hình. Dừng xe trước khi mở cửa, nâng thang, thao tác gầu hoặc hạ sàn. Khi đạp ga, những bộ phận này tự thu lại. Guồng gặt, bồn trộn, chổi quét, tưới nước, rung lu và đèn đón khách hoạt động được khi xe đang chạy. Xe máy giao hàng có thùng phản quang cố định.

[Thang cứu hỏa khi nâng](xe-thang.png) · [Xe trộn trên đường đến Cầu Suối](xe-tron.png) · [Xe giao hàng trên Đèo Mây](xe-giao-hang.png)

Trong Khám phá, xe vẫn mượn miễn phí và dùng chung ô lưu. Trong Nghề nghiệp, chọn **Showroom → Gara và mua xe** để mở đúng mẫu, xem XP, việc phù hợp và xác nhận mua. Đổi xe tại gara hoặc đặt mua qua điện thoại. [Bảng giá và phân công](../../src/game/special-career.js) bao phủ 36 công việc.

Phase 44 đã chạy cục bộ. Xe có tải tăng tốc chậm hơn, cần quãng đường phanh dài hơn và nghiêng nhiều hơn. Cabin xe chuyên dụng dùng bảng điều khiển xe tải có thanh tải vàng và đèn xanh báo thiết bị. Nhấn **U** để dùng thiết bị, hoặc làm theo bước tác nghiệp trong chuyến. Xem hướng dẫn [công trình và nông nghiệp](../phase-46/README.md) và [cứu hộ và dịch vụ công cộng](../phase-47/README.md) để chọn xe và làm nhiệm vụ theo từng bước.

## Bộ mẫu 01 · Cứu hộ, đồng ruộng và công trường

![Mười hai mẫu xe cứu thương, cứu hỏa, cứu hộ, nông nghiệp, xây dựng và thu gom rác](xe-1.png)

| Nhóm xe | Chi tiết cần thấy khi lái | Tương tác đề xuất |
|---|---|---|
| Cứu thương, chữa cháy, xe thang | Dải phản quang, cửa hậu, khoang vòi, thang lồng | Đón bệnh nhân, triển khai vòi hoặc dựng chân chống trước khi nâng thang |
| Kéo cứu hộ, cứu hộ sàn trượt | Móc kéo, dây tời và mép sàn vàng đen | Căn đuôi, hạ sàn, kéo xe hỏng lên và khóa bánh |
| Máy kéo, máy gặt, công nông | Lốp gai lớn, guồng cắt, thùng hàng thấp | Thu hoạch ở Đồng Nam, chuyển hàng sang xe đi chợ |
| Máy xúc, xe lu, trộn bê tông | Khớp cần, trống thép, bồn xoay có sọc | Xúc đất, lu nền và đổ bê tông tại bãi thi công |
| Ép rác | Càng nâng phía sau và đèn cảnh báo | Lùi sát điểm thu gom, nâng thùng rồi ép rác |

## Bộ mẫu 02 · Đường phố, vận tải và sân bay

![Mười hai mẫu xe vệ sinh, vận tải, chở khách, phục vụ sân bay và giao hàng](xe-2.png)

| Nhóm xe | Chi tiết cần thấy khi lái | Tương tác đề xuất |
|---|---|---|
| Quét đường, tưới nước | Chổi tròn, vòi phun ngang và vệt nước | Bật thiết bị khi đi qua đoạn cần vệ sinh |
| Tải đông lạnh, xe bồn, đầu kéo | Cụm làm lạnh, thân bồn, mâm kéo | Giao thực phẩm, tiếp hàng tại trạm, ghép rơ-moóc |
| Buýt thành phố, limousine, taxi | Bảng tuyến, cửa trượt, đèn nóc | Đón khách đúng cửa, chạy tuyến gara – chợ hoặc đón khách đặt trước |
| Kéo hành lý, thang máy bay | Đoàn xe đẩy nối khớp, sàn nâng có lan can | Căn vị trí tại sân đỗ và khóa bánh trước khi phục vụ |
| Xe máy giao hàng, van giao hàng | Thùng sau có phản quang, cửa khoang hàng | Giao đơn nhỏ trên đèo hoặc gom nhiều đơn theo đường vòng |

### Hiệu năng mô hình

21 thân xe dựng theo cụm có từ 2.700 đến 6.096 tam giác cho thân và thiết bị, mỗi xe dùng 2–3 cụm hình học. Số này chưa tính bánh, biển số và đèn. Ba mẫu còn lại tận dụng xe buýt, VF 5 và xe tay ga của game. Showroom chỉ dựng mẫu đang xem, dừng vẽ liên tục ở góc tĩnh và giải phóng hình học riêng khi đổi xe. Chưa đo FPS trên thiết bị di động thật.

## Kế hoạch dựng và kiểm tra ban đầu

1. **Dựng đường thử trong Khám phá.** Kiểm tra vùng trống quanh gara trước khi chốt tọa độ. Dùng chung đường tim và độ cao cho mặt đường, bánh xe, lề và va chạm. Giữ nguyên tuyến DAT đăng ký. Lái hai chiều, kiểm tra gầm xe ở đỉnh dốc, camera sát vách và điểm hồi xe sau khi trượt khỏi đường.
2. **Thử ba xe đầu tiên.** Dùng xe máy giao hàng để thử cua đèo, xe cứu hộ sàn trượt để thử chỗ tránh và xe buýt để thử vòng chân đồi. GPS phải chọn đường phù hợp chiều dài xe. Chạy thử cả lúc có xe ngược chiều.
3. **Hoàn thiện cảnh và hiệu năng.** Gộp cọc tiêu, đá và cây theo cụm dùng chung hình học. Dùng lưới đơn giản cho núi xa, giảm bóng động ở xa và chỉ chạy hoạt ảnh thiết bị đang dùng. Tải trước đoạn sau cua, giữ đoạn vừa đi qua để người lái có thể quay đầu.
4. **Đo trước khi mở rộng đội xe.** Chạy cùng tuyến lúc sáng và lúc có sương, ghi thời gian khung hình, bộ nhớ và số lần gọi vẽ. Mục tiêu thử nghiệm là 30 FPS trên điện thoại và 60 FPS trên máy tính. Kiểm tra sau ba vòng để phát hiện bộ nhớ tăng liên tục. Chưa có số đo thực tế.
