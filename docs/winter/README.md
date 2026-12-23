# Công viên tuyết Hồ Sen

Trong Hành trình của tôi, mở **Esc → GPS sân tuyết Hồ Sen**. Dừng ở lề đường và xuống xe. Khi nhìn từ đường vào cổng chính, quầy trọn gói nằm bên phải. Đến vòng vàng hoặc hàng rào trước quầy, nhấn **Enter** hoặc chạm **Xếp hàng**. Nhân vật tự đi đến cuối hàng và tiến lên theo lượt. Nhấn lại trong khi chờ để rời hàng miễn phí. Tại quầy, nhấn **Mua vé** hoặc **Enter** để xác nhận trả 10.000 ₫ tiền game cho một lượt. Chọn **Trọn gói 300.000 ₫** để chơi cả 24 trò bao nhiêu lần tùy thích trong lần ghé này. Mỗi lần chơi vẫn xếp hàng và qua soát vé. Vé hết hiệu lực khi rời khuôn viên hoặc kết thúc phiên chơi. Hành trình cáp treo không làm mất vé trọn gói.

Sau khi đưa tiền và nhận vé, nhân vật tự đến nhân viên soát vé rồi chờ chuyến. Vé lẻ dùng một lần cho trò đã chọn. Nhấn Enter khi đang chờ chuyến hoặc đang chơi để rời trò. Vé đã soát không được hoàn lại. Tài khoản online cần [migration 070](../../supabase/migrations/202612210070_winter_tickets.sql) sau 069, tiếp theo là [migration 071](../../supabase/migrations/202612210071_park_pass.sql) và [migration 072](../../supabase/migrations/202612210072_sky_loop.sql). Sau 072, chạy [migration 073](../../supabase/migrations/202612210073_lotus_rides.sql) để máy chủ nhận diện 10 quầy trên đại lộ. Sau đó chạy [migration 074](../../supabase/migrations/202612210074_aqua_slides.sql) cho bốn quầy đường trượt nước.

## Bản đồ công viên

Trong Hành trình của tôi khi đi tự do, nhấn **Esc → Bản đồ công viên** hoặc mở bản đồ bằng **M** và chọn **Bản đồ công viên**. Trên điện thoại, chạm Menu. Chọn ghim hoặc tìm theo số quầy, tên trò hay tên khu, có thể gõ không dấu. Nhấn **Dẫn đường** để trở lại game.

| Số quầy | Điểm đến |
| --- | --- |
| 01 | Vé trọn gói |
| 02–11 | 10 trò ở sân tuyết |
| 12 | Cáp treo Vịnh Ngọc |
| 13–22 | 10 trò thuộc 5 khu trên đại lộ |
| 23–26 | 4 đường trượt nước |
| 27 | Vườn thú, thủy cung và sân khấu cá heo |

GPS đưa xe tới đường gần cổng sân tuyết hoặc lối vào phía nam. Dừng và xuống xe, đi theo mũi tên và đường vàng trên bản đồ nhỏ đến hàng chờ. Nhấn **Enter** để xếp hàng. GPS dừng khi vào đúng hàng. Dùng **Dừng GPS** khi đi bộ hoặc **Xóa đích** trên bản đồ thành phố để hủy.

## Vườn thú và thủy cung

Tại quầy **27**, nhấn **Enter** để xếp hàng, rồi nhấn lần nữa tại quầy để mua vé 10.000 ₫. Vé trọn gói công viên còn hiệu lực đã bao gồm khu này. Theo lối giữa qua tám khu nuôi đến hành lang kính và khán đài. Quay lại cổng để ra ngoài. Mỗi lần vào lại cần vé mới nếu chưa có vé trọn gói.

Đến gần máng màu xanh viền vàng dọc hàng rào hoặc máy thả thức ăn ở giữa hành lang thủy cung. Nhấn **Enter** hoặc chạm **Cho … ăn**. Thức ăn đã bao gồm trong vé. Mỗi lượt kéo dài 7 giây. NPC cũng cho ăn khi tham quan.

