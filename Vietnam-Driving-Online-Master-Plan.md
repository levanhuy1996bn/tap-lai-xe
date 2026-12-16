# Thế Giới Tài Xế — Master Plan V1.0

> Một tay lái, vạn hành trình.

**Cập nhật 15/12/2026** · [Lộ trình đã duyệt sau Phase 5.11](#vdo-life). Các phần V1 bên dưới là kế hoạch ban đầu. Phạm vi mới giữ Lý thuyết và sân tập lái tự do riêng, không mở lại kỳ sát hạch.

## 1. Tầm nhìn và phạm vi

Phát triển web game lái xe 3D thế giới mở lấy bối cảnh Việt Nam, trực tiếp trên trình duyệt máy tính, ưu tiên bàn phím và chuột, không yêu cầu cài ứng dụng. Tận dụng source code mô phỏng sát hạch hiện tại, không viết lại những module đang hoạt động. Game miễn phí khi ra mắt; mở rộng multiplayer, nghề nghiệp, tài sản và tùy chỉnh xe theo từng phase.

Các chế độ: Free Driving, Driving School, Driving Test, Career, Multiplayer, Convoy, Daily Challenges. Free Driving không yêu cầu bằng lái; Career có thể yêu cầu bằng tương ứng với phương tiện. Bằng lái chỉ có giá trị trong game, không phải chứng chỉ thật.

### Nguyên tắc cho AI triển khai

- Trước khi sửa code, đọc README, package.json, cấu trúc thư mục, lockfile, schema và các test hiện có. Lập danh sách module tái sử dụng, module thiếu và rủi ro.
- Không tự ý thay framework, xóa tính năng, đổi schema phá tương thích hoặc nâng dependency hàng loạt. Tạo branch riêng cho từng phase.
- Giữ chế độ sát hạch độc lập; dùng chung vehicle controller, camera, input và asset nếu phù hợp.
- Mỗi phase phải chạy được, có test, hướng dẫn chạy local, danh sách file thay đổi và ghi chú phần chưa hoàn thành. Không đánh dấu hoàn tất khi chưa kiểm thử.
- Không hardcode secrets; dùng .env.example. Không commit node_modules, build output hoặc thông tin bí mật.
- Các thông số trong tài liệu là mặc định đề xuất, cần điều chỉnh sau khi đo hiệu năng. Source code chưa được cung cấp nên chưa xác minh module nào đã hoàn thiện.

## 2. Kiến trúc đề xuất

| Thành phần | Công nghệ |
|---|---|
| Web client | Giữ framework hiện tại; ưu tiên Next.js + TypeScript nếu phù hợp |
| 3D | Three.js / React Three Fiber |
| Physics | Rapier hoặc engine hiện tại |
| UI | React, CSS/Tailwind tùy base |
| Database, Auth | Supabase PostgreSQL, Supabase Auth |
| Multiplayer | Node.js + Colyseus / WebSocket |
| Hosting | Vercel cho web; Railway hoặc VPS cho game server |
| Assets | GLB/glTF, texture tối ưu, CDN/object storage khi cần |

Tách domain: world, roads, vehicle, physics, traffic, navigation, missions, economy, license, multiplayer, UI. Game loop không phụ thuộc React render mỗi frame. Dùng fixed timestep cho physics; lưu state UI theo tần suất thấp hơn. Shared package chứa kiểu dữ liệu, world generator và giao thức client/server nếu cần.

## Phase 1 — Open World Engine

### Mục tiêu

Có bản chơi đơn 3D chạy được trên browser, lái xe qua nhiều vùng địa lý mà không gặp ranh giới chunk hoặc đường cụt do lỗi sinh bản đồ.

### 1.1. Audit và tích hợp base

- [ ] Kiểm tra vehicle controller, camera, physics, input, model xe, sa hình, đường trường, lưu tiến trình.
- [ ] Tách logic điều khiển xe khỏi scene sát hạch; tạo scene Free Driving riêng.
- [ ] Giữ nguyên route và save cũ hoặc bổ sung migration có kiểm thử.
- [ ] Tạo menu chọn chế độ và chọn xe mặc định; hỗ trợ guest.

### 1.2. Procedural World

- [ ] Dùng worldSeed + generatorVersion + tọa độ nguyên để sinh thế giới deterministic; không dùng Math.random trực tiếp cho dữ liệu bản đồ.
- [ ] Chia chunk, kích thước thử nghiệm 256 x 256 m; tải vùng gần xe, prefetch theo hướng chạy, unload vùng xa với hysteresis.
- [ ] Sinh mạng đường chính ở cấp vùng lớn trước, sau đó sinh đường nhánh theo từng chunk. Các cổng kết nối biên dùng khóa canonical chung giữa hai chunk; đảm bảo vị trí, hướng, cao độ và số làn khớp nhau.
- [ ] Mạng đường chính phải liên thông; đường cụt chỉ xuất hiện có chủ đích (bãi đỗ, nhà dân, điểm giao hàng). Không tạo lưới đường lặp lại đơn điệu.
- [ ] Có đường cong, ngã ba, ngã tư, vòng xuyến, đường hai chiều, cao tốc, cầu và hầm theo khả năng engine.
- [ ] Sinh biome bằng noise liên tục: thành phố, nông thôn, miền núi, ven biển, khu công nghiệp. Địa hình chuyển tiếp tự nhiên; road mesh bám địa hình, kiểm soát độ dốc và giao cắt.
- [ ] Sinh nhà cửa, ruộng, cây, biển báo và POI bằng seed; không đặt vật thể chắn đường. Spawn xe trên mặt đường hợp lệ.
- [ ] Không lưu toàn bộ bản đồ vào database. Chỉ lưu seed, version, vị trí và các thay đổi cần thiết. Dùng floating origin khi tọa độ lớn; lưu tọa độ thế giới độc lập với tọa độ render.
- [ ] Dùng Web Worker cho phần sinh dữ liệu nặng nếu cần; cache có giới hạn, hủy job cũ khi di chuyển nhanh.

### 1.3. Lái xe và UI

- [ ] WASD/phím mũi tên, phanh, số tiến/lùi, phanh tay, xi nhan, đèn; giữ mapping hiện có nếu hợp lý. Có bảng hướng dẫn và đổi phím.
- [ ] Camera sau xe, cockpit nếu asset hỗ trợ; tránh camera xuyên vật thể. HUD tốc độ, số, nhiên liệu (có thể placeholder ở phase này).
- [ ] Minimap, hướng xe, waypoint, GPS dựa trên road graph; tìm đường A* theo vùng, không sinh toàn thế giới để tìm đường.
- [ ] Reset xe về vị trí an toàn; pause, cài đặt đồ họa, lưu vị trí local cho guest.

### 1.4. Tối ưu và nghiệm thu

- [ ] Instancing, LOD, frustum culling, giới hạn shadow và collider; dispose mesh/material/physics khi unload đúng ownership.
- [ ] Kiểm thử seed giống nhau cho kết quả giống nhau, thứ tự tải chunk khác nhau không làm đổi đường; test biên chunk, giao lộ, độ cao, graph connectivity trên nhiều seed.
- [ ] Lái liên tục ít nhất 30 phút qua nhiều chunk; không rơi khỏi mặt đường do seam, không tăng bộ nhớ vô hạn, không treo khi quay đầu.
- [ ] Mục tiêu thử nghiệm 30 FPS trở lên trên máy cấu hình phổ thông đã ghi rõ; 60 FPS là mục tiêu tối ưu, không phải cam kết. Đo FPS, frame time, RAM và số draw call.

**Deliverable:** Free Driving playable, bản đồ streaming, GPS cơ bản, tài liệu world generator và test. Chưa cần multiplayer hoặc backend kinh tế.

## Phase 2 — Living World

### Mục tiêu

Thế giới có giao thông và hoạt động đủ đa dạng để lái xe thú vị ngay cả khi chơi một mình.

- [ ] Traffic AI dùng lane graph, spawn/despawn ngoài tầm nhìn, giữ khoảng cách, chuyển làn, rẽ, nhường đường, xử lý xe mắc kẹt.
- [ ] Đèn giao thông theo state machine; đồng bộ pha đèn ở các hướng; biển báo, vạch đường, giới hạn tốc độ theo loại đường.
- [ ] NPC xe con, xe tải, xe khách; mật độ thay đổi theo biome và cấu hình đồ họa. Người đi bộ chỉ thêm khi hiệu năng cho phép.
- [ ] Chu kỳ ngày đêm, đèn xe, mưa, sương mù; thời tiết ảnh hưởng tầm nhìn và độ bám ở mức hợp lý.
- [ ] POI có ID ổn định: cây xăng/trạm sạc, garage, showroom, bến xe, kho hàng, cảng, trường lái.
- [ ] Hệ thống nhiên liệu/pin, hư hỏng, sửa xe, cứu hộ; không khiến guest bị kẹt vĩnh viễn.
- [ ] Vehicle config: kích thước, trọng lượng, mô-men, hộp số, bán kính quay, tốc độ, tiêu hao; hỗ trợ sedan, mini car, SUV trước, xe tải/khách/container sau.
- [ ] Dùng model có giấy phép phù hợp hoặc xe hư cấu; ghi nguồn asset và license.

**Nghiệm thu:** NPC đi qua giao lộ và biên chunk ổn định, không tích tụ vô hạn; đèn hoạt động nhất quán; có thể đổ nhiên liệu, sửa xe, chuyển ngày đêm; kiểm thử va chạm và hiệu năng với traffic bật/tắt.

## Phase 3 — Career, Economy & Driving School

### Mục tiêu

Tạo vòng lặp nhận việc → lái xe → hoàn thành → nhận tiền/XP → mua xe → mở khóa nghề mới.

### 3.1. Tài khoản và hồ sơ

- [ ] Google OAuth hoặc email/password; guest có thể chơi thử, liên kết tài khoản theo quy tắc chống nhập save gian lận.
- [ ] Hồ sơ, garage, xe đang sử dụng, tiền ảo VND, XP, cấp độ, lịch sử công việc, bằng lái trong game.
- [ ] Supabase migration, RLS theo owner; public profile chỉ lộ dữ liệu được phép. Không đưa service-role key vào client.

### 3.2. Job Market

- [ ] Giao hàng, taxi, vận tải hàng hóa; mở rộng xe khách/container khi có phương tiện phù hợp.
- [ ] Mỗi job có pickup/dropoff POI, route, khoảng cách, yêu cầu xe/bằng, tiền thưởng, trạng thái và hạn nếu có.
- [ ] State machine offered → accepted → picked_up → delivered → rewarded; hỗ trợ cancelled/failed.
- [ ] GPS dẫn tới điểm nhận và giao; tính chất lượng giao hàng theo quy tắc rõ ràng. Không bắt buộc chạy đúng một tuyến nếu tuyến thay thế hợp lệ.
- [ ] Giá thưởng, giá xe, nhiên liệu và sửa chữa do server quyết định; cân bằng để không phải cày quá lâu.
- [ ] Mua/bán xe, garage, tùy chỉnh cơ bản; không cho bán xe đang làm nhiệm vụ.

### 3.3. Driving School và License System

- [ ] Tích hợp các module đã có: lý thuyết, sa hình, đường trường, DAT, hồ sơ đăng ký và nâng bằng.
- [ ] Bộ 600 câu hỏi cần nguồn hợp pháp, phiên bản và đáp án đã xác minh; không tự tạo dữ liệu rồi gắn nhãn chính thức.
- [ ] Sa hình có vùng kiểm tra, thứ tự bài, điểm và thời gian; kiểm tra kích thước xe, hướng di chuyển, không chỉ tâm xe.
- [ ] DAT theo hạng bằng và quy tắc có thể cấu hình; xác minh yêu cầu thực tế trước khi công bố nội dung đào tạo.
- [ ] Thi đường trường có hiệu lệnh sát hạch viên; kết quả từng bài; chỉ cấp bằng ảo khi đạt điều kiện đã cấu hình.
- [ ] Không đăng ký lại hạng đã có hoặc hạng thấp hơn theo bảng quan hệ hạng bằng; hỗ trợ nâng bằng và lịch sử thi.
- [ ] Free Driving vẫn mở cho mọi người; Career kiểm tra quyền lái xe theo bằng trong game.

### 3.4. Backend chống gian lận

- [ ] Bảng đề xuất: profiles, wallets, wallet_transactions, vehicle_catalog, owned_vehicles, jobs, player_jobs, licenses, exam_attempts, achievements, player_achievements, daily_challenges.
- [ ] Mọi thay đổi tiền/tài sản qua backend transaction; ledger có idempotency key và unique constraint chống nhận thưởng trùng; khóa hoặc cập nhật nguyên tử khi có request đồng thời.
- [ ] Không tin client gửi số tiền, XP, trạng thái hoàn thành hoặc thời gian. Kiểm tra quyền sở hữu, trạng thái, dữ liệu tiến trình, giới hạn tốc độ và thời gian hợp lý.
- [ ] Chơi đơn client-side không thể chống cheat tuyệt đối: tách tiến trình offline khỏi bảng xếp hạng/kinh tế online đáng tin cậy; phần thưởng cạnh tranh cần phiên chơi được server xác minh.
- [ ] Rate limit, audit log, kiểm thử replay, request đồng thời, sửa LocalStorage và gọi API trực tiếp. Reset daily theo UTC, hiển thị giờ Việt Nam cho người dùng.

**Nghiệm thu:** hoàn thành một job từ đầu đến cuối, nhận thưởng đúng một lần, mua xe và tải lại vẫn còn tài sản; người dùng không đọc/sửa dữ liệu riêng của người khác; chế độ sát hạch cũ không bị regression.

## Phase 4 — Multiplayer & Convoy

### Mục tiêu

Người chơi gặp nhau trong cùng thế giới, mời bạn bè bằng link và lập đoàn xe. Bắt đầu với phòng nhỏ, không triển khai MMO toàn cầu ngay.

- [ ] Colyseus room có roomId, seed, generatorVersion, giới hạn người chơi; phòng public/private, invite link, reconnect, leave/kick theo quyền host.
- [ ] Auth token được server xác minh; kiểm tra version client và giao thức.
- [ ] Server giữ trạng thái có thẩm quyền cho phiên online; client gửi input có sequence; prediction/reconciliation và interpolation cho xe khác. Không tin tọa độ client tuyệt đối.
- [ ] Interest management theo chunk; chỉ gửi entity gần người chơi; snapshot/delta, giới hạn tần suất và kích thước message. Thử tick 20 Hz rồi đo và điều chỉnh.
- [ ] Đồng bộ vị trí, hướng, tốc độ, loại xe, đèn, xi nhan, thời tiết và giờ. NPC có thể do server quản lý trong vùng hoạt động; tránh mỗi client tự quyết định va chạm chung.
- [ ] Ghost mode hoặc va chạm có kiểm soát để hạn chế phá game; quy tắc rõ ràng cho spawn và teleport cứu hộ.
- [ ] Convoy: trưởng đoàn, mời thành viên, waypoint chung, danh sách xe, trạng thái sẵn sàng, nhiệm vụ đoàn.
- [ ] Chat text, mute, block, report, lọc spam; không cần voice chat ở MVP.
- [ ] Test tải 10–20 người/phòng, latency/jitter, packet loss, reconnect, server restart, gian lận tốc độ và duplicate session. Đo bandwidth, CPU/RAM, chi phí mỗi phòng.

**Nghiệm thu:** hai người mở cùng link và thấy nhau ở đúng vị trí; lái qua nhiều chunk không lệch bản đồ; reconnect không nhân đôi xe hoặc phần thưởng; phòng đầy và mất kết nối được xử lý rõ ràng.

## Phase 5 — Community & Commercial Release

### Mục tiêu

Phát hành công khai, tăng khả năng chia sẻ và giữ chân người chơi, chỉ mở thanh toán khi hệ thống ổn định.

- [ ] Landing page có nút chơi ngay, hướng dẫn ngắn, SEO và chia sẻ link phòng; tối ưu thời gian tải lần đầu.
- [ ] Daily challenges, achievement, danh hiệu, bảng xếp hạng theo mùa; chỉ dùng dữ liệu online đã xác minh.
- [ ] Chia sẻ ảnh hành trình, thành tích, garage hoặc đoàn xe; không tự đăng lên mạng xã hội.
- [ ] Câu lạc bộ xe, sự kiện cuối tuần, giải thử thách lái xe; quản lý thành viên và báo cáo vi phạm.
- [ ] Công ty vận tải: đội xe, tài xế NPC, hợp đồng; cân bằng thu nhập thụ động và giới hạn khai thác.
- [ ] Tùy chỉnh sơn xe, biển số, nội thất, garage; kiểm duyệt nội dung do người chơi nhập.
- [ ] Premium tùy chọn: cosmetic, garage mở rộng, phòng riêng; không Pay to Win, không bán lợi thế bảng xếp hạng.
- [ ] Nếu tích hợp thanh toán: xác minh webhook, idempotency, order ledger, xử lý refund, phân quyền entitlement server-side; không lưu dữ liệu thẻ.
- [ ] Admin dashboard riêng: catalog, job config, sự kiện, người dùng, moderation, audit, thống kê; RBAC, MFA cho admin nếu khả thi.
- [ ] Chính sách riêng tư, điều khoản, giấy phép asset, xóa tài khoản, backup/restore, monitoring lỗi và quy trình rollback.
- [ ] Theo dõi funnel: tải game → bắt đầu lái → hoàn thành chuyến đầu → quay lại D1/D7 → mời bạn; đo FPS, crash rate, chi phí server. Không giả định game sẽ viral.

**Nghiệm thu:** public beta ổn định, có quy trình hỗ trợ và rollback; phần thưởng/leaderboard không bị thao túng bằng request lặp; thanh toán chỉ bật sau kiểm thử sandbox và đối soát.

## 3. Thứ tự phát hành và phạm vi MVP

| Mốc | Phạm vi |
|---|---|
| Prototype | Phase 1: lái xe, đường liên thông, biome, minimap |
| Alpha | Phase 2: traffic, POI, thời tiết cơ bản |
| Playable MVP | Phase 3: ít nhất một nghề, garage, tài khoản, tích hợp sát hạch hiện có |
| Online Beta | Phase 4: phòng nhỏ, invite link, convoy |
| Public Release | Phase 5: cộng đồng, moderation, tối ưu, thương mại tùy chọn |

Không chờ tất cả phase mới cho người dùng thử. Sau mỗi mốc, lấy phản hồi về cảm giác lái, bản đồ, nhiệm vụ và hiệu năng. Ưu tiên vòng lặp gameplay trước đồ họa siêu thực, MMO lớn hoặc hàng trăm mẫu xe.

## 4. Definition of Done chung

- [ ] Build, lint, typecheck và test liên quan chạy thành công bằng lệnh phù hợp repository.
- [ ] Kiểm thử thủ công trên Chrome desktop; kiểm tra thêm Firefox/Safari nếu khả thi, ghi rõ giới hạn tương thích.
- [ ] Không làm hỏng chế độ cũ; save có version và migration khi cần.
- [ ] Không có secrets trong source; quyền dữ liệu và endpoint được kiểm tra.
- [ ] Ghi kết quả đo hiệu năng, thiết bị, cấu hình, lỗi còn tồn tại; không tuyên bố đã test khi chưa chạy.
- [ ] Cập nhật README, migration, changelog, hướng dẫn deploy và rollback.

## 5. Chỉ dẫn bắt đầu cho AI coding agent

Đọc toàn bộ tài liệu và repository hiện tại. Chỉ triển khai Phase 1 trước. Báo cáo audit, đề xuất cấu trúc file và xác định những phần có thể tái sử dụng. Sau đó thực hiện từng nhóm task nhỏ, chạy test, giữ nguyên tính năng sát hạch. Không tự triển khai Phase 2–5 khi Phase 1 chưa được nghiệm thu. Nếu thiếu asset, dùng placeholder hợp pháp và ghi rõ. Nếu có quyết định kiến trúc ảnh hưởng lớn đến base, trình bày lựa chọn trước khi thay đổi.

**Trạng thái ban đầu:** tài liệu kế hoạch, chưa phải source code đã triển khai. Chưa có repository để xác minh cấu trúc, dependency, tính năng hoàn thành hoặc hiệu năng thực tế.


<a id="vdo-life"></a>
## Phase 5.12–10.0 · Cuộc sống trong thế giới mở Việt Nam

Đã duyệt hướng phát triển ngày 15/12/2026. Đã triển khai bước đầu 5.12 và 5.13. Đã thử 6.0 và 6.0.1–6.0.4 cục bộ. Đã thử 6.1–6.9 cục bộ. Phase 7.0 đã thử cục bộ, còn đo trên điện thoại thật và cân bằng hao mòn. Nền tảng từ 5.11 gồm lái tự do trong Nghề nghiệp, bảng việc, GPS, gara, nhà có điểm đỗ và đoàn xe. Người chơi có thể khám phá mà không nhận việc.

| Phase | Phạm vi | Cách kiểm tra khi bàn giao |
| --- | --- | --- |
| 5.12 | Đường sá, biển báo Việt Nam và bó vỉa | Kiểm tra nút giao, đường cong và ranh giới ô bản đồ theo tiêu chí bên dưới. |
| 5.13 | Va chạm giữa xe người chơi và người đi bộ | Kiểm tra chạy tiến, lùi, tiếp xúc nhẹ và mạnh, tường chắn và khả năng đi tiếp sau va chạm. |
| 6.0 | Nhân vật đi bộ, chạy, camera thứ ba, chọn ngoại hình, lên xuống xe bằng Enter | Dừng xe, xuống bên trống, đi bộ bằng WASD, chạy bằng Shift rồi quay lại. Xe giữ vị trí, độ bền, nhiên liệu và nhiệm vụ. Không xuống khi xe đang chạy hoặc xuyên tường. |
| 6.0.1 | Điều hướng, Trường lái, Gara và Showroom | Giữ liên kết cũ, cho khách xem và lái thử xe. |
| 6.0.2 | Sảnh chính Vietnam Driving Online | Xe, nhân vật, đường phố 3D, camera, ánh sáng và âm thanh tùy chọn. |
| 6.0.3 | Hồ sơ và tiếp tục hành trình | Tách khách với tài khoản, ưu tiên nhiệm vụ, khôi phục Khám phá theo bản lưu. |
| 6.0.4 | Điểm danh, thành tựu và thông báo | Điểm danh một lần mỗi ngày Việt Nam, huy hiệu và tin mới theo hồ sơ trên thiết bị. |
| 6.1 | Xe đạp cũ và xe thể thao, hoạt ảnh đạp chân, nghiêng khi cua, phanh trước và sau, sức bền | Đạp lên dốc tốn sức, thả trôi xuống dốc tăng tốc, dừng rồi dắt xe. Chân theo bàn đạp, ẩn điều khiển động cơ và hộp số ô tô. |
| 6.2 | Khởi nghiệp, phòng trọ, thu nhập, giá xe và nhà, mở khóa theo cấp | Hồ sơ mới hoàn thành đơn xe đạp đầu tiên và tích tiền đổi xe. Kiểm tra hồ sơ cũ cả khách và online không mất tiền, xe, nhà, cấp hay chuyến đang làm. |
| 6.3 | Xe đạp điện, xe máy số, xe tay ga, chở hàng và chở người | Thử sạc, đổ xăng, chống chân, nghiêng xe, đèn và xi nhan. Kiểm tra tải trọng tác động đến tăng tốc và phanh. |
| 6.4 | Điện thoại gồm GPS, việc làm, đặt xe, ngân hàng, nhà đất, chợ xe, tin nhắn, máy ảnh và hồ sơ | Nhận việc, dẫn đường và xem số dư ngay trong chuyến. Không giành phím P của hộp số. |
| 6.4.5 | Hậu kỳ, đường ướt, ánh sáng, tay lái tốc độ cao, giới hạn và biển khu đông dân cư | Đã thử cục bộ bốn cấu hình, hai chiều đường, giữ ga và chỉnh lái ngắn. Còn đo hiệu suất thiết bị thật. |
| 6.5 | Giao báo, bánh mì, trà sữa, xe ôm, đưa đón học sinh, du lịch, nông sản, vật liệu, cứu hộ, xe buýt và thu gom rác | Chọn việc theo phương tiện, ghép nhiều đơn, tự xếp tuyến và xuống xe bàn giao. Tính thưởng từng đơn đúng một lần. |
| 6.6 | Phòng trọ và nhà có nội thất, ngủ chuyển giờ, sân nhiều xe, cho thuê nhà | Vào nhà, đặt đồ, nghỉ, đổi xe và tải lại đúng tài sản, vị trí đỗ và tiền thuê. |
| 6.7 | Sinh hoạt theo giờ và sự kiện theo vùng | Thử chợ sáng, giờ tan học, phố đêm, lễ hội, gia súc, xe hỏng, công trường, cây đổ và ngập. Có đường vòng, giới hạn số sự kiện đồng thời. |
| 6.8 | Kinh doanh gara, quán, cửa hàng, trạm xăng và công ty giao hàng | Thuê tài xế, phân xe, đối soát doanh thu và chi phí, tránh cộng tiền hai lần khi tải lại. |
| 6.9 | Bạn bè, tin nhắn, đi chung xe, thăm nhà, giao hàng nhóm, đoàn phượt, mua bán xe và bảng xếp hạng | Thử hai tài khoản, kiểm tra quyền vào nhà, chuyển quyền sở hữu, chia thưởng và nối lại sau mất mạng. |
| 6.9.1 | Đoàn xe 4 người và bảng tháng trên Supabase, frontend Vercel | Đã chạy migration 021, còn kiểm tra Realtime thật |
| 7.0 | Đồ họa anime, vật lý ô tô và tối ưu | Thử đường mưa, nghiêng thân xe, giảm xóc từng bánh, bụi bẩn, rửa xe, hao mòn và thay phụ tùng. Đo thời gian khung hình khi qua ranh giới vùng đông dân trên máy tính và điện thoại. |

### Lộ trình 7.1–10.0 · Duyệt ngày 15/12/2026

Bản ứng viên hiện tại là [11.0.0](docs/phat-hanh-11.md). Xem [kết quả và giới hạn thử nghiệm Phase 9](TIEN-DO.md). Đã thử chuyến hướng dẫn, bố cục di động và bốn mức đồ họa trên Chrome. Còn đo phiên dài trên điện thoại thật trước khi phát hành 11.0. Còn thử vùng nhiều cây, âm thanh và cảm giác lái trên thiết bị thật. Đã thử nội thất 7.7, đồng bộ nhân vật qua Realtime mô phỏng và kinh doanh 7.8 trên PostgreSQL cục bộ. Đã thử ghép vùng với Realtime mô phỏng và đồng bộ khi mất mạng. Cần xác nhận migration 029 và thử online trên hai thiết bị. Triển khai lần lượt theo bảng. Mỗi đợt ghi kết quả thử vào TIEN-DO.md. Giữ Vercel và Supabase làm nền tảng. Các bước cần thử trên thiết bị thật hoặc môi trường triển khai vẫn phải theo dõi riêng.

| Phase | Phạm vi | Kiểm tra trước khi chốt |
|---|---|---|
| 7.1 | Đồ họa anime thế giới mở, ánh sáng, bóng đổ, cây và mặt đường | So sánh ngày, hoàng hôn, đêm và mưa, kiểm tra độ rõ biển và vạch, đo khung hình |
| 7.2 | Vật lý lái, hộp số, độ bám, ABS và giảm xóc | Đo phanh khô và ướt, giữ ga liên tục, chuyển làn tốc độ cao, thử số tay và tự động |
| 7.3 | Âm thanh từng loại động cơ, môi trường, mưa, còi và va chạm | Kiểm tra theo vòng tua, góc lái, mức âm lượng và tắt tiếng |
| 7.4 | Giao thông AI, vượt, nhường đường và ùn tắc | Thử giao lộ đông xe, người đi bộ và đường hẹp, kiểm tra kẹt xe kéo dài |
| 7.5 | Bản đồ Việt Nam, phố, làng quê và công trình vùng miền | Kiểm tra đường nối, GPS, điểm đến và tải cảnh khi chuyển vùng |
| 7.6 | Nhân vật 3D, ngoại hình, quần áo và hoạt ảnh | Thử đi bộ, lên xuống xe, lưu diện mạo và đồng bộ trong đoàn |
| 7.7 | Nhà ở, nội thất, cửa hàng và sinh hoạt | Thử ra vào, tương tác và lưu trạng thái từng nhà |
| 7.8 | Nghề nghiệp, doanh nghiệp và nhân viên | Đối soát thu chi và tiến trình từ người mới đến chủ doanh nghiệp |
| 7.9 | Gặp gỡ người chơi trong thế giới mở | Thử nhiều tài khoản trên Vercel và Supabase, mất mạng, chặn và báo cáo |
| 8.0 | Đồng bộ dữ liệu, chống gian lận và cân bằng kinh tế | Thử nhiều thiết bị, xử lý xung đột, giao dịch lặp và quyền truy cập |
| 8.1 | Tối ưu điện thoại, FPS, bộ nhớ và tải game | Đo trên thiết bị thật ở nhiều mức chất lượng, thử phiên dài |
| 8.2 | UI/UX toàn game và hướng dẫn người mới | Đi từ lần mở đầu đến chuyến đầu tiên trên cảm ứng và bàn phím |
| 8.3 | [Bảo vệ tiến độ và kinh tế game](PHASE-8.3.md) · Đã thử cục bộ, chờ Supabase | 8.3.1–8.3.7 · Phân quyền, tình trạng xe, hành trình, thưởng, xếp hạng, cảnh báo và khôi phục |
| 8.4 | Xe giao thông 3D · Đã thử cục bộ | Sửa thân xe buýt xanh, thêm xe khách, minibus và xe ben. Còn thử mật độ xe cao trên điện thoại thật |
| 8.5 | Xe chuyên dụng · Đã thử cục bộ | Mua, lái, bán lại ba xe và nhận sáu việc riêng. Còn triển khai SQL 025 sau 024 |
| 8.6 | Hiệu năng 3D · Đã thử cục bộ | Tách gói dựng hình, tải sảnh sau menu, giảm lượt vẽ và hoãn dựng cabin. Còn đo trên điện thoại thật |
| 8.7 | Âm thanh xe · Đã thử cục bộ | Tiếng máy theo xe và tải ga, đồng bộ trường lái và thế giới tự do. Còn nghe thử trên thiết bị thật |
| 8.8 | Hoạt cảnh · Đã thử cục bộ | Enter lên xuống xe, khách lên xuống, đỗ bên phải và bê hàng giao tận tay |
| 8.9 | Kinh tế · Đã thử cục bộ | Cước đường dài, phí giao tận tay và chi phí ô tô theo hồ sơ. Còn chạy SQL 026 sau 025 |
| 9.0 | Rà soát trước Beta | Mở các màn hình chính ở hai kích thước, ghi lỗi tải và tràn ngang |
| 9.1 | Cảm giác lái và giao thông | Thử ga tiến, lùi, đánh lái, phanh, va chạm và phản ứng của xe AI |
| 9.2 | Nghề nghiệp và kinh tế | Kiểm tra từng nghề, thưởng, mua bán xe, gara, nhà và kinh doanh |
| 9.3 | Chơi cùng nhau | Kiểm tra vị trí, nối lại, bạn bè, tin nhắn và thao tác trong đoàn |
| 9.4 | Hiệu năng | Đã thử chế độ tiết kiệm pin, FPS, bộ nhớ JS và tải trang cục bộ. Còn đo RAM tổng, nhiệt và pin khi chơi lâu trên điện thoại thật |
| 9.5 | Bảo mật | Đã thử quyền theo cột, cách ly hồ sơ, chống nhận lặp và đối chiếu giao dịch trên PGlite. Còn đối chiếu quyền trên Supabase thật |
| 9.6 | Giao diện và hướng dẫn | Đã bổ sung hướng dẫn giao hàng và kiểm tra nút khi xoay màn hình mô phỏng. Còn thử cảm ứng thực tế |
| 9.7 | Chi phí vận hành | Đã thử cache tĩnh ở mức cấu hình, giảm lượt đọc và thêm [dự báo chi phí](docs/van-hanh.md). Còn đo trên dự án thật |
| 9.8 | Khôi phục | Đã phục hồi và đối chiếu 24 nhóm dữ liệu trên PGlite. Còn diễn tập bản sao Supabase tách biệt |
| 9.9 | Beta công khai | Đã thử [biểu mẫu và thông báo bản mới](docs/beta.md) cục bộ. Còn chạy 027, triển khai, thu phản hồi và sửa lỗi chặn trên thiết bị thật |
| 9.9.1 | Chống spam góp ý | Đã thử giới hạn, xác minh mô phỏng và dọn dữ liệu. Còn [cấu hình](docs/beta.md) và chạy 028 trên môi trường thật |
| 9.9.2 | Không gian đô thị | Bổ sung công viên, sân chơi, chỉ đường và chi tiết nhân vật. Còn đo trên điện thoại thật trước khi tăng mật độ cảnh |
| 9.9.3 | Công trình đô thị | Đã dựng chung cư, trường học, bệnh viện, siêu thị và thêm chỉ đường |
| 9.9.4 | Hàng quán và phố đi bộ | Đã dựng quán cà phê, chợ, xe hàng rong, đèn lồng và lối đi. Chưa có giao dịch tại quầy |
| 9.9.5 | Sinh hoạt đô thị | Đã thêm cư dân theo giờ và thời tiết tại công viên, chợ, quán cà phê và phố đi bộ trong Khám phá chơi đơn |
| 9.9.6 | Tạo hình và chuyển động | Đã cập nhật khuôn mặt, trang phục, dáng đi, chạy, vẫy tay và bê đồ. Cần đo hiệu năng trên điện thoại thật |
| 9.9.7 | Cảnh quan đô thị | Đã thêm hồ sen, cầu đi bộ, sân bóng đá mini, cầu lông, vòng quay và chi tiết khu dân cư. Cập nhật ánh sáng và mặt đường sau mưa |
| 9.9.8 | Tương tác gần người chơi | Đã có ngồi nghỉ, tập thể dục, bóng rổ, mua và dùng đồ, nhận việc, nạp nhiên liệu và đón trả khách. Chờ chạy [029](supabase/migrations/202612160029_city_supplies.sql) trên Supabase thật |
| 9.9.9 | Hiệu năng | Đã tối ưu sinh bản đồ và phạm vi vẽ cảnh 3D. Đã đo trên Chrome mô phỏng màn hình điện thoại, còn đo FPS và RAM khi lái lâu trên thiết bị thật |
| 10.0 | Phát hành | Bản ứng viên 10.0.0 đạt kiểm thử cục bộ. Còn xác nhận 029, thiết bị thật, hai tài khoản online và theo dõi sau triển khai theo [quy trình phát hành](docs/phat-hanh-10.md) |
| 10.1–10.4 | Môi trường và điều khiển | Tối ưu mobile, cảm giác lái, ánh sáng và giao thông. |
| 10.5–10.8 | Hoạt động trong thế giới mở | Nâng cấp khoang lái và âm thanh, thể thao, tủ đồ, phối xe và kế hoạch mua xe. |
| 10.9 | Đoàn xe | Tập kết, trạng thái tài xế, tin nhanh và hướng dẫn xuất phát. |
| 11.0 | Bản ứng viên | Sổ tay hoạt động và [kiểm tra phát hành](docs/phat-hanh-11.md). Còn thử trên thiết bị thật và dịch vụ trực tuyến. |

<a id="roadmap-11-13"></a>
### Lộ trình 11.1 đến 13.0 · Dự kiến

Giữ Vercel và Supabase. Các phase con bổ sung năm tính năng ưu tiên, giữ nguyên số của các mốc chính. Các mục chưa ghi trạng thái vẫn là kế hoạch.

| Phase | Trọng tâm | Phạm vi |
|---|---|---|
| 11.1 | Hiệu năng · Đã triển khai cục bộ | Đo thời gian tải, FPS và bộ nhớ khi chuyển vùng, rời game. Tối ưu tải cảnh, số lượt vẽ và pin trên điện thoại. |
| **11.1.1** | **Điện thoại trong game** · Đã triển khai cục bộ | Nâng cấp màn hình ứng dụng, giữ GPS, ngân hàng và lịch sử giao dịch, nhận đơn, mua bán xe, máy ảnh, đặt xe, nhà đất và hồ sơ. Kết nối danh bạ với tin nhắn, bổ sung thời tiết và cứu hộ. Kiểm tra thao tác quay lại, màn dọc và ngang. |
| 11.2 | Vật lý lái xe · Đã triển khai cục bộ | Trả lái theo tốc độ, ABS, trượt bánh, chuyển tải và độ bám từng mặt đường. Đồng bộ trường lái, sa hình, khám phá và nghề nghiệp. |
| 11.3 | Đồ họa xe · Đã triển khai cục bộ | Đèn, phản chiếu kính, bánh xe, người lái, bụi và khí thải theo loại xe. |
| 11.4 | Đời sống đô thị · Đã triển khai cục bộ | Hoạt động theo giờ ở công viên, trường, quán, chợ và bãi đỗ. Bổ sung công trình công cộng và tận dụng đất trống sau nhà. |
| 11.5 | AI giao thông · Đã triển khai cục bộ | Chuyển làn, nhường đường, xe máy, người đi bộ, xe buýt, xe ưu tiên và giờ cao điểm. |
| 11.6 | Nhân vật · Đã triển khai cục bộ | Cải thiện ngoại hình, hoạt ảnh lên xuống xe, giao hàng, sử dụng điện thoại và lịch sinh hoạt NPC. |
| 11.7 | Thời tiết · Đã triển khai cục bộ | Mưa trên kính, gạt mưa, vũng nước, sương mù, ánh sáng, sấm chớp và gió. |
| **11.7.1** | **Chụp ảnh điện ảnh** · Đã triển khai cục bộ | Mở từ Máy ảnh. Di chuyển camera tự do quanh xe, chỉnh góc nhìn, độ sâu trường ảnh, thời tiết và giờ chụp. Xuất ảnh về máy. Khi thoát, khôi phục góc lái và giữ nguyên giờ, thời tiết chung của đoàn. |
| 11.8 | Độ xe · Đã triển khai cục bộ | Bảng màu, kiểu mâm, gầm, decal, đèn nội thất, hộp số và hệ thống treo. Lưu nhiều bản phối theo xe, so sánh chi phí và thông số. |
| **11.8.1** | **Biển số cá nhân** · Đã triển khai cục bộ | Mở rộng trình sửa biển hiện tại thành đăng ký trên Supabase. Chuẩn hóa biển, định giá biển đẹp cao hơn, kiểm tra số dư và ghi nhận quyền sở hữu trong cùng giao dịch. Ràng buộc duy nhất để hai người đăng ký cùng lúc chỉ một người nhận biển. Biển lưu trên máy chỉ là bản xem thử. |
| 11.9 | Âm thanh 3D · Đã triển khai cục bộ | Định hướng tiếng xe theo khoảng cách, tiếng môi trường và thao tác trong khoang lái. |
| 12.0 | [Bản ứng viên 12.0.0](docs/phat-hanh-12.md) · Chờ thiết bị thật và dịch vụ online | Kiểm thử hồi quy, hiệu năng thiết bị thật, đồng bộ dữ liệu và phương án quay lui. |
| 12.1 | Luật giao thông · [Đã triển khai cục bộ](docs/duong-pho-12.md) | Chốt, tuần tra, camera, cảnh báo Khám phá, biên bản, uy tín và nộp phạt Nghề nghiệp. |
| 12.1.1 | AI giao thông · [Đã triển khai cục bộ](docs/duong-pho-12.md) | Nhường đường, chuyển làn, tránh vật cản và ùn tắc giờ cao điểm. |
| 12.2 | Sự cố · [Đã triển khai cục bộ](docs/duong-pho-12.md) | Hư hỏng theo vị trí, bảo hiểm, sửa tại chỗ và xe kéo qua điện thoại. |
| **12.2.1** | **Thị trường nhiên liệu** · [Đã triển khai cục bộ](docs/duong-pho-12.md) | Giá xăng trong game đổi theo ngày và theo trạm. Hiển thị giá, trạm sạc xe điện và chi phí dự kiến trên bản đồ. Supabase xác nhận đơn giá khi thanh toán. Đối chiếu tiền xăng hoặc sạc với cước để xem lợi nhuận chuyến. |
| 12.2.2 | Rửa xe · [Đã triển khai cục bộ](docs/duong-pho-12.md) | Bùn bám theo mặt đường, tiệm rửa tại gara, hiệu ứng xịt nước, đồng bộ độ sạch. |
| 12.3 | Vận tải · [Đã triển khai cục bộ](docs/duong-pho-12.md) | Mở công ty vận tải, tuyển tài xế NPC, phân xe và tuyến, quản lý nhiều ca, lương, kinh nghiệm và lãi ròng. |
| 12.4 | Bất động sản · [Đã triển khai cục bộ](docs/duong-pho-12.md) | Hai lô đất, hai mẫu nhà, xây và cho thuê, nâng gara từ 3 lên 6 rồi 9 ô. |
| **12.4.1** | **Gara đi bộ 3D** · [Đã triển khai cục bộ](docs/duong-pho-12.md) | Xuống xe tại nhà, mở cửa gara, đi bộ quanh các xe đã đỗ trong sân và chọn trực tiếp xe để lái. Kiểm tra quyền sở hữu, xe đang chạy ca và chuyến đang làm trước khi đổi xe. Giữ lối chọn nhanh hiện tại. |
| 12.5 | Xe khách · [Đã triển khai cục bộ](docs/duong-pho-12.md) | Bán vé theo nhóm trên hợp đồng liên tỉnh, thanh toán khi trả khách. |
| 12.6 | Đua xe · [Đã triển khai cục bộ](docs/duong-pho-12.md) | Đua tính giờ 1 hoặc 3 vòng ở Hải Vân, qua cổng, kỷ lục cá nhân trên máy. |
| 12.7 | Nhiệm vụ · [Đã triển khai cục bộ](docs/duong-pho-12.md) | 5 mốc thưởng ngày, tuần và mùa theo tháng. Tự trả cùng chuyến đạt mốc. |
| 12.8 | Chợ xe · [Đã triển khai cục bộ](docs/duong-pho-12.md) | Rao ô tô dự phòng, gỡ tin, mua từ người chơi khác qua điện thoại và gara. Chờ chạy SQL 034 trên Supabase thật. |
| 12.8.1 | Thành phố · [Đã triển khai cục bộ](docs/duong-pho-12.md) | Chợ đêm Bến Trăng, TTTM Vịnh Sao, lịch hoạt động, quầy dịch vụ và chi tiết trường học, bệnh viện, công viên. |
| 12.9 | [Bang hội vận tải · Đã triển khai cục bộ](docs/phat-hanh-13.md) | Hội 12 thành viên, mã mời, phòng riêng và mục tiêu giao hàng nhóm theo tuần. Chờ SQL 036 trên Supabase thật. |
| 12.9.1 | Nhân vật · [Đã triển khai cục bộ](docs/duong-pho-12.md) | Kiểu tóc, dáng mặt, kiểu áo, hoạt ảnh và xem cận mặt. Chờ SQL 035 trên Supabase thật. |
| 13.0 | [Ứng viên 13.0.0 · Chờ thiết bị thật và triển khai](docs/phat-hanh-13.md) | Tối ưu đồ họa, bộ nhớ, tải cảnh và FPS máy yếu. Kiểm thử kinh tế, giao dịch, đồng bộ nhiều người và phát hành. |

### Phase 13.2.1 · Đèn đường ban đêm · Đã triển khai cục bộ ngày 16/12/2026

Ưu tiên trước 13.3. Khi rẽ từ trục chính vào đường nhánh, người lái cần thấy mép đường, vạch kẻ và hướng cua tiếp theo.

- Bố trí đèn dọc đường nhánh và các đoạn trục chính còn tối. Ưu tiên đầu nhánh, giao lộ, khúc cua, khu dân cư, điểm đón trả và lối vào công viên. Kiểm tra khoảng trống để cột không chắn đường, vỉa hè hay cổng nhà.
- Chiếu sáng mặt đường dưới đèn, chuyển vùng sáng mềm khi xe di chuyển. Điều chỉnh theo giờ, thời tiết và mật độ dân cư, tránh lóa khi mưa hoặc sương mù.
- Dùng chung cho Khám phá, Nghề nghiệp và Đoàn xe. Giới hạn số nguồn sáng động gần xe, dùng hiệu ứng nhẹ cho đèn xa và máy yếu.
- Nghiệm thu bằng cách lái cả hai chiều từ đường chính vào nhánh qua khúc cua lúc tối, khi trời khô và mưa. So sánh độ rõ, hiện tượng nhấp nháy và FPS trước và sau trên máy tính, điện thoại và chế độ tiết kiệm pin.


### Phase 13.2.2 · Âm thanh đường phố và radio trong xe · Đã triển khai cục bộ ngày 16/12/2026

- Tách tiếng xe lưu thông và môi trường khỏi công tắc động cơ xe mình. Hồ sơ mới nghe đường phố ở mức vừa sau lần tương tác đầu tiên. Giữ lựa chọn tắt âm của người chơi cũ.
- Tận dụng âm thanh định hướng hiện có. Phân biệt xe máy, ô tô, xe tải và xe buýt bằng tiếng máy, lốp, phanh và tiếng xe vụt qua. Giảm tiếng bên ngoài khi ngồi trong cabin, mở rộng khi đi bộ.
- Chợ và quán cà phê có tiếng trò chuyện tiếng Việt, tiếng rao và nhạc nhẹ phát từ quán. Công viên có tiếng chim, bước chân và bóng nảy. Âm thanh thay đổi theo khoảng cách, giờ và mật độ người, tránh lặp câu liên tục.
- Radio tùy chọn trong xe, cho phép đổi kênh và tắt. Dùng nhạc tự sáng tác hoặc có quyền sử dụng. Tách âm lượng xe mình, giao thông, môi trường và nhạc. Hạ nhạc khi có hướng dẫn hoặc cảnh báo.
- Kiểm tra Khám phá, Nghề nghiệp và Đoàn xe trên máy tính và điện thoại. Thử xe vượt hai bên, dừng ở chợ, xuống xe, rời khu đông người và chuyển tab. Giới hạn nguồn phát đồng thời, tránh chồng tiếng khi mở lại chuyến.

### Phase 13.3 · Phạt nguội và lịch sử vi phạm · Đã triển khai cục bộ 16/12/2026

- Theo dõi đầu xe qua vạch cả hai hướng, đường nhánh tại giao lộ có tín hiệu và xe hai bánh có động cơ. Khám phá và Đoàn xe cảnh báo, Nghề nghiệp lập biên bản.
- Giữ mức phí và giới hạn 10 khoản tồn. Dừng xe, mở Điện thoại → Cứu hộ để nộp phạt. Lưu tối đa 30 biên bản mới với thời gian, xe, loại lỗi và trạng thái. SQL 038 sau 037 cho hồ sơ online. Máy khách phát hiện lỗi, máy chủ ghi thời gian và xử lý phí.

### Phase 13.4 · CSGT và xe tuần tra · Đã triển khai cục bộ 16/12/2026

- Bổ sung nhận diện xe tuần tra, đèn hiệu, động tác ra hiệu tại chốt, biển dừng xe, âm báo và ký hiệu chốt trên bản đồ nhỏ.
- Khi có hiệu lệnh, tấp phải ngoài giao lộ và đứng yên hai giây. Hết 28 giây thì hiệu lệnh kết thúc. Biên bản Nghề nghiệp vẫn phải nộp trong điện thoại. Không tự trừ tiền hay thêm phí khi hiệu lệnh hết hạn.

### Phase 13.5 · Dịch vụ khẩn cấp · Đã triển khai cục bộ 16/12/2026

- Cứu thương dùng xe con, cứu hỏa dùng tải C1, thay lốp lưu động dùng xe con hoặc tải C1. Trang bị theo ca, tiếp tục áp dụng luật giao thông và điều kiện dừng hiện có.
- Tận dụng các trạm hiện có làm điểm điều phối và bàn giao. SQL 039 sau 038 bổ sung điều kiện xe, XP, tuyến, thưởng và đánh giá chuyến cứu thương.

### Phase 13.6 · Sinh hoạt công viên · Đã triển khai cục bộ 16/12/2026

- Khi trời khô, người chạy bộ hoạt động từ 5h đến trước 21h, người dắt chó từ 5h đến trước 10h và từ 16h đến trước 21h, trẻ chơi bóng từ 7h đến trước 19h.
- Dùng giới hạn đám đông theo chất lượng đồ họa của chế độ chơi đơn. Không thêm dữ liệu đồng bộ.

### Phase 13.7 · Nhận ca trong thành phố · Đã triển khai cục bộ 16/12/2026

Nghề nghiệp → Lái tự do → Bản đồ → Nhận ca dịch vụ. Đi bộ vào quầy bệnh viện để nhận ca cứu thương, sảnh TTTM để nhận ca cứu hỏa hoặc siêu thị để nhận ca thay lốp. Kiểm tra giờ mở cửa, xe và XP. Sau khi nhận, GPS dẫn tới điểm bắt đầu hợp đồng. Dùng SQL 039.

### Phase 13.8 · Thử thách thể thao công viên · Đã triển khai cục bộ 16/12/2026

Hoàn thành vòng 5 lượt, đạt ít nhất 3 điểm ở từng môn bóng rổ, bóng đá và cầu lông. Giữ vòng tốt nhất mỗi môn trong chuyến, đánh dấu môn đạt trên bản đồ. Chỉ tính thành tích giải trí, không thưởng tiền hoặc XP.

### Phase 13.9 · Sổ tay và tìm kiếm hướng dẫn · Đã triển khai cục bộ 16/12/2026

- Tìm theo tên hoặc nội dung, hỗ trợ tiếng Việt có dấu và không dấu. Bổ sung hướng dẫn chọn chế độ, mời bạn, nhận ca và thử thách ba môn.
- Đồng bộ sitemap.xml, llms.txt và sổ tay với tên Thế Giới Tài Xế cùng các chế độ Khám phá. Giữ trang Trường lái truy cập được bằng đường dẫn trực tiếp.

### Phase 14 · Thế giới mở và cuộc sống tài xế · Kế hoạch phát hành

Ngày 16/12/2026. Gộp thành sáu bản để kiểm thử và phát hành theo nhóm trên Vercel và Supabase. Mỗi bản cập nhật tài liệu, kiểm thử logic, giao diện máy tính và điện thoại dọc/ngang, kiểm tra tương thích dữ liệu, ghi SQL nếu có và đề xuất commit trước khi phát hành.

| Bản | Phạm vi | Trạng thái |
|---|---|---|
| 1 · Đường sá và cảm giác lái | 14.6 hệ thống treo, 14.6.1 độ cao mặt đường, 14.6.2 va chạm, 14.6.3 điều khiển, 14.6.4 camera, 14.18 tối ưu ban đầu | Đã triển khai cục bộ 16/12/2026 |
| 2 · Thành phố sống động | 14.1, 14.2, 14.4, 14.4.1 và 14.4.2 mật độ giao thông theo giờ | Đã triển khai cục bộ 16/12/2026 |
| 3 · Đồ họa và xe | 14.3, 14.5, 14.7, 14.8 và 14.8.1 ánh sáng, vật liệu, kính và bóng đổ | Đã triển khai cục bộ 16/12/2026 |
| 4 · Cuộc sống và kinh tế | 14.9–14.12, ăn uống và nghỉ ngơi tự nguyện | Đã triển khai cục bộ 16/12/2026 · Cần SQL 040 |
| 5 · Chơi trực tuyến | 14.13–14.16 | Đã triển khai cục bộ 16/12/2026 · SQL 041 · Giữ 4 người, chờ đo mạng thật |
| 6 · Hoàn thiện | 14.17, 14.18 tối ưu tổng thể và 14.19 | Đã triển khai cục bộ 16/12/2026 · Chờ đo trên điện thoại thật |

#### Bản 1 · Tiêu chí kiểm tra

- Đo độ cao sát nhau trên đường nhánh Bến Suối – Nhà mái ngói, giao lộ và trục chính. Giữ vị trí nhà, điểm nhận việc và địa hình đèo.
- Kiểm tra độ nhún qua gờ và lề, phản lực theo khối lượng, tốc độ và góc va chạm. Thử va quệt, đâm trực diện, tách xe khỏi vật cản và va chạm với người đi bộ.
- Kiểm tra đánh lái, ga, phanh, lùi, độ bám đường và camera sau xe khi rẽ hoặc lên xuống dốc. Tái sử dụng xử lý chung giữa các chế độ lái.
- Đo chi phí lấy mẫu địa hình, kiểm tra FPS và bộ nhớ trên trình duyệt ở nhiều kích thước màn hình.

#### Bản 2 và 3 · Phạm vi triển khai ngày 16/12/2026

- **14.1, 14.2, 14.4 và 14.4.2**. Dùng khu phố hiện hữu để giữ tọa độ thế giới. Bổ sung ngõ lát gạch, bảng hiệu, cư dân theo ca và xe hạn chế vượt khi ùn. Đi bộ tới quầy rồi chọn nút tương tác hoặc F. Nội thất hiển thị dưới dạng cảnh 3D tại quầy. Vòm Lá phục vụ bánh mì buổi trưa, phố Ánh Trăng có nhạc buổi tối. Ăn uống tự nguyện.
- **14.4.1**. Âm thanh tổng hợp theo vùng, giờ và khoảng cách. Để nghe nhạc địa điểm, tắt radio xe và bật âm thanh đường phố. Thử gần Vòm Lá từ 6–22h hoặc phố đi bộ từ 20–23h.
- **14.3, 14.5, 14.7, 14.8 và 14.8.1**. Mưa biến thiên đồng bộ với tầm nhìn, âm thanh và mặt đường. GPS tự đổi tỉ lệ, thêm dấu trên vô lăng Xforce, sắc kính gương và bóng tiếp xúc. Va chạm nặng làm lốp biến dạng trực quan. Gara cho xe con phối cánh gió, ốp hông, màu nội thất cùng mâm, đèn và tem. Áp dụng cấu hình lưu trên thiết bị.
- Chưa có nội thất đi bộ tự do cho từng cửa hàng, bản đồ tái tạo địa danh thật hay mô phỏng áp suất lốp. Các bản 5–6 và Phase 15 vẫn trong backlog.

#### 14.1–14.4 · Thế giới và giao thông

| Phase | Hạng mục | Phạm vi dự kiến |
|---|---|---|
| 14.1 | Thành phố Việt Nam | Bổ sung ngõ nhỏ, chung cư, bệnh viện, trường học, cửa hàng tiện lợi, biển hiệu tiếng Việt và cảnh phố đêm. Cho phép đỗ xe, xuống xe và đi vào siêu thị, nhà hàng, trạm xăng, showroom, xưởng sửa chữa và trung tâm thương mại. |
| 14.2 | Giao thông | Xe chuyển làn, vượt, nhường đường và phản ứng với ùn tắc giờ cao điểm. |
| 14.3 | Thời tiết | Mưa lớn, sương mù, sấm chớp, vũng nước và phản chiếu trên mặt đường ướt. |
| 14.4 | Sinh hoạt đô thị | Nhân vật đi làm, ăn trưa, mua sắm, chờ xe buýt và trò chuyện theo địa điểm và thời gian. |

**Cảnh quan tham khảo cho 14.1** gồm phố cổ Hà Nội, đường ven biển Đà Nẵng, cao tốc Bắc – Nam, đèo Tây Bắc và miền Tây với cầu, sông, ruộng lúa.

**Nhịp sống dự kiến cho 14.2 và 14.4** thay đổi theo giờ trong game. Xe đi làm đông từ 6–9h, quán ăn đông từ 11–13h, đường chính dễ ùn tắc từ 16–19h. Phố đi bộ và chợ đêm nhộn nhịp từ 20–23h. Sau nửa đêm, xe thưa dần và một số cửa hàng đóng cửa.

##### Phase 14.4.1 · Âm thanh thành phố · Đã triển khai cục bộ

Mục tiêu là nghe được nhịp sống quanh xe ngay cả khi đỗ và tắt máy. Phát triển từ hệ thống âm thanh theo vị trí hiện có.

- Quán bar, vũ trường và phố đêm hoạt động theo giờ. Khi đi ngang có thể nghe tiếng bass và nhạc EDM vọng ra. Quán cà phê có Jazz, Lofi và Acoustic. Quán nhậu có tiếng cụng ly và trò chuyện.
- Thêm tiếng máy ở công trường, sóng vỗ ven biển, gà gáy và chó sủa ở nông thôn. Phân biệt tiếng mưa trên nóc xe và kính chắn gió.
- Tinh chỉnh tiếng xe chạy ngang theo tốc độ, hướng di chuyển và khoảng cách. Mô phỏng âm thanh nhỏ hơn khi đóng kính và rõ hơn khi xuống xe.
- Kiểm tra lúc đứng yên, khi đi xa nguồn âm, khi chuyển góc nhìn và trên loa điện thoại. Tôn trọng từng mức âm lượng và tránh lấn át cảnh báo khi lái.

#### 14.5–14.8 · Trải nghiệm lái xe

| Phase | Hạng mục | Phạm vi dự kiến |
|---|---|---|
| 14.5 | Nội thất | Chi tiết vô lăng, đồng hồ điện tử, màn hình GPS và gương chiếu hậu. |
| 14.6 | Vật lý xe | Tinh chỉnh hệ thống treo, độ nghiêng khi vào cua, độ bám theo mặt đường và cảm giác phanh. |
| 14.7 | Hư hỏng trực quan | Trầy sơn, móp thân xe, kính nứt, lốp xẹp và khói động cơ. |
| 14.8 | Cá nhân hóa xe | Mâm, cánh gió, bộ ốp thân xe, màu nội thất, đèn trang trí và tem xe. |

#### 14.9–14.12 · Cuộc sống tài xế

| Phase | Hạng mục | Phạm vi dự kiến |
|---|---|---|
| 14.9 | Nhà ở | Đi bộ vào nhà, bật đèn, thay đồ, trang trí và tùy chọn ngủ để chuyển thời gian. |
| 14.10 | Ăn uống và thư giãn | Hoạt động tự nguyện với hiệu ứng phụ trợ theo bảng dưới. |
| 14.11 | Nghề nghiệp | Ứng dụng gọi xe, giao hàng nhiều điểm, xe khách tuyến cố định và hợp đồng dài hạn. |
| 14.12 | Doanh nghiệp vận tải | Thuê tài xế NPC, phân công xe, quản lý lương, doanh thu và bảo dưỡng. |

##### 14.10 · Ăn uống và nghỉ ngơi hoàn toàn tự nguyện

**Người chơi có thể bỏ qua ăn, uống, ngủ và nghỉ trong suốt quá trình chơi.** Không có thanh đói hoặc khát, không nhắc định kỳ và không yêu cầu thực hiện các hoạt động này để nhận việc, lái xe hay mở khóa nội dung. Bỏ qua không làm giảm tốc độ, trừ tiền, giảm XP, mất thưởng hoặc chậm tiến độ cơ bản. Khi hiệu ứng kết thúc, chỉ số trở về mức bình thường.

| Hoạt động tùy chọn | Hiệu ứng đề xuất |
|---|---|
| Uống cà phê | Tăng nhẹ tốc độ chạy bộ trong 5 phút. |
| Uống trà sữa | Nhân vật thể hiện cảm xúc vui vẻ. |
| Ăn phở | Cộng thêm 5% XP nghề nghiệp trong 10 phút, giữ nguyên XP cơ bản. |
| Ăn bánh mì | Hồi thể lực chạy bộ. Thể lực vẫn tự hồi khi không ăn. |
| Ngủ tại nhà | Chủ động tua thời gian đến sáng. |
| Ngồi nghỉ | Nhân vật thư giãn, người chơi có thể ngắm cảnh. |

**Kiểm tra khi triển khai** bằng hai lượt chơi cùng điều kiện, một lượt bỏ qua toàn bộ hoạt động trên. Cả hai phải nhận đủ tiền, XP cơ bản, thưởng nhiệm vụ và quyền mở khóa tương ứng. Chỉ lượt chủ động sử dụng mới có hiệu ứng cộng thêm.

##### 14.11 · Ứng dụng gọi xe

Tài xế bật nhận khách trên điện thoại trong game. Khi có đơn, ứng dụng hiện điểm đón, điểm trả, khoảng cách và giá cước để tài xế nhận hoặc từ chối. Dự kiến có đánh giá, tiền boa và điều chỉnh cước theo giờ cao điểm hoặc trời mưa.

##### Bản 4 · Phạm vi đã triển khai ngày 16/12/2026

- **14.9**. Vào nhà từ cửa khi đi bộ hoặc chọn Nhà ở → Xem nhà 3D. Di chuyển bằng WASD hoặc giữ phím mũi tên trên màn hình. Tủ đồ lưu trên máy. Đặt đèn và đồ đạc ở tab Phòng. Ngủ đến 6h chỉ tua giờ trong game.
- **14.10**. Mua tại Vòm Lá, chợ đêm, phố đi bộ hoặc trung tâm thương mại tùy món. Dùng tại quầy hoặc trên điện thoại → Túi đồ. Phở giá 40.000 ₫, cộng 5% XP nghề làm tròn đến số nguyên trước thưởng đỗ chính xác và an toàn. Cà phê và phở tính theo thời gian thực. Trà sữa giá 25.000 ₫. Sức chạy tự hồi, tốc độ khi hết sức vẫn bằng tốc độ chạy cơ bản.
- **14.11**. Điện thoại → Nhận khách, bật nhận chuyến, từ chối để đổi điểm đến sau 4 giây. Cước cộng 20.000 ₫ khi nhận vào 6–9h và 16–19h theo giờ Việt Nam thực, thêm 15.000 ₫ nếu khách đánh giá 5 sao. Chưa cộng cước mưa. Điện thoại → Việc làm có ghép đơn và ký hợp đồng 5 chuyến thưởng 100.000 ₫, không thời hạn. Mỗi đơn giao xong tính một lượt. Xe khách liên tỉnh chạy vòng 8 điểm, mỗi lần nhận một chặng.
- **14.12**. Công ty vận tải tổng hợp lương, thu, chi, lãi các ca đã giao. Có thể sửa và nạp đầy xe dự phòng rảnh. Dùng lại luồng thuê và phân công tài xế.
- **Triển khai**. Sau 039 chạy [040](supabase/migrations/202612160040_driver_life.sql) trước khi phát hành frontend. Kết quả cần có `driver_life_ready = true`. Không cần thêm biến môi trường. Hồ sơ online lưu hiệu ứng, hợp đồng và tính thưởng trong giao dịch Supabase. Chế độ khách lưu riêng tại máy.

#### 14.13–14.16 · Chơi trực tuyến và cộng đồng

| Phase | Hạng mục | Phạm vi dự kiến |
|---|---|---|
| 14.13 | Sức chứa phòng | Thử tải từ 4 lên 8–12 người mỗi phòng. Chỉ quyết định tăng giới hạn sau khi đo độ trễ, hiệu năng thiết bị và chi phí Supabase. |
| 14.14 | Tương tác | Mở rộng vẫy tay, bắt tay, mời lên xe, ngồi ghế phụ và giao dịch. |
| 14.15 | Sự kiện | Triển lãm xe, thi đỗ xe, đua tính giờ và hành trình xuyên Việt. |
| 14.16 | Bang hội | Gara chung, quỹ hội, nhiệm vụ tuần và bảng xếp hạng bang hội. |

**Bản 5 · 16/12/2026** — Chạy `supabase/migrations/202612160041_convoy_events.sql` sau 040 trước khi phát hành. Kiểm tra hai cột `events_ready` và `guild_ready` đều đúng.

- 14.13. Giữ 4 tài xế/phòng. Chạy `CHROME_CHANNEL=chrome node tools/convoy-load.mjs` để thử một máy khách 1240 × 850 nhận vị trí qua BroadcastChannel trong 8 giây mỗi mức. Với 4/8/12 người, Chrome ghi nhận 60 FPS, thấy đủ 40 đợt mỗi mức, độ trễ p95 đến lần đọc vị trí ở khung hình kế tiếp lần lượt 16/12/25 ms. Đây là nhịp trình duyệt, chưa đo GPU điện thoại, độ trễ qua Supabase hoặc chi phí thực.
- Nếu mọi xe liên tục phát 5 lần/giây, tổng lượt gửi và chuyển tiếp vị trí theo mô hình N² tương ứng 288.000, 1.152.000 và 2.592.000 mỗi giờ một phòng. Nhịp đồng bộ nền 3 giây tương ứng 4.800, 9.600 và 14.400 RPC/giờ. Chưa tính thao tác bổ sung và giảm tần suất khi xe đứng yên. Đo lại trên thiết bị thật và theo dõi mức dùng Supabase trước khi tăng giới hạn.
- 14.14. Trong bảng đoàn, vẫy tay hoặc bắt tay khi đứng gần nhau dưới 2 m. Để mời đi chung, hai xe dừng trong 15 m. Lời mời có hiệu lực 20 giây. Hành khách vào góc nhìn ghế phụ và trở lại góc cũ khi rời ghế. Mua bán dùng luồng giao dịch bạn bè có sẵn tại sảnh chơi cùng bạn bè.
- 14.15. Cần ít nhất hai tài xế sẵn sàng. Triển lãm mỗi người một phiếu cho xe khác. Trưởng đoàn đặt điểm bằng M để thi đỗ trong 6 m hoặc đua tính giờ, dừng trong 12 m sau ít nhất 160 m và 8 giây. Xuyên Việt có 7 chặng trong phòng nhiều vùng. Các sự kiện mới không trả tiền.
- 14.16. Mỗi chuyến giao nhóm có thưởng với ít nhất hai tài xế cùng hội góp 1 điểm, chuyến thứ ba mỗi tuần thêm 2 điểm. Hội trưởng mở VF 3, Xforce và BMW 330i với giá lần lượt 1, 3 và 5 điểm. Xe mượn chỉ dùng trong đoàn. Top 10 theo số chuyến tuần, quỹ không đổi thành tiền cá nhân.

#### 14.17–14.19 · Giao diện, hiệu năng và kiểm thử

| Phase | Hạng mục | Phạm vi dự kiến |
|---|---|---|
| 14.17 | Giao diện | Cải thiện màn hình chơi, chuyển cảnh và bố cục thông tin khi lái xe. |
| 14.18 | Hiệu năng | Đo và tối ưu FPS, RAM, GPU, tải bản đồ và mức tiêu thụ pin trên điện thoại. |
| 14.19 | Kiểm thử tổng thể | Kiểm tra chống gian lận, đồng bộ dữ liệu, cân bằng kinh tế và các luồng chơi chính. |

**Bản 6 · 16/12/2026**

- 14.17. Màn hình chờ có tên xe và vô lăng, tôn trọng tùy chọn giảm chuyển động. GPS hiển thị mũi tên, chuyển vàng khi còn tối đa 35 m tới chỗ rẽ và ưu tiên thông tin dừng xe. Trên mobile, cảnh báo nguy hiểm nằm cùng chỉ đường khi GPS hoạt động.
- 14.18. Lọc điểm ngoài tầm bản đồ nhỏ trước khi xoay, dùng lại danh sách địa điểm. Sau 5 giây không hiện gương, thu hồi bộ đệm và dựng lại khi cần. Chế độ tiết kiệm pin yêu cầu WebGL ưu tiên GPU tiết kiệm điện lúc mở cảnh. Bài thử mobile ghi thời gian đến khung hình đầu từ lúc gắn trình mô phỏng, FPS, JS heap, số điểm ảnh, texture và hình học đang dùng.
- 14.19. Chạy `npm run release:check` trước phát hành. Sau SQL 041 có thể dùng [kiểm tra chỉ đọc](docs/sql/check-041.sql) trên Supabase. Bốn cột đầu cần đúng, ba cột cuối cần bằng 0. Nếu có sai lệch, đối chiếu sổ giao dịch, quỹ hội và số ghế trước khi phát hành.
- Kiểm tra thực địa còn lại. Trên cùng điện thoại, độ sáng và tuyến đường, chạy hai lượt 15 phút với tiết kiệm pin tắt và bật. Ghi chênh lệch mức pin, nhiệt, FPS và thời gian mở cảnh. Xác nhận đổi camera, xoay máy, ẩn và mở lại tab. Số tài nguyên WebGL trên Chrome giả lập chưa cho biết điện năng hay dung lượng VRAM thực.

### Phase 15 · Chuyển sang tên miền riêng · Backlog

Ghi ngày 16/12/2026. Chưa triển khai. Bắt đầu khi đã mua tên miền và chọn địa chỉ chính cho Thế Giới Tài Xế. Giữ quyền quản lý địa chỉ cũ `tap-lai-xe.vercel.app` trong suốt quá trình chuyển.

| Bước | Công việc dự kiến |
|---|---|
| 15.1 | Chọn tên miền chính có hoặc không có www. Gắn tên miền vào dự án Vercel hiện tại, cấu hình DNS và kiểm tra HTTPS trước khi chuyển người chơi. |
| 15.2 | Thêm tên miền mới vào Google Search Console theo loại Domain, xác minh bằng bản ghi DNS TXT và giữ xác minh địa chỉ cũ. |
| 15.3 | Cập nhật địa chỉ gốc, canonical, Open Graph, sitemap.xml, robots.txt, llms.txt, sổ tay và liên kết chia sẻ. Đối chiếu từng URL công khai với tên miền mới. |
| 15.4 | Cập nhật Site URL và danh sách URL chuyển hướng của Supabase Auth, tên miền được phép của Cloudflare Turnstile và các biến Vercel có chứa tên miền cũ. Kiểm thử đăng nhập, góp ý và lời mời đoàn xe. |
| 15.5 | Chuẩn bị cách chuyển tiến độ khách lưu trong trình duyệt trước khi bật chuyển hướng. Kiểm tra riêng hồ sơ đã đồng bộ Supabase. Thông báo cho người chơi về dữ liệu cục bộ và việc có thể cần đăng nhập lại. |
| 15.6 | Chuyển hướng vĩnh viễn 301 hoặc 308 từng đường dẫn cũ sang đường dẫn tương ứng, kiểm tra tham số và liên kết mời có phần sau dấu #. Duy trì chuyển hướng ít nhất một năm. |
| 15.7 | Gửi sitemap mới trong Search Console, dùng Change of Address nếu đủ điều kiện. Kiểm tra URL mẫu, theo dõi lập chỉ mục, lỗi 404, chuyển hướng và lưu lượng trên cả hai địa chỉ. |

**Tài liệu tham khảo** · [Google Search Central về chuyển website](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes) · [Xác minh quyền sở hữu trong Search Console](https://support.google.com/webmasters/answer/9008080)

<a id="vdo-roads"></a>
### Phase 5.12 · Đường sá, biển báo và bó vỉa

Ưu tiên trước 6.0 để nhân vật đi bộ và xe đạp có lối đi liên tục. Áp dụng cho mạng đường tự sinh trong Khám phá và Nghề nghiệp. Giữ nguyên sân sa hình.

- [ ] Đối chiếu từng mẫu biển với quy chuẩn báo hiệu đường bộ Việt Nam hiện hành khi triển khai. Ghi nguồn, mã biển, hình dáng, màu, biểu tượng, tình huống áp dụng và hướng nhìn. Thay biển sai, bỏ biển thừa hoặc trùng.
- [ ] Kiểm tra vị trí chân cột và vùng va chạm với tất cả nhánh giao nhau, kể cả đường ở ô kế bên. Loại vị trí giữa giao lộ, trong làn xe, trên vạch qua đường, chắn lối rẽ hay cửa nhà. Dời biển đến vị trí nhìn rõ từ hướng xe đến.
- [ ] Bo góc bó vỉa theo mép đường, giữ đều bề rộng, cao độ và mối nối. Chỉnh vật liệu, lát vỉa hè theo vùng, hạ vỉa tại lối qua đường và mở lối vào nhà, gara, bãi đỗ. Không để mép vỉa lấn mặt đường, hở đoạn hoặc chồng lên nhau.
- [ ] Rà vạch tim đường, phân làn, mũi tên, vạch dừng và lối đi bộ cùng với hình dạng giao lộ. Đồng bộ phần nhìn thấy và vùng va chạm.
- [ ] Nghiệm thu bằng kiểm thử tự động trên nhiều mã bản đồ và ảnh trước/sau từ trên cao lẫn ghế lái tại ngã ba, ngã tư, giao lộ xiên, cua và ranh giới ô. Lái thử rẽ hai phía, vào gara và sân nhà, đo độ trễ khung hình trên cùng tuyến.

**Kết quả bước đầu ngày 15/12/2026.** Đã rà vị trí cột và vạch, chỉnh vật liệu, mối nối bó vỉa và hạ lối qua đường. Dùng [QCVN 41:2024/BGTVT, phụ lục B và C](https://csdlhdxd.gov.vn/storage/public/KHCN/QCVN%2041_2024_BGTVT.pdf) để đối chiếu P.127 (hình tròn viền đỏ, nền trắng, số đen theo giới hạn trong game) và W.209 (tam giác viền đỏ, nền vàng, hình đèn tín hiệu). Mặt biển hướng về xe đang tới. Dùng độ lệch hướng trên đoạn tiếp cận để ước lượng tầm nhìn đèn, chưa mô phỏng vật che khuất. Biển tên đường và địa danh là nhãn chỉ dẫn trong game. Còn kiểm tra các góc vỉa, lối vào nhà và ranh giới ô khi lái liên tục.

### Phase 5.13 · Va chạm với người đi bộ

- [x] Tính vận tốc theo pháp tuyến tiếp xúc, giới hạn quãng trượt bằng ma sát, giảm tốc xe và tự phanh ngắn. Tham khảo [mô hình tiếp xúc Box2D](https://box2d.org/documentation/md_simulation.html). Thông số được chọn cho gameplay.
- [x] Phân biệt va nhẹ và mạnh, khuỵu chân, dang tay, nghiêng theo hướng lực rồi đứng dậy. Không phát lại xung khi tiếp xúc kéo dài.
- [x] Kiểm tra vật cản lúc trượt, trở về đường đi hoặc đi vòng xe đang dừng. Thử cả số lùi.
- [ ] Thử thêm trường hợp nhiều người đi sát nhau và lối đi bị chặn cả hai đầu. Hiện áp dụng cho người đi bộ có đường đi trong DAT, Khám phá và Nghề nghiệp. Nhân vật trang trí và đoàn xe trực tuyến nằm ngoài đợt này.

### Phase 6.0 · Đi bộ và lên xuống xe

Đã thử cục bộ ngày 15/12/2026 trong Khám phá và kiểm thử tự động với chuyến Nghề nghiệp. Dừng xe rồi nhấn Enter, đi bằng WASD, chạy bằng Shift, xoay bằng Q/R hoặc kéo màn hình. Dùng chỉ báo hướng để về xe rồi nhấn Enter bên cửa trống. Xe giữ phanh tay khi lên lại. Ngoại hình lưu trên thiết bị. Vị trí lưu của chuyến vẫn là vị trí xe. Chưa đồng bộ nhân vật đi bộ trực tuyến.

### Phase 6.0.1–6.0.4 · Sảnh Vietnam Driving Online

Ngày 15/12/2026 đã triển khai sáu lối vào ở sảnh và giữ liên kết cũ. Gara dùng chung kho xe Nghề nghiệp. Showroom cho thử màu và xem xe, mua và nâng cấp qua Gara. Cảnh nền dùng xe Nghề nghiệp và ngoại hình trên máy, chuyển ngày đêm theo giờ thiết bị. Âm thanh bật theo lựa chọn từng lần vào sảnh.

Hồ sơ lấy tiền, kinh nghiệm và xe từ nguồn Nghề nghiệp tương ứng. Ưu tiên việc đang làm, sau đó đến chế độ gần nhất. Từ 6.2, điểm danh nhận quà theo ngày Việt Nam, lưu cùng ví Nghề nghiệp. Thành tựu dựa trên hồ sơ và điểm danh. Thông báo được tính trong game, không gửi ra ngoài.

### Phase 6.1 · Xe đạp và giao diện chuyến đi

Ngày 15/12/2026 đã triển khai xe đạp cũ và xe thể thao dưới dạng xe mượn. Chọn trực tiếp trong Khám phá hoặc mượn khi đi bộ trong Khám phá và Nghề nghiệp tự do. Game dùng độ cao tại hai bánh, lực cản, sức bền, độ bám khi phanh và độ nghiêng lúc rẽ. Có chế độ dắt xe, lưu vị trí xe đạp trong Khám phá. Đã sắp xếp lại giao diện Khám phá và Đoàn xe. Xe đạp chưa áp dụng cho phòng trực tuyến.

### Phase 6.2 · Khởi nghiệp và điểm danh

Đã thử cục bộ ngày 15/12/2026. Hồ sơ mới bắt đầu tại phòng trọ, dùng bảng việc và giao đơn ngắn bằng xe đạp. Xe thể thao nhận đơn theo lô, sedan số sàn là ô tô cũ đầu tiên. Giá nhà mái ngói 5 triệu, nhà sân vườn 45 triệu. Giữ nguyên nền kinh tế của hồ sơ cũ. Thử tuyến giao báo chính xác, đúng giờ, không mua thêm đồ và không tính quà điểm danh cho kết quả 4 chuyến đến xe thể thao và tổng cộng 43 chuyến đến sedan. Đây là thông số thử, cần theo dõi thêm thời gian thực của người chơi.

Lịch tháng có hình minh họa, quà theo ngày và thưởng bổ sung cho 7 lần nhận đầu. SQL kiểm tra ngày Việt Nam, khóa hồ sơ và ghi sổ cùng giao dịch. Cần áp dụng migration 014 trước khi phát hành.

### Phase 6.3 · Xe hai bánh có động cơ

Đã thử cục bộ ngày 15/12/2026. Xe đạp điện, xe số 4 cấp và tay ga có thể lái thử trong Khám phá hoặc mua trong Gara. Đã thử nạp năng lượng, giao hàng và chở khách, kiểm tra ảnh hưởng của tải lên tăng tốc và phanh. Cần áp dụng migration 015 sau 014 trước khi phát hành. Chưa hỗ trợ đoàn xe trực tuyến.

### Phase 6.4 · Điện thoại trong Nghề nghiệp

Đã thử cục bộ ngày 15/12/2026. Phím T và nút điện thoại mở 9 ứng dụng. Nhận việc, xem số dư và dẫn đường trong chuyến. Đặt xe dùng di chuyển nhanh tính phí. Tin nhắn mới hỗ trợ trả lời theo mẫu với khách trong game. Từ 6.9, chat riêng giữa người chơi có ở trang Cộng đồng. Migration 016 bổ sung đặt xe, mua xe gửi về gara và sao kê.

### Thứ tự và cân bằng

- Làm 6.0 trước 6.1. Thử xe đạp trong lái tự do trước khi thay xe khởi đầu ở 6.2. Đưa đơn ngắn giao báo hoặc bánh mì vào 6.2 để người mới kiếm được tiền ngay. Chỉ mở bán xe hai bánh chạy điện hoặc xăng khi đã lái được ở 6.3.
- Phương án thử cho người mới gồm 20.000 ₫, xe đạp cũ, phòng trọ và điện thoại nhận việc cơ bản. Giữ bảng việc hiện có cho đến khi điện thoại đầy đủ ở 6.4. Không cấp lại hoặc thu hồi tài sản của người chơi cũ.
- Giá thử theo cấp trong game gồm xe đạp thể thao cấp 2 giá 300.000 ₫, xe đạp điện cấp 3 giá 1 triệu, xe số cấp 5 giá 3 triệu, tay ga cấp 8 giá 6 triệu, ô tô cũ cấp 12 giá 20 triệu, VF3 cấp 15 giá 35 triệu, Xforce cấp 20 giá 65 triệu, xe tải cấp 25 giá 100 triệu, BMW cấp 35 giá 250 triệu và siêu xe cấp 50 giá 1 tỷ. Đo số chuyến cần để đổi xe và cân bằng đồng thời thu nhập, chi phí, giá nhà trước khi áp dụng.
- Mở rộng dần khu dân cư và điểm đến theo vùng. Ưu tiên làng có chợ, đình và trường học, phố có bệnh viện và quán cà phê, cảng cá ven biển, đồi chè vùng cao, đồng hoa thảo nguyên, ốc đảo sa mạc, kho xưởng công nghiệp và phà miền sông nước. Kiểm tra hiệu năng từng phase trên cùng tuyến đông dân, đặc biệt khi tải thêm ô bản đồ.
