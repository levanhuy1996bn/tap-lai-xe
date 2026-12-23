# Việt Nam Life · Nghề nghiệp, mua sắm và du lịch liên thành phố

Đề xuất ngày 22/12/2026. Chưa triển khai gameplay. Tên địa điểm, số tuyến, cách chấm điểm và phạm vi từng bản dưới đây là đề xuất thiết kế.

## Những gì người chơi làm được hôm nay

[Bảng việc](../../src/game/work-plan.js) đọc 36 mã từ [danh sách công việc](../../src/game/career.js). Một người chơi chỉ thấy nhóm phù hợp với phương tiện, XP và điều kiện mở khóa. Nhiều mã là các ca khác nhau của cùng một nghề. Xe ôm dùng mã taxi trên xe máy xăng.

| Nhóm | Số mã | Công việc |
|---|---:|---|
| Chở khách đường bộ | 9 | Taxi hoặc xe ôm, xe buýt, khách liên tỉnh, đoàn tham quan, công nhân, trung chuyển khách cảng, học sinh, khách du lịch, khách VIP |
| Giao nhận và hàng hóa | 10 | Báo, bánh mì, bưu kiện, đồ ăn, giao nhanh, trà sữa, nông sản, container kho–cảng, vật liệu, rác phân loại |
| Cứu hộ và dịch vụ | 4 | Cứu thương, cứu hỏa, sửa xe lưu động, cứu hộ tại chỗ |
| Môi trường và hạ tầng | 3 | Xe ép rác, quét rửa đường, bảo trì đèn |
| Sân bay | 4 | Đón khách TX246, xe hành lý, xe buýt sân đỗ, vận tải hàng không bằng xe tải |
| Công trình | 4 | Xe ben san nền, xe trộn bê tông, chở cát, chở đá |
| Nông nghiệp | 2 | Gặt lúa và thu hoạch cam tại Đồng Nam, có máy nông nghiệp hoạt động theo ca |

Ngoài Bảng việc có [8 mô hình kinh doanh](../../src/game/business.js) gồm vận tải, tiệm hoa, nhà trà, quán ăn, cửa hàng, gara, trạm xăng và giao hàng. Sở hữu một cơ sở và trực tiếp làm ca tại đó là hai trải nghiệm riêng. Các hoạt động tự nguyện ở giáo xứ tiếp tục không trả lương.

| Nền đã có | Khoảng trống cần giải quyết |
|---|---|
| [Điện thoại](../../src/career-phone.jsx) chuyển nhanh cả người và xe đến một trong 8 trạm. Đoàn xe hỗ trợ đi nhờ người chơi khác. | Gọi xe NPC tới đón người đi bộ, ngồi trong xe và xuống tại địa chỉ đã chọn. Giữ lựa chọn di chuyển nhanh hiện tại. |
| [Sân bay và TX246](../../src/game/airport.js) có chuyến hoạt động theo chu kỳ và bốn ca mặt đất. | Thiếu chuyến bay do người chơi điều khiển và hành trình hành khách nối hai thành phố. |
| [Phà chở xe](../../src/game/ferry.js), [du thuyền ba đảo](../../src/game/islands.js) và [tour đi đôi](../../src/game/park-pair.js). | Cần đò ngang cho người đi bộ, tàu khách có lịch trình, cảng đích và nghề điều khiển tàu. |
| [TTTM Vịnh Sao](../../src/game/city-lots.js) và [Hồ Sen Plaza](../../src/game/lake-life.js) là hai tên địa điểm đã có. | Nâng cấp hai địa điểm và bổ sung hai trung tâm có mặt bằng, cửa hàng, nhân viên và chức năng khác nhau. |

## Cơ sở thiết kế