Đến một trong bốn hàng ghế bên trái hoặc bên phải sân khấu rồi nhấn **Enter** để ngồi. Nhấn lại để đứng lên. Sau hiệu lệnh của huấn luyện viên, hai cá heo lần lượt biểu diễn nhảy qua vòng và đẩy bóng. Tiếng vỗ tay phụ thuộc vào khoảng cách và âm lượng môi trường.

Cá heo diễn lúc **9h, 12h, 15h, 18h và 21h** theo đồng hồ game. Mỗi suất kéo dài 45 phút trong game, tương ứng 30 giây khi chạy ở tốc độ mặc định. Ngoài giờ diễn vẫn xem được cá heo bơi.

Tài khoản online cần [migration 078](../../supabase/migrations/202612210078_wildlife.sql) sau 077 để mua vé tại quầy 27.

### Safari phía sau hồ cá heo

Chọn **Esc → Bản đồ công viên → 27**. Có thể tìm bằng tên loài, chẳng hạn “te giac” hoặc “sua mat trang”. GPS chỉ tới quầy. Sau khi vào cổng, đi hết đường giữa qua thủy cung, men theo lối sát hồ cá heo có biển Safari, rồi rẽ theo mũi tên. Vé vào vườn thú đã bao gồm phần này.

| Cặp sinh cảnh tính từ cổng Safari | Loài và môi trường sống |
| --- | --- |
| 1 | Tê giác trắng ở thảo nguyên keo, hà mã trong đầm lau sậy |
| 2 | Hổ Bengal trong rừng gió mùa, lạc đà hai bướu ở ốc đảo cát đỏ |
| 3 | Kangaroo đỏ ở đồng cỏ Úc, gấu nâu trong rừng thông núi đá |
| 4 | Cá sấu ở rừng ngập nước, đà điểu ở đồng cỏ khô |
| 5 | Sứa mặt trăng trong bể biển sâu, cá đuôi gai xanh ở rạn san hô |

Hà mã và cá sấu tự xuống nước và trở lại bờ. Khách quan sát từ đường đi. Hồ nuôi và bể biểu diễn có rào chắn. Muốn bơi, sang công viên nước. Máng ăn và máy thả thức ăn vẫn ở khu tham quan ban đầu.

## Đại lộ Hồ Sen

Từ cổng chính nhìn vào công viên, rẽ trái theo biển **Đại lộ Hồ Sen**. Đi dọc đường lát màu vàng qua dãy nhà gỗ, sau đó chếch phải vào cổng hồng. Mở **M** để xem vị trí từng khu. Đi ngược theo biển **Cổng chính • Sân tuyết** để trở về. Vé trọn gói vẫn có hiệu lực trên đại lộ.

| Từ sân tuyết đi về phía nam | Bên phải | Bên trái |
| --- | --- | --- |
| Vườn cổ tích | Kỳ lân diệu kỳ · vòng quay nhấp nhô | Bí ngô bay · vòng quay thẳng đứng |
| Rừng phiêu lưu | Đại bàng vượt thác · lượn lên cao | Tháp đền cổ · rơi tự do |
| Vịnh san hô | Cá heo lướt sóng · ray nhấp nhô | Bạch tuộc xoay · ghế tự xoay quanh trụ |
| Đỉnh sấm sét | Tàu lượn dung nham · ray dốc | Búa sấm sét · đu theo vòng cung |
| Quảng trường ánh sao | Tên lửa ngân hà · phóng lên cao | Quỹ đạo sao băng · xoay ghế khi bay |

Hai trò trong mỗi khu có quầy vé riêng. Đến hàng chờ cạnh quầy có biển tên trò rồi nhấn **Enter**. Khi lên ghế, nhân viên kiểm tra dây trước khi trò khởi hành. Giữ chuột trái và kéo để nhìn quanh, nhấp đúp để nhìn thẳng.

Phase 63.1 bố trí 5 khu dài 48 m, rộng 62 m mỗi khu. Phase 63.2 dùng hai lô 18 × 24 m mỗi khu cho 10 trò mới. Dữ liệu mặt bằng nằm trong `src/game/lotus-park.js`. Chạy `CHROME_CHANNEL=chrome AVENUE=1 node tests/integration/snow-park.mjs` để kiểm tra các điểm dọc đường.

## Công viên nước Hồ Sen

Đi tiếp về phía nam qua Quảng trường Ánh Sao, vòng qua vương miện đến cổng có hai phao đỏ. Bản đồ M đánh dấu các hồ, sông và khu trượt.

- **Hồ bơi sáu làn và hồ tạo sóng** mở tự do. Bước từ bờ vào nước, dùng WASD hoặc phím mũi tên để bơi. Giữ Shift để bơi nhanh. Bơi thẳng về thành hồ để tự chống tay, nhấc gối và trèo lên khi lối ra trống.
- **Nhảy xuống hồ** bằng Enter hoặc chạm nút cùng tên khi đứng sát mép và hướng vào vùng nước đủ sâu. Bạn vẫn có thể đi bộ xuống nước.
- **Lặn và ngoi thở** bằng Enter hoặc chạm nút đang hiện. Có thể bơi trong lúc lặn. Camera theo nhân vật xuống đáy hồ và trở lại mặt nước khi ngoi lên. Kéo để nhìn quanh. Trong hồ sáu làn có vạch đáy và phao phân làn. Ngoài biển, tia sáng xuyên qua sóng, tạo vệt sáng chuyển động trên cát và san hô. Cá bơi thành đàn, rùa biển và cá đuối di chuyển quanh rạn. Sau 6 giây hoặc khi tới vùng nông, nhân vật tự ngoi lên. Ở bãi biển trên đảo, đi bộ qua bờ thoải. Hồ nuôi và hồ cá heo không mở cho người bơi.
- **NPC** ở đầu hồ sáu làn luân phiên nhảy, lặn, lấy hơi và trèo lên. Người bơi ở các đảo cũng lặn và ngoi thở.
- **Sông lười** bao quanh đảo nghỉ. Thả phím ở đoạn nước sâu để nổi trên phao và trôi theo dòng. Bơi ngang dòng để lên đảo hoặc trở lại bờ ngoài.
- **Bốn đường trượt** gồm Lốc xanh 10 m, Tia nắng 13 m, Dải lụa 9 m và Bão tím 15 m. Đến quầy hoặc chân thang, nhấn Enter để xếp hàng, xác nhận mua vé khi tới lượt. Vé lẻ 10.000 ₫ hoặc dùng vé trọn gói. Nhân vật tự lên thang và trượt xuống hồ tiếp nước. Khi chạm nước, người chơi điều khiển bơi trở lại.
- Kiểm tra bằng `node --test tests/aqua.test.js` và `CHROME_CHANNEL=chrome AQUA=1 node tests/integration/snow-park.mjs`.

## Phố ẩm thực và Sen Retreat

Khi lái tự do, chọn **Esc → GPS ẩm thực & nghỉ dưỡng** hoặc chọn **Ẩm thực & nghỉ dưỡng Hồ Sen** trên bản đồ M. Đi bộ từ Quảng trường Ánh Sao qua vạch sang đường ở phía đông. Vé trọn gói vẫn có hiệu lực khi qua lối này. Đồ ăn và tiền phòng tính riêng bằng tiền game.

| Địa điểm | Lựa chọn |
| --- | --- |
| Bếp Sen | Cơm gà lá sen 45.000 ₫, phở bò 40.000 ₫ |
| Bến Cá | Cá nướng 85.000 ₫, tôm hấp 95.000 ₫ |
| Vườn Trà | Trà sen 18.000 ₫, nước ép dứa 25.000 ₫ |
| Sen Retreat | Phòng 101 Vườn sen 120.000 ₫, phòng 102 Ánh trăng 200.000 ₫, villa Cọ vàng 320.000 ₫ |