- [FUTA Bus Lines](https://futabus.vn/tin-tuc/dat-ve-khong-tien-mat-len-xe-khong-can-ve-giay-cung-cong-ty-phuong-trang) giới thiệu vé điện tử. Trong game, điện thoại giữ vé để soát tại cửa xe, quầy bến vẫn bán vé cho khách đi bộ.
- [Saigon WaterBus](https://saigonwaterbus.com/dat-ve-truc-tuyen) cho chọn bến đi, bến đến và ngày. Tách đò ngang chạy qua hai bờ khỏi tàu sông có nhiều bến. [Điều lệ Superdong](https://www.superdong.com.vn/gioi-thieu/dieu-le-van-chuyen) gợi ý bước soát vé tàu khách. Dùng mã nhân vật trong game, không yêu cầu giấy tờ thật.
- [Kho bãi Cảng Hải Phòng](https://haiphongport.com.vn/vi/kho-bai-va-luu-giu-hang-hoa/kho-bai-va-luu-giu-hang-hoa.html) là tham khảo cho luồng hàng từ kho đến bãi, cầu cảng và tàu. Luồng khách có lối đi riêng, tránh khu xe đầu kéo.
- [FAA Airport Design](https://www.faa.gov/airports/resources/advisory_circulars/index.cfm/go/document.current/documentnumber/150_530) phân biệt đường băng, đường lăn và sân đỗ. [Vietnam Airlines](https://www.vietnamairlines.com/gb/vi/travel-information/check-in/airport-check-in) mô tả thủ tục tại nhà ga. Thiết kế hai đường đi song song cho người lái và hành khách. Kích thước, thời gian và thao tác sẽ được giản lược cho game.
- [USS Midway Museum](https://www.midway.org/visit/self-guided-audio-tours) tổ chức tham quan boong bay và khoang chứa máy bay. Đề xuất tàu sân bay hư cấu có tuyến tham quan và chế độ lái trên biển riêng. Không dùng tàu làm cửa ngõ bắt buộc của hàng không dân dụng.

## Các quyết định cần thử trước khi dựng toàn bộ

| Bài thử | So sánh | Điều kiện để tiếp tục |
|---|---|---|
| Hai thành phố | Nối liền địa hình hoặc tải vùng đích trong chặng đường dài | Có thể đến nơi, đi bộ, thuê phòng, đặt vé về và khôi phục sau tải lại. Đo bộ nhớ khi qua lại nhiều lần. |
| Sân bay | Dùng đường băng cũ hoặc mở rộng hành lang bay ở rìa bản đồ | Máy bay thử cất và hạ cánh hai chiều, đủ tầm nhìn khi tiếp cận, không xuyên địa hình. Không phá lịch TX246 và bốn ca hiện tại. |
| Sông và biển | Chuyển động theo tuyến, hỗ trợ giữ hướng hoặc tự điều khiển | Kiểm thử bến hẹp, dòng chảy, cầu nâng, tàu đi ngược chiều, cập bến và trả khách. |
| Đồng hồ | Lịch game tăng tốc và thời gian thực của TX246 | Mỗi chuyến có mã và mốc khởi hành ổn định. Đổi giờ, ngủ, tải lại và đổi vùng không tạo thêm vé hay thưởng. |
| Đất thương mại | Lô ven đường có sẵn hoặc nối thêm đường vào | Kiểm tra nhiều bản đồ sinh tự động, bãi xe, lối người đi bộ và xe dịch vụ. Không chồng nhà, chiếm đường hoặc phá điểm GPS cũ. |

## Chuyến đi mẫu dùng để nghiệm thu

1. Nhân vật mới chưa có ô tô làm một ca pha chế, nhận tiền vào ví và gọi taxi đến bến xe.
2. Mua vé xe đò, chọn ghế, nhìn ra cửa sổ, xuống tại thành phố biển. Đi đò ngang rồi quay lại bằng chuyến khác.
3. Đi tàu ra đảo, chụp ảnh, nghỉ qua đêm và về cảng. Ghé trung tâm thương mại, mua quà và nhận hóa đơn.
4. Gọi xe ra sân bay, gửi hành lý, lên chuyến về thành phố ban đầu, lấy hành lý và tìm lại xe cá nhân nếu đã gửi xe.
5. Chạy lại từng tuyến trong vai tài xế, người lái đò, thuyền trưởng và phi công. Kiểm tra cách tính tiền riêng cho người mua vé và người nhận ca.

## Phạm vi và kiểm tra chung

- Bản đầu ưu tiên chơi đơn với NPC. Cho chọn ngồi trọn chuyến hoặc tua phần đường dài khi làm hành khách. Với người đang lái, chỉ có hỗ trợ điều khiển và cách kết thúc ca rõ ràng.
- Mỗi vé có tuyến, lượt, điểm lên xuống, ghế nếu áp dụng, giá đã chốt và trạng thái. Kiểm tra hết chỗ, trễ chuyến, đổi bến, hoàn tiền, chuyến bị hủy và mất mạng giữa lúc thanh toán. Không trừ tiền hay trả lương hai lần. Có cách trở về an toàn nếu hết tiền hoặc lỡ chuyến cuối.
- Tiến độ khách chơi cục bộ tách khỏi tài khoản online. Với tài khoản, máy chủ xác nhận biến động ví, sức chứa và chặng đã hoàn tất. Giữ bản lưu cũ, không tự chuyển xe riêng khi người chơi mua vé đi bộ.
- Mỗi phase cần kiểm thử logic, Chrome bàn phím và cảm ứng, kiểm tra va chạm, lưu và khôi phục. Thêm kiểm thử giao dịch khi thay đổi dữ liệu. Đo FPS, P95, RAM và thời gian chuyển vùng trên cùng cấu hình. Ghi riêng kết quả điện thoại thật.
- Chưa quyết định kích thước đường băng, số tiền vé, mức lương hay giá thuê mặt bằng. Chốt sau khi thử hành trình và đối chiếu sức mua hiện tại.