- Đến bàn giữa có biển Gọi món, nhấn Enter hoặc chạm nút tương tác. Chọn món để thanh toán, chờ nhân viên mang ra bàn. Dùng xong hồi đầy thể lực và tăng tốc chạy trong 90 giây.
- Đến quầy lễ tân, nhấn Enter và chọn phòng để thanh toán. Đi vòng qua quầy tới phòng có tên tương ứng. Cửa tự mở khi đến gần. Chìa khóa chỉ dùng trong phiên hiện tại. Đến cạnh giường và nhấn Enter để ngủ đến 6h sáng kế tiếp, hồi thể lực và trả phòng tại sảnh.
- Máy chủ cần [migration 075](../../supabase/migrations/202612210075_sen_resort.sql) sau 074. Chạy `node --test tests/resort.test.js` và `CHROME_CHANNEL=chrome RESORT=1 node tests/integration/snow-park.mjs` để kiểm tra.

## Lễ hội pháo hoa

Đèn lễ hội sáng từ **19h30 đến 23h** hằng ngày. Ba suất pháo hoa bắt đầu lúc **20h, 21h và 22h** theo đồng hồ trong game. Mỗi suất dài 30 phút trong game, tương đương khoảng 20 giây chơi. Khi chơi một mình, có thể chọn **Giờ trong game** để xem ngay.

- Tại **Quảng trường Ánh Sao**, đứng giữa lối đi và nhìn dọc đại lộ về phía bắc. Ở **San Hô, Hải Âu và Ngọc Trai**, đi qua hàng dù và nhìn ra biển phía đông.
- Từ du thuyền hoặc cabin, kéo chuột hay vuốt màn hình để tìm các điểm bắn quanh vịnh. Tầm nhìn thay đổi theo vị trí và hướng di chuyển. Đứng yên ở khu khán giả để camera mở rộng góc nhìn. Tùy chọn giảm chuyển động giữ nguyên góc camera và giảm mật độ pháo hoa.
- Xem miễn phí. Vé tàu và cáp treo vẫn tính theo chuyến như thường lệ. Tiếng nổ đi theo mức âm thanh môi trường và đến trễ theo khoảng cách.
- Từ 8h, gia đình chơi chuyền bóng và nhóm bạn chụp ảnh. Trước mỗi suất, các nhóm khác đi đến chỗ xem, giơ điện thoại, vẫy que sáng và tản đi sau màn cuối.

## Cáp treo Vịnh Ngọc

Đi sang phải khoảng 18 m từ cổng chính đến biển **Ga Vịnh Ngọc**. Đến vòng tròn hoặc hàng chờ, nhấn **Enter** để xếp hàng và xác nhận tại quầy. Vé riêng 50.000 ₫ cho một vòng, kể cả khi đã có vé trọn gói.

Cứ 24 giây có một cabin về ga. Cabin dừng 10 giây, mở cửa trượt để trả khách trước rồi mới đón khách. Nếu đã qua lượt lên, nhân vật đợi chuyến kế tiếp. Một vòng dài 2,42 km mất 4 phút 24 giây nếu ngồi suốt tuyến, kể cả thời gian dừng ở 4 ga.

Khi qua cửa và ngồi xuống, bạn nhìn ra ngoài qua kính. Giữ chuột trái và kéo để nhìn quanh 360° hoặc vuốt trên màn hình cảm ứng. Cuộn chuột để thu phóng, nhấp đúp để nhìn thẳng lại. Khi xuống ga, camera tự trở về góc nhìn thứ ba.

Tuyến đi qua Hồ Sen và phố thị, bến phà, cao tốc, các đảo trong vịnh, hải đăng và thuyền buồm, rồi trở về ga. Cabin tự trả khách tại điểm xuất phát.

### Tham quan ba đảo

Từ **Hồ Sen → San Hô → Hải Âu → Ngọc Trai → Hồ Sen**. Khi thấy tên đảo sắp tới, nhấn **Enter** hoặc chạm **Xuống đảo** trước khi cửa mở. Nhấn lại để hủy yêu cầu trước lúc bước ra. Tại đảo, trở lại chân dốc ga và nhấn **Enter** để đi tiếp miễn phí theo cùng chiều. Vé kết thúc khi về Hồ Sen.

- **San Hô** có vòm san hô đỏ, **Hải Âu** có cánh buồm đôi và **Ngọc Trai** có vỏ sò tím. Từ ga đi về đông qua hàng dù để xuống nước. Đi qua mép cát sẽ tự chuyển sang bơi. Dãy phao đánh dấu giới hạn bãi tắm.
- **Du thuyền** chạy theo vòng San Hô → Hải Âu → Ngọc Trai → San Hô. Từ ga đi theo cầu gỗ khoảng 35 m về phía tây. Đứng ở hàng chờ trước quầy, nhấn **Enter**, đến lượt nhấn **Enter** lần nữa. Vé 30.000 ₫ mỗi chặng, bán riêng tại từng bến. Tàu khởi hành mỗi phút trong mô phỏng, tự trả khách ở đảo kế tiếp. Kéo chuột hoặc vuốt để ngắm cảnh trên tàu.
- Chuyến tham quan và quyền lên lại cabin chỉ giữ trong phiên đang chơi. Tài khoản online cần [migration 076](../../supabase/migrations/202612210076_island_yachts.sql) sau 075 để thanh toán vé tàu.

## Ngồi trên 20 trò chơi

Sau soát vé, nhân vật bước lên và chuyển sang góc nhìn thứ nhất. Nhân viên cúi kiểm tra khóa dây hoặc khóa giày trượt tuyết. Khi trò dừng, nhân viên mở khóa, nhân vật bước xuống và camera trở về góc nhìn thứ ba.

Giữ chuột trái và kéo để nhìn quanh 360°. Nhấp đúp để nhìn thẳng. Khi trượt tuyết, dùng A và D để đổi hướng độc lập với góc nhìn.

## Khách và nhân viên

Mỗi trò có một quầy vé và một nhân viên vận hành bên bàn điều khiển. Đèn xanh báo giờ lên trò, đèn đỏ báo trò đang chạy. Khách xếp hàng, nhận vé, chờ chuyến và rời ghế khi về ga. Mỗi trò có một nhân viên soát vé ở lối vào.

Công viên có 5 người trượt băng, các nhóm khách luân phiên ở 20 trò, ga cáp treo và quầy trọn gói. Game chỉ vẽ những người trong tầm nhìn theo khoảng cách và cấu hình đồ họa.

| Trò chơi | Cách chơi |
|---|---|
| Tàu vòng quanh công viên | Lên toa ngắm cảnh trên đường ray trên cao. |
| Tàu lượn Bắc Cực | Theo đường ray qua các đoạn lên dốc và đổ đèo. |
| Tháp rơi tự do | Lên cao 25 m rồi thả xuống. |
| Đu quay dây văng | Ghế nâng lên và văng ra ngoài khi vòng quay tăng tốc. |
| Trượt tuyết | Đợi kéo lên đỉnh, dùng A và D hoặc trái và phải để lách qua các cổng cờ. |
| Vòng quay Ánh Dương | Ngắm sân tuyết từ cabin vòng quay. |
| Thuyền hải tặc | Đung đưa theo vòng cung bên trong đường tàu lượn. |
| Phi đội tầng mây | Máy bay xoay quanh trụ, nâng hạ theo nhịp. |
| Tách trà xoay | Ngồi trong tách trên mâm quay. |
| Khinh khí cầu | Bay lên 26 m rồi hạ xuống sân. |
| Nhặt sao | Đi bộ qua 5 ngôi sao trên sân băng. Rời xa công viên để chơi lại. |

Chế độ **Theo mùa** trong Hành trình của tôi cho tuyết rơi từ 1/12 đến hết 6/1 theo lịch trong game khi bật trang trí Giáng sinh. Có thể chọn thời tiết khác trong cài đặt. Sân tuyết mở quanh năm.

## Lái xe theo GPS

Chọn đích hoặc nhận đơn, lên xe rồi bấm **Tự lái GPS**. Nhấn **Tiếp quản xe**, đánh lái, ga hoặc phanh để trở lại điều khiển tay. Mỗi chặng cần bật riêng. Người chơi xác nhận nhận hàng, giao hàng hoặc đón khách. Khi gặp chướng ngại hoặc tuyến bị chặn, có thể cần tự lái qua đoạn khó. Tính năng dành cho lái xe một người, ngoài giải đua và hướng dẫn.

Thử cả luồng mua vé bằng `CHROME_CHANNEL=chrome node tests/integration/snow-park.mjs`. Thêm biến môi trường SEATS=1 để bỏ qua hàng chờ và tua qua từng giai đoạn của 20 trò. Dùng thêm LOTUS=1 cùng SEATS=1 để chỉ thử 10 trò mới. Ảnh kiểm tra nằm trong `test-results/winter/`.

## Đo hiệu năng đêm hội

Chạy từ thư mục dự án trên máy phát triển.

```sh
source "$HOME/.bash_profile"
CHROME_CHANNEL=chrome FESTIVAL=1 PARK_BENCH=1 node tests/integration/snow-park.mjs
```

Chrome dùng khung nhìn cảm ứng 844 × 390, DPR thiết bị 2, đồ họa thấp, bật trang trí Giáng sinh. Bài đo tắt tự điều chỉnh để so sánh cùng cấu hình, lấy 45 mẫu sau 9 khung làm nóng trong đoạn cao trào tại bãi San Hô và Quảng trường Ánh Sao. Kết quả là khoảng cách giữa các khung hình theo requestAnimationFrame, số lệnh vẽ, tam giác và điểm trong lượt vẽ. Bài thử cũng kiểm tra tín hiệu điều khiển âm lượng khi tạm dừng, phát tiếp và tắt tiếng.

Trên điện thoại, bật tự điều chỉnh đồ họa nếu FPS không ổn định. Để đánh giá khi máy nóng, chơi qua nhiều suất và xoay camera giữa khu đông người, biển và bầu trời. Phép đo Chrome trên máy tính chưa phản ánh giới hạn nhiệt và GPU của từng điện thoại.

## Đoàn linh vật Hồ Sen

Mở **Bản đồ công viên**, chọn dòng có ngôi sao để tìm quầy gần điểm dừng hiện tại hoặc sắp tới của đoàn. Cũng có thể tìm “linh vật”, “tung hứng” hoặc tên của một nhân vật. GPS đưa tới quầy cố định. Nếu đoàn đã đi, xem lại chỉ dẫn trên đại lộ.

Thỏ Sen, Gấu Mật và Chim Bông cùng hai nghệ sĩ đi từ Vườn cổ tích qua Rừng phiêu lưu, Vịnh san hô, Đỉnh sấm sét tới Quảng trường ánh sao rồi quay lại. Ở mỗi điểm, nghệ sĩ tung hứng trong 10 giây đầu, sau đó là 8 giây tạo dáng. Đoàn đi sang khu kế tiếp trong 30 giây. Tính theo thời gian mô phỏng, một vòng kéo dài 6 phút 24 giây.

Đi bộ đến gần đoàn trong phạm vi 6 m rồi chọn **Chụp ảnh nhóm**. Khung ảnh lấy cả người chơi và linh vật. Có thể kéo đổi góc, chỉnh ánh sáng, chọn tỷ lệ và lưu ảnh. Hoạt động này miễn phí.

## Album du lịch cá nhân

Trong **Điện thoại → Máy ảnh**, chọn **Lưu vào album** cho ảnh góc nhìn hiện tại hoặc mở **Chụp ảnh điện ảnh** để chỉnh bố cục. Chọn **Album** để xem ảnh mới nhất trước, mở ảnh lớn, tải JPG hoặc xóa có xác nhận.

Mỗi hồ sơ có tối đa 60 ảnh trong IndexedDB của trình duyệt trên thiết bị đang chơi. Những người cùng dùng hồ sơ khách trên cùng trình duyệt dùng chung album khách. Ảnh không đồng bộ lên máy chủ. Tải JPG trước khi xóa dữ liệu trang hoặc đổi máy. Khi album đầy, game giữ ảnh cũ và yêu cầu người chơi tự chọn ảnh cần xóa.

### Kiểm tra 63.13 và 63.14

Chạy `source "$HOME/.bash_profile" && npm run dev` để chơi cục bộ. Các lệnh kiểm tra từ thư mục dự án gồm

```sh
source "$HOME/.bash_profile"
npm test
npm run build
CHROME_CHANNEL=chrome PARADE=1 node tests/integration/snow-park.mjs
```

Mã chính trong `src/game/parade.js`, `src/lotus-parade.jsx`, `src/lotus-avenue.jsx`, `src/park-map.jsx`, `src/park-map.css`, `src/game/travel-album.js`, `src/travel-album.jsx`, `src/travel-album.css`. Tích hợp vào `career.jsx`, `career-phone.jsx`, `dat.jsx`, `simulator.jsx`, `photo-mode.jsx`, `photo-mode.css` và `game/photo.js` trong src. Kiểm thử trong `tests/parade.test.js` và `tests/integration/snow-park.mjs`.

## Chợ đêm Hồ Sen

Trong Hành trình của tôi, mở menu, chọn **GPS chợ đêm, ẩm thực & nghỉ dưỡng**. Đỗ xe tại lối sang đường ở Sen Retreat, đi bộ về phía Phố ẩm thực. Bốn gian có đèn lồng mở từ 18h đến trước 5h theo đồng hồ trong game. Chọn quầy hoặc nhấn Enter ở phía trước để xem giá.

| Gian | Mặt hàng và giá trong game |
| --- | --- |
| Bếp than | Xiên nướng 15.000 ₫, bắp nướng 12.000 ₫ |
| Bánh phố | Bánh tráng nướng 18.000 ₫, bánh bò 10.000 ₫ |
| Chè đêm | Chè hạt sen 20.000 ₫, nước mía 12.000 ₫ |
| Quà Hồ Sen | Thỏ Sen bông 35.000 ₫, đèn lồng 25.000 ₫, bưu thiếp Vịnh Ngọc 8.000 ₫ |

Dùng món hồi thể lực và tăng tốc chạy trong 45 giây mô phỏng. Mỗi quà chỉ mua một lần. Xem bộ sưu tập ở **Điện thoại → Hồ sơ**. Đơn đang mở chưa thanh toán khi qua 5h sẽ không thể mua tiếp.

## Lịch vận hành công viên

Bản đồ hiển thị giờ bảo trì của từng trò và lý do tạm đóng. 24 trò chia thành bốn nhóm, mỗi nhóm sáu trò nghỉ một giờ trong khoảng 0h–4h mỗi ngày. Đây là giờ mô phỏng. Ngoài ca bảo trì còn có các thay đổi sau.

- Mưa tạm dừng tàu lượn Bắc Cực, đu quay dây văng, khinh khí cầu, phi đội tầng mây, tàu lượn dung nham, búa sấm sét và tên lửa ngân hà.
- Sương mù tạm dừng khinh khí cầu, phi đội tầng mây, tháp rơi, tên lửa ngân hà và đại bàng vượt thác.
- Tuyết tạm dừng bốn máng trượt nước.

Nếu trò đóng khi đang chờ mua, người chơi rời hàng và không mất tiền. Giao dịch đã gửi và lượt đã nhận vé được tiếp tục. Vé trọn gói không bỏ qua lịch đóng cửa. Cáp treo, du thuyền, quầy vé cổng và vườn thú không thuộc lịch này.

### Chạy và kiểm tra 63.15–63.16

```sh
source "$HOME/.bash_profile"
npm run dev
# Trong phiên shell khác
source "$HOME/.bash_profile"
npm test
npm run test:db
CHROME_CHANNEL=chrome NIGHT_MARKET=1 node tests/integration/snow-park.mjs
```

Tài khoản online cần migration [079](../../supabase/migrations/202612220079_night_market.sql) sau 078. Vị trí, giá, số dư và quà trùng được kiểm tra ở database. Giờ mô phỏng, thời tiết và lịch bảo trì được xử lý ở client.

Tệp chính trong src gồm game/night-market.js, night-market.jsx, game/resort.js, resort.jsx, resort-menu.jsx, dat-people.jsx, career-phone.jsx, simulator.jsx, world-menu.jsx, game/park-hours.js, game/winter-tickets.js, dat.jsx, park-map.jsx, winter-crowd.jsx, winter-rides.jsx và lotus-machines.jsx. Kiểm thử trong tests/market-hours.test.js, tests/integration/snow-park.mjs và tests/integration/career-pg.mjs.

## Đi đôi ở Hồ Sen

Trong phòng Đoàn xe có khu thành phố, kết thúc nhiệm vụ đoàn và đỗ hai xe gần sân tuyết (−537, 320). Cả hai xuống xe, đi tới ga cáp treo (−554, 302), trong bán kính 9 m. Bảng đoàn hiện tên bạn cùng hai nút mời. Chọn Cáp treo hoặc Du thuyền. Người kia nhấn Nhận lời trong 30 giây. Hai người có 4 giây trước khi khởi hành.

- Cáp treo đi trọn vòng 264 giây và giữ nguyên ghế qua các đảo. Du thuyền chuyển thẳng đến bến San Hô, đi 60 giây tới Hải Âu. Cả hai trở về điểm xuất phát riêng khi hết chuyến. Có thể hủy từ bảng đoàn.
- Đây là hoạt động tham quan miễn phí cho hai người. Không cấp vé, phần thưởng hoặc quyền đi bộ trên đảo. Xe vẫn đỗ tại chỗ. Kênh pose truyền loại chuyến, người nhận và mốc giờ. Mỗi máy dựng hai ghế theo quỹ đạo có sẵn. Hai máy cần đồng hồ hệ thống đồng bộ. Khi mất tín hiệu bạn đồng hành, chặn nhau hoặc rời phòng, chuyến dừng.
- Mã chính nằm ở src/game/park-pair.js, src/game/realtime-convoy.js, src/game/on-foot.js, src/game/sky-loop.js, src/convoy.jsx, src/convoy-cars.jsx, src/dat.jsx, src/sky-loop.jsx và src/island-tour.jsx.

## Đo hiệu năng công viên

Trên máy phát triển, chạy từ thư mục dự án.

```sh
source "$HOME/.bash_profile"
node --test tests/park-pair.test.js tests/park-performance.test.js
FESTIVAL=1 PARK_PAIR=1 PARK_BENCH=1 PARK_LAPS=10 CHROME_CHANNEL=chrome node tests/integration/snow-park.mjs
```

Node nối hai máy khách qua kênh giả lập, kiểm tra khoảng cách ghế ở 30 mẫu/giây, điểm đứng và vật cản. Chrome dùng tín hiệu bạn mô phỏng để thử camera, sau đó luân phiên bãi biển, quảng trường, du thuyền và cáp treo ở chất lượng thấp. Mỗi cảnh lấy 45 khoảng thời gian khung hình sau khi làm nóng. Cuối mỗi vòng, CDP thu gom rác rồi ghi JS heap, số geometry và texture. Ngưỡng cảnh báo tăng trưởng từ vòng đầu đến vòng cuối là 15% cộng 5 đơn vị. Heap không bao gồm toàn bộ RAM của Chrome hay VRAM.

src/primitive-batch.js lưu màu theo từng vị trí trong nhóm vật thể động để bỏ qua lần tải màu không đổi. src/game/park-hours.js tra trực tiếp ca bảo trì và tránh tạo chuỗi trong vòng lặp cập nhật trò chơi. Kịch bản Chrome nằm ở tests/integration/snow-park.mjs.
