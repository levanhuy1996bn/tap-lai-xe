# Việt Nam Life — Master Plan V1.0

> Một tay lái, vạn hành trình.

**Cập nhật 15/12/2026** · [Lộ trình đã duyệt sau Phase 5.11](#vdo-life). Các phần V1 bên dưới là kế hoạch ban đầu. Phạm vi mới giữ Lý thuyết và sân tập lái tự do riêng, không mở lại kỳ sát hạch.

**18/12/2026** · [Ba tuyến ngoại thành và 24 mẫu xe chuyên dụng](docs/ngoai-thanh/README.md) · Đã triển khai bản đồ và 24 xe trong Khám phá cục bộ, có thể xem xe ở Showroom. Phase 44 đã kết nối 24 mẫu với gara và 36 công việc cục bộ.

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

## Lộ trình Bản 7–18 · 17/12/2026

12 bản, 83 phase nhỏ. Phase 15 chuyển tên miền vẫn ở backlog, độc lập với Bản 15. Các mục trong mỗi hàng theo thứ tự mã phase. Mở rộng chức năng sẵn có, giữ ăn uống và nghỉ ngơi tự nguyện. Dùng Vercel và Supabase. Mỗi bản kiểm tra desktop, mobile dọc và ngang, logic, build production, ghi tiến độ và yêu cầu SQL hoặc biến môi trường.

| Bản | Phase | Phạm vi | Trạng thái |
|---|---|---|---|
| 7 · Lái xe và mobile | 16.0–16.4 | Menu hamburger, trọng lượng và quán tính, hệ thống treo, va chạm và hư hỏng, âm thanh động cơ | Đã triển khai cục bộ 17/12/2026 |
| 8 · Công nghệ trên xe | 16.5–16.12 | Nội thất và đồng hồ, camera lùi/360° và cảm biến, thời tiết, tùy chỉnh điều khiển, điểm mù, radio, camera hành trình, chìa khóa thông minh | Đã triển khai cục bộ 17/12/2026 |
| 9 · Thành phố Việt Nam | 17.1–17.4, 17.8 | Nhà phố và chung cư, hạ tầng vỉa hè, công viên và hồ, khu giải trí, cầu vượt/hầm/vòng xuyến/cao tốc và bãi đỗ nhiều tầng | Đã triển khai cục bộ · Hồ Sen |
| 10 · Thành phố sống động | 17.5–17.7, 17.9, 17.17 | Ngoại hình và chuyển động NPC, lịch sinh hoạt, giao thông giờ cao điểm và xe ưu tiên, âm thanh theo khu vực, mật độ khách theo giờ | Đã triển khai cục bộ · Hồ Sen |
| 11 · Nội thất và NPC | 17.10–17.16, 17.18 | Nội thất riêng, nhân viên đứng quầy, khách ngồi ăn uống và trò chuyện, động tác gọi món/trả tiền, cầu thang/thang máy/cửa, âm thanh, ánh sáng, tải chi tiết theo khoảng cách | Đã triển khai cục bộ |
| 12 · Nhà ở | 19.7–19.8, 19.10–19.17 | Mua bán, trang trí, nhà cấp 4/nhà phố/biệt thự/chung cư, các phòng sinh hoạt, nhiều tầng, bước từng bậc và mở cửa, ban công/vườn/hồ bơi, nội thất tương tác, gara liên thông, mời bạn | Đã triển khai cục bộ · SQL 042 |
| 13 · Kinh tế | 18.1–18.9 | Taxi giá động, giao nhiều đơn, container, xe buýt, cứu hộ, khách VIP, thuê NPC, công ty vận tải, cân bằng giá và thu nhập | Đã triển khai cục bộ · SQL 043 |
| 14 · Cá nhân hóa | 19.1–19.6, 19.9 | Showroom đi bộ, lái thử, độ ngoại thất, sơn và decal kèm bụi/rửa xe, nâng cấp cơ khí, chợ xe cũ, trang phục và phụ kiện | Đã triển khai cục bộ |
| 15 · Luật giao thông | 20.1–20.8 | Tuần tra, phạt nguội, tấp lề, biên bản hình ảnh, điểm bằng lái, bảo hiểm, kiểm soát tải trọng và tốc độ, thanh toán qua điện thoại | Đã triển khai cục bộ |
| 16 · Trực tuyến | 21.1–21.9 | Tương tác, nhiều hành khách, chat gần, giao dịch, đua có tổ chức, sự kiện tuần, công ty chung, xếp hạng nghề, thử 8–12 người sau đo tải và chi phí | 21.1–21.8 cục bộ · SQL 044 · 21.9 thử tải cục bộ |
| 17 · Giao diện và đồ họa | 22.1–22.5 | Sảnh 3D, smartphone, tìm kiếm và lưu hành trình, HUD tùy chỉnh, vật liệu/ánh sáng/phản chiếu và sự kiện theo mùa | Đã triển khai cục bộ |
| 18 · Hoàn thiện | 22.6–22.9 | Cấu hình tự động, RAM/GPU/FPS/pin, PWA, kiểm tra gian lận và đồng bộ cùng các luồng chơi | Triển khai cục bộ |

Bản 11 áp dụng cho quán cà phê, quán ăn, bar, siêu thị, ngân hàng, khách sạn, showroom, gara, trạm xăng và bệnh viện. NPC đến, tìm chỗ, sử dụng dịch vụ và rời đi. Bản 12 dùng lại cơ chế đi cầu thang cho nhà riêng.

### Bản 8 · Công nghệ trên xe · 17/12/2026

- 16.5–16.6. Đồng hồ cảnh báo đường ướt và sương mù. Khi giữ góc cabin ở số R, màn hình dẫn đường hiển thị vệt lùi theo góc lái. Tại Cài đặt → Camera có camera sau tự động và 360° nhìn từ trên theo hướng xe. Chế độ 360° dùng cảnh 3D, không ghép bốn luồng video.
- 16.7–16.8. Điều chỉnh tốc độ gạt mưa theo vận tốc, giới hạn mật độ sương và giảm bám ở tốc độ cao trên đường đẫm nước. Cài đặt → Điều khiển cho chọn bên bàn đạp và ba cỡ vô lăng, bàn đạp. Cỡ lớn tự giới hạn trên màn hình hẹp.
- 16.9. Trong thế giới mở, viền vàng bên đồng hồ báo xe NPC ở điểm mù. Dưới 3 m/s hiện khoảng cách đến vật cản có dữ liệu va chạm trong 3 m theo hướng số, báo dừng dưới 35 cm. Điều chỉnh tại Tiện ích xe.
- 16.10. Radio thêm Jazz và Acoustic. Đổi đài và âm lượng trong xe qua Tiện ích xe hoặc ứng dụng Chìa khóa của Nghề nghiệp.
- 16.11. Camera hành trình trong Tiện ích xe mặc định tắt. Khi bật giữ tối đa 60 khung hình không tiếng trong RAM, 4 hình/giây, cạnh dài 288 px. Khóa đoạn khi va chạm, có tua, phát và xóa để ghi tiếp. Không ghi giao diện điện thoại, không tải lên máy chủ.
- 16.12. Chìa khóa cho phép nháy đèn và xem khoảng cách khi đi bộ, khóa và mở xe riêng trong phiên. Không điều khiển khóa của xe trong phòng trực tuyến.

### Bản 9 · Thành phố Việt Nam · 17/12/2026

- 17.1–17.2. Khám phá → Chuyến mới · Vào phố Hồ Sen bắt đầu ở phía tây vòng xuyến. Có thể lái từ đường phía tây trong vùng đầu của bản đồ có Đô thị. Hai bên phố có biệt thự mái ngói, nhà ống, chung cư, vỉa hè, cột và dây điện.
- 17.3–17.4. Công viên có hồ, đường dạo và vòng quay chuyển động. Phố giải trí có mặt tiền Hồ Sen Plaza, karaoke và Sen Bar. Hoạt động của NPC thuộc Bản 10, nội thất thuộc Bản 11.
- 17.8. Bản đồ → Đô thị Hồ Sen có 7 đích GPS. Vòng xuyến có đảo nước, đường hầm phía đông, đoạn cao tốc ngắn qua cầu và bãi xe hai cao độ với lối vào và đường vòng ra riêng. Bãi xe sử dụng hai tuyến lệch nhau vì tại mỗi tọa độ game chỉ tính một mặt đường.
- Khung cảnh được dựng khi vùng quan sát giao với khu phố. Việc chọn chuyến mới dùng cơ chế tự lưu Khám phá hiện có. Không cần thay đổi Supabase.

### Bản 10 · Thành phố sống động · 17/12/2026

- 17.5–17.6. Thêm biến thể chiều cao, tóc, ba lô, túi mua sắm và trang phục đón khách. Ở Hồ Sen, người đi làm và chạy bộ quay người cuối lối đi, nhân viên vẫy chào trước cửa. Trời mưa hoặc tuyết giảm người đi bộ và khách đứng sát mái hiên.
- 17.7. Hai vòng xe chạy qua khu dân cư và phố giải trí. Tối đa 12 xe giờ cao điểm, 8 ở mức đồ họa giao thông thấp. Trên cầu, xe cứu thương dùng làn trong, xe thường giảm tốc khi xe ưu tiên sắp nhập làn. Chuyến trực tuyến vẫn tắt mô phỏng NPC cục bộ.
- 17.9. Công viên có tiếng nước và chim, karaoke có nhạc Chill, Sen Bar chuyển từ Jazz sang EDM lúc 20h. Nhạc quán phát trong bán kính 38 m khi tắt radio, giảm dần theo khoảng cách. Còi cứu thương theo âm lượng giao thông trong phạm vi 58 m.
- 17.17. Khách ngoài cửa thay đổi theo giờ trong game. Hồ Sen Plaza từ 9h đến 22h, karaoke từ 14h đến nửa đêm, Sen Bar từ 18h đến 2h hôm sau. Bản 11 phụ trách bên trong các địa điểm.

### Bản 11 · Nội thất và NPC · 17/12/2026

- 17.10–17.12. Trong Khám phá → Hồ Sen, đi bộ đến cửa Plaza, karaoke hoặc Sen Bar theo giờ mở cửa rồi bấm F hoặc chạm nút vào quán. Cửa trượt tự mở khi đến gần. Các quầy dùng chung khung cảnh 3D với màu sắc, kệ đồ và vật dụng theo loại dịch vụ. Nhân viên, khách trả tiền và khách ngồi uống nước, trò chuyện dùng chung bộ hoạt ảnh với NPC ngoài phố.
- 17.13–17.14. Chọn Gọi thử trong Khám phá để xem thanh toán, nhận món và nghe âm báo. Giao dịch thử không thay đổi túi hay ví. Ở quầy trong Nghề nghiệp, hiệu ứng nhận món chỉ chạy khi lệnh mua vật phẩm thành công. Ăn uống vẫn tự nguyện. Nhạc và âm thanh quầy theo âm lượng môi trường và đường phố.
- 17.15–17.16. Trong Xem nhà 3D của nhà riêng, đi D đến bậc gỗ bên phải rồi W để lên, S để xuống. Đến góc phải phía trước để dùng thang máy. Phòng trọ một tầng. Tầng trên là phòng đọc mẫu, tầng dưới giữ bố trí đã lưu. Bản 12 tiếp tục các loại nhà và trang trí từng phòng.
- 17.18. Chỉ tải mô-đun quầy khi mở, gộp hình học đồ đạc tĩnh, thêm vật dụng khi nhìn gần và giới hạn khách ở chất lượng thấp. Khi đóng quán, dừng bộ phát âm thanh và giải phóng cảnh quầy.

### Bản 12 · Nhà ở · 17/12/2026

- 19.7–19.8. Nghề nghiệp → Nhà ở. Mua nhà hoặc đất qua bản đồ như trước. Thêm căn hộ chung cư tại Bến Suối và Vườn Trúc. Màu tường, sàn chọn miễn phí theo nhà. Nội thất phòng khách giữ sơ đồ 12 ô. Các phòng phụ dùng bố trí mẫu.
- Khi bán, nhận 70% giá mua hoặc 70% tổng giá đất và mẫu xây dựng theo bảng giá của hồ sơ. Không hoàn tiền nội thất hay mở rộng gara. Chặn bán phòng trọ, nhà xuất phát, nhà đang cho thuê, còn xe hoặc đang làm nhiệm vụ. Xóa quyền thăm, đồ đạc, mẫu nhà và số chỗ gara của nhà đã bán. Không chuyển nhượng giữa người chơi.
- 19.10–19.13. Nhà cấp 4 có sân vườn, nhà phố có ban công, biệt thự có vườn và hồ bơi, căn hộ có ban công. Phòng trọ một phòng. Bấm tên phòng để mở cửa và đi bộ trong cảnh mới. Nhà phố và biệt thự có cầu thang 15 bậc và thang máy lên phòng đọc. Căn hộ và nhà cấp 4 dùng một tầng sinh hoạt.
- 19.14–19.17. Ngồi sofa, bật bếp, đổi đèn, ngủ và sang gara. Hồ bơi là cảnh quan có chặn mép nước. Mời bạn theo mã đã kết bạn, người nhận vào Bạn bè → Thăm nhà để tham quan 3D độc lập. Chủ nhà thu hồi quyền trong cùng mục. Không đồng bộ vị trí hai người trong nhà.
- Trước khi phát hành chạy [SQL 042](supabase/migrations/202612170042_housing.sql) sau 041, sau đó [kiểm tra](docs/sql/check-042.sql). Kết quả mong đợi là version 042 và cả housing, visits đều true. Giữ giao dịch trong RPC hiện có.

## 17/12/2026 · Bản 13 · Kinh tế vận tải · Phase 18.1–18.9

- Taxi và xe ôm chốt phụ phí theo giờ Việt Nam và điểm đến lúc nhận chuyến. Báo giá gồm cả phụ phí giờ cao điểm.
- Ghép ba đơn đồ ăn, bưu kiện và chuyển phát nhanh từ 100 XP. Lấy một lần, giao ba điểm theo thứ tự và quyết toán từng chặng.
- Container kho – cảng dùng xe C1 hiện có từ 350 XP. Xe buýt bán 10 vé theo ba nhóm. Thưởng chất lượng áp dụng cho container, xe buýt, VIP và cứu hộ khi đúng giờ, không tăng hư hỏng và dừng trong 3 m.
- Công ty vận tải có thêm Thu Lan chạy sân bay 5 giờ và tuyến container 8 giờ của Hoàng Sơn. Hiển thị lãi theo giờ và thời gian thu hồi phí tuyển.
- Chạy [SQL 043](supabase/migrations/202612170043_transport.sql) sau 042 rồi [kiểm tra](docs/sql/check-043.sql) trước khi phát hành giao diện.

## 17/12/2026 · Bản 14 · Cá nhân hóa · Phase 19.1–19.6, 19.9

- 19.1–19.2. Từ trang Showroom chọn Đi bộ trong showroom. Bảy xe có thể lái thử chia thành ba phòng. Đi bằng WASD hoặc nút cảm ứng, đến gần để xem chi tiết hoặc lái thử trên sân B và C1. Trên điện thoại mở Cài đặt mô phỏng để về showroom. Xe thương mại cỡ lớn vẫn xem riêng ở danh sách.
- 19.3–19.5. Trong Gara cá nhân chọn Phối thử 3D. Đường phố, Thể thao và Đường dài gợi ý màu sơn, tem, mâm, phụ kiện và bậc cơ khí theo mẫu xe. Dự toán chỉ tính phụ tùng còn thiếu. Sơn, mâm, tem và nâng cấp vẫn xác nhận riêng. Cấu hình lái và bản phối lưu trên máy. Khi xe bẩn, có thể xem trước sau rửa. Chọn Rửa xe trong Chăm sóc xe để thực hiện.
- 19.6. Chợ xe người chơi so giá tin rao với xe mới, sắp theo giá hoặc độ bền, lọc theo ví và XP. Tin của chính mình vẫn hiện để gỡ.
- 19.9. Tủ đồ có ba bộ mặc thử kèm phụ kiện. Giữ màu da, khuôn mặt và tóc. Vẫn dùng các ô lưu cũ.
- Dùng các giao dịch hiện có. Không thêm migration hay biến môi trường.

## 17/12/2026 · Bản cập nhật 15 · Luật giao thông trong game · Phase 20.1–20.8

- 20.1–20.3. Khi vi phạm gần chốt hoặc xe tuần tra, ra khỏi giao lộ, tấp phải và đứng yên 2 giây trong thời hạn 28 giây. Lỗi mới không đặt lại đồng hồ. Xa chốt và tuần tra thì ghi phạt nguội. Khám phá chỉ cảnh báo, Nghề nghiệp mới ghi biên bản.
- 20.4. Điện thoại → Giao thông → Lịch sử vi phạm. Ảnh góc nhìn người lái, nguồn ghi nhận, tọa độ, tốc độ và tải hàng lưu tối đa 10 mục trên tab theo tài khoản. Không tải ảnh lên Supabase. Nếu thiếu ảnh vẫn có thể nộp phạt. Dữ liệu ảnh không xác thực giao dịch.
- 20.5. Bằng lái trong game có 12 điểm. Mỗi biên bản chưa thanh toán trừ 1 điểm khi đỗ trong giao lộ, 2 khi quá tốc độ, 4 khi vượt đèn đỏ hoặc ngược chiều. Nộp phạt tính lại điểm. Không khóa xe. Uy tín nhận khách VIP theo quy tắc cũ.
- 20.6. Cứu hộ hiển thị số tiền bảo hiểm chi trả dự kiến nếu sửa ngay. Không thay phí hoặc quyền lợi.
- 20.7. Cộng khối lượng hàng đã nhận còn trên xe, kể cả đơn ghép. Từ 1.500 kg giới hạn 60 km/h, từ 3.000 kg giới hạn 50 km/h, ưu tiên biển thấp hơn. Chốt báo tải, tốc độ và xử lý theo lỗi quá tốc độ hiện có. Không tự ghìm ga hoặc thêm phí quá tải.
- 20.8. Dừng xe, mở Giao thông hoặc Cứu hộ, chọn lỗi và xác nhận. Giữ nguyên giao dịch báo lỗi và nộp phạt của SQL 038. Không thêm migration. Phase 15 về tên miền vẫn ở backlog.

## 17/12/2026 · Bản cập nhật 16 · Trực tuyến · Phase 21.1–21.9

- 21.1–21.2. Dừng hai xe trong 15 m khi chưa có chuyến nhóm. Mời lên xe hoặc xin đi cùng và đợi xác nhận. Một tài xế chở tối đa 3 người. Khách có thể xuống riêng hoặc tài xế trả tất cả khi dừng. Giữ thao tác bắt tay và vẫy tay.
- 21.3. Chọn Cả đoàn hoặc Xe gần trước khi gửi tin, kể cả lời chào và tin nhanh. Supabase chốt người nhận trong 50 m theo vị trí xe đã đồng bộ lúc gửi, loại tài khoản chặn nhau. Tin gần có nhãn [50 m]. Người đến sau không nhận lại tin gần.
- 21.4. Mua bán xe với bạn bè hiển thị số tiền thiếu hoặc dư và chênh lệch với giá mới. Giữ kiểm tra quyền sở hữu và xác nhận chuyển xe hiện có.
- 21.5. Đua tính giờ có đồng hồ tạm tính, xếp hạng đồng hạng và khoảng cách thời gian với người dẫn đầu. Máy chủ chốt điểm.
- 21.6–21.8. Dùng bang hội vận tải làm công ty chung, giữ đội xe và quỹ điểm của hội. Chuyến chung có thưởng thứ sáu mỗi tuần thêm 3 điểm quỹ. Xếp hạng tài xế giao hàng trong hội từ SQL 044, không truy tính chuyến cũ. Tuần bắt đầu thứ Hai giờ Việt Nam.
- Chạy [SQL 044](supabase/migrations/202612170044_online.sql) sau 043 và [kiểm tra 044](docs/sql/check-044.sql) trước khi triển khai giao diện.

### 21.9 · Đo tải trước khi mở thêm chỗ

Chạy `VDO_LOAD_TEST=1 npm run test:db` trên PGlite. Thử trong giao dịch tạm, 10 vòng đồng bộ tuần tự với xe đứng yên, không chat. Sau đó rollback. Kích thước là JSON trả về cho cả phòng mỗi vòng. Hai cột cuối dự tính 1 lần đồng bộ mỗi 3 giây và tối đa 5 lần phát vị trí/giây/xe tới các xe khác lúc di chuyển.

| Người | Trung vị mỗi vòng | Byte/vòng | RPC đồng bộ/giờ | Lượt nhận vị trí/giây |
|---|---:|---:|---:|---:|
| 4 | 0,9 ms | 5.618 | 4.800 | 60 |
| 8 | 2,4 ms | 19.412 | 9.600 | 280 |
| 12 | 4,1 ms | 41.420 | 14.400 | 660 |

Giữ 4 người trong phòng thật. Còn đo tranh chấp khóa, độ trễ mạng, FPS điện thoại và chi phí theo gói Supabase thật. Các lượt nhận trên chưa gồm lượt gửi, presence, đồng bộ khi có thao tác và phần dữ liệu giao thức.

## 17/12/2026 · Bản cập nhật 17 · Giao diện và đồ họa · Phase 22.1–22.5

- 22.1. Cài đặt sảnh cho phép chọn ngày, đêm hoặc theo giờ Việt Nam. Sảnh có đèn lồng đổi màu theo mùa, nền phản sáng và dải sáng trong bản đồ phản chiếu của vật liệu.
- 22.2. Điện thoại nghề nghiệp tìm ứng dụng không dấu. Bấm Ghim, chọn tối đa 4 ứng dụng để đưa lên đầu rồi bấm Xong.
- 22.3. Mở bản đồ, chọn Tìm địa điểm. Kết quả tính theo khoảng cách thẳng trong vùng đã tải. Khi khám phá một mình hoặc lái tự do trong Nghề nghiệp, chọn Thêm ở các điểm, đặt tên rồi Lưu. Tối đa 6 tuyến mỗi thế giới, mỗi tuyến từ 1 đến 5 điểm. Bấm Bắt đầu để GPS dẫn lần lượt. Chọn đích riêng sẽ kết thúc tuyến đang dẫn. Không chạy tuyến đã lưu khi giao hàng hoặc đi đoàn.
- 22.4. Trong phần hiển thị có thể thu bản đồ nhỏ thành nút và bật HUD gọn. Vẫn hiện giới hạn tốc độ, cảnh báo nguy hiểm, năng lượng dưới 15% và hư hỏng trên 65%.
- 22.5. Mỗi quý có một lễ hội theo lịch Việt Nam. Trong Khám phá một người, tìm sự kiện lúc 18–20 giờ trong game ở nơi có lễ hội. Dừng xe trong 12 m tính từ điểm GPS lễ hội để tự nhận dấu. Xem bộ sưu tập tại Tin tức trong sảnh.
- Ghim, hành trình và dấu mùa lưu trên trình duyệt theo tài khoản hoặc khách. Không thưởng tiền, XP hay ghi thêm dữ liệu Supabase.

## 17/12/2026 · Bản cập nhật 18 · Hoàn thiện · Phase 22.6–22.9

- 22.6. Tự chọn chất lượng cho lượt cài mới theo thiết bị cảm ứng, RAM ước tính, số luồng CPU và giới hạn kích thước kết cấu WebGL. Hồ sơ đã chọn chất lượng trước đây giữ chế độ thủ công. Có thể đổi trong Cài đặt mô phỏng → Hiển thị và âm thanh.
- 22.7. Hiển thị FPS, số điểm ảnh, kết cấu, khối hình và thông tin thiết bị mà trình duyệt cung cấp. Chế độ tự động ưu tiên 30 FPS, hạ chất lượng và giới hạn tỉ lệ điểm ảnh khi bật tiết kiệm dữ liệu, RAM tối đa 2 GB hoặc pin còn tối đa 20% mà không sạc. Giữ cơ chế điều chỉnh theo FPS khi thiếu thông tin thiết bị. Đây là chỉ báo tải, không đo trực tiếp VRAM hoặc điện năng.
- 22.8. Trên bản phát hành qua HTTPS hoặc localhost, mở Cài đặt sảnh → Tải bản chơi ngoại tuyến. Tài nguyên tĩnh lưu theo phiên bản khi người dùng chủ động tải. Có thể mở lại /, /kham-pha và /xem-xe không cần mạng. Đề nghị cài ứng dụng khi trình duyệt hỗ trợ. Không ghi bộ nhớ đệm cho API, hồ sơ, giao dịch, phản hồi hay liên kết có tham số.
- 22.9. Giảm truy vấn đồng bộ khi tab ẩn hoặc mất kết nối, giãn thời gian thử lại khi có lỗi. Cảnh báo giao dịch tài khoản ngoại tuyến và xung đột phiên bản. Sau SQL 044 có thể chạy [kiểm tra chỉ đọc](docs/sql/check-release-18.sql) để rà quyền ghi, chênh lệch sổ cái, hồ sơ, trường đồng bộ và số khách. Hai cờ đầu cần true, các số đếm lỗi cần 0. alerts_24h là số cảnh báo để rà soát, không tự kết luận gian lận.
- Không có migration mới. Cần đo trên thiết bị thật, kiểm tra dữ liệu Supabase thật và trải nghiệm cài đặt sau triển khai.

## 17/12/2026 · Kế hoạch Bản 19–30

Phase 15 chuyển tên miền riêng vẫn ở backlog. Bản 30 kiểm tra phát hành cục bộ. Ăn uống và nghỉ ngơi luôn tự nguyện.

| Bản | Phase | Phạm vi | Trạng thái |
|---|---|---|---|
| 19 · Xe hai bánh | 23.1–23.4 | Lùi bằng chân, chống kẹt, điều khiển và lưu chuyến | Triển khai cục bộ |
| 20 · Đường phố | 23.5–23.7 | Mặt đường nối, dốc vỉa hè, lối vào bãi xe | Triển khai cục bộ |
| 21 · Giao thông | 24.1–24.3 | Nhường đường, xe nhập làn, người qua đường | Triển khai cục bộ |
| 22 · Dẫn đường | 24.4–24.6 | Chọn làn, chỉ bên đỗ, hướng dẫn đi bộ chặng cuối | Triển khai cục bộ |
| 23 · Nghề giao hàng | 25.1–25.3 | Chọn tuyến ghép, điểm lấy hàng trong quán, lãi sau chi phí | Triển khai cục bộ |
| 24 · Chở khách | 25.4–25.6 | Khách hẹn giờ, điểm đón an toàn, đánh giá chuyến | Triển khai cục bộ |
| 25 · Gara | 26.1–26.3 | So sánh chi phí xe, chạy thử, lịch sử bảo dưỡng | Triển khai cục bộ |
| 26 · Khu phố | 26.4–26.6 | Lịch sinh hoạt NPC, sân chơi, chợ cuối tuần | Triển khai cục bộ |
| 27 · Nhà ở | 27.1–27.3 | Bố trí nội thất, ánh sáng từng phòng, lưu mẫu trang trí | Triển khai cục bộ · SQL 048 |
| 28 · Đi cùng bạn | 27.4–27.6 | Chia sẻ tuyến, chờ đoàn, nối lại sau mất mạng | Triển khai cục bộ · SQL 049 |
| 29 · Trải nghiệm di động | 28.1–28.3 | Tùy chỉnh nút, trợ năng, tối ưu nhiệt và pin | Triển khai cục bộ · Chờ đo máy thật |
| 30 · Kiểm tra phát hành | 28.4–28.6 | Đo tải cảnh, kiểm tra giao dịch lặp, thử khôi phục phiên | Triển khai cục bộ · Chờ thử máy thật |

### Bản 19 · Xe hai bánh

- 23.1. Kế thừa 22.9.1, mở rộng giữ ↓ để phanh rồi chống chân lùi cho xe số và xe tay ga. Giới hạn tốc độ theo tải, không dùng nhiên liệu khi lùi.
- 23.2. Khi lùi đánh lái vướng rào, thử lùi thẳng từng bước nếu an toàn. Dừng khi phía sau có vật cản hoặc người.
- 23.3. Đồng bộ phím và nút cảm ứng, hiển thị trạng thái lùi và hướng dẫn dắt xe.
- 23.4. Tách số mét đã đi khỏi góc quay bánh khi lưu Khám phá. Kiểm tra bản lưu cũ, xe hết năng lượng, ngõ hẹp, desktop và mobile.

### 17/12/2026 · Bản 20 · Đường phố · Phase 23.5–23.7

- 23.5. Làm mượt hai đầu đoạn nối địa hình ngoài hành lang chính. Giữ địa hình Hồ Sen khi tải khu vực lân cận và cập nhật độ cao dùng cho xe khi đổi vùng.
- 23.6. Ghép hai đầu bó vỉa và vỉa hè theo độ dốc mặt đường. Hạ dần mép tiếp giáp lối vào và vạch qua đường. Nhân vật đi bộ dùng cùng độ cao dọc theo tấm lát.
- 23.7. Bãi có hai xe đỗ sẵn được san phẳng, lối vào dài 1,6 m bám địa hình với mũi tên màu vàng chỉ ô giữa. Kiểm tra hai vệt bánh cách tim ô 85 cm từ mặt đường vào bãi. Không thay đổi luật sát hạch, dữ liệu tài khoản hoặc Phase 15.

### 17/12/2026 · Bản 21 · Giao thông · Phase 24.1–24.3

- 24.1. Xe đường nhánh dự đoán nơi và thời điểm cắt ngang với ô tô hoặc xe hai bánh người chơi đang điều khiển, kể cả khi lùi. Giảm tốc sớm khi có nguy cơ gặp nhau, tiếp tục đi khi đường đã thoáng. Dùng hướng và vận tốc hiện tại để dự đoán trong tối đa 5 giây.
- 24.2. Khi chuyển làn trên đường có dải phân cách, xe NPC tính thêm phần đầu và đuôi xe dài. Trời mưa, sương mù, tuyết hoặc mặt đường còn ướt thì thời gian báo rẽ trước khi đổi làn tăng từ 0,65 lên 1 giây. Xe sau tiếp tục chừa chỗ trong lúc xe trước dịch ngang.
- 24.3. Trước khi bước xuống vạch, người đi bộ kiểm tra toàn bộ dải đường mình sẽ đi thay cho năm điểm mẫu. Tính hướng và tốc độ của xe hai bánh người chơi đang lái khi ô tô đỗ ở nơi khác. Giữ quy tắc đèn đỏ cả hai chiều và cho người đã bắt đầu qua đường đi hết vạch.
- Không thay đổi điểm phạt, tài khoản hoặc cơ sở dữ liệu. Phase 15 tên miền vẫn ở backlog.

### 17/12/2026 · Bản 22 · Dẫn đường · Phase 24.4–24.6

- 24.4. Trên trục có hai làn ô tô cùng chiều, GPS gợi ý làn theo hướng rẽ ở khoảng 30–110 m. Nếu xe đã đúng làn, nhắc giữ làn. Không gợi ý khi lùi, ở làn xe máy, đi ngược tuyến hoặc cắt ngang trục chính.
- 24.5. Khi giao tận tay, nhắc đỗ bên phải từ tối đa 65 m trên đoạn tiếp cận. Báo nếu đã đi qua hoặc ngược chiều ô. Vòng vàng trên bản đồ nhỏ có mũi tên hướng đỗ. Trong 3 m, hiển thị thao tác căn xe theo điều kiện giao hàng hiện có. Cảm biến vật cản được ưu tiên.
- 24.6. Sau khi xuống xe, bản đồ nhỏ phóng gần và hiện vòng bàn giao bán kính 3 m. Trong phạm vi 24 m, tìm lối đi bộ ngắn quanh vật cản theo cùng phép thử va chạm với nhân vật, cập nhật khi di chuyển hoặc sau nửa giây. Nếu chưa tìm được lối, báo chờ. Xa hơn 24 m, chỉ hướng người nhận theo góc camera.
- Không đổi điều kiện nhận tiền, cách xác nhận giao hàng hay dữ liệu Supabase. Phase 15 tên miền vẫn ở backlog.

### 17/12/2026 · Bản 23 · Nghề giao hàng · Phase 25.1–25.3

- 25.1. Trên Bảng việc hoặc Điện thoại → Việc làm, mở Ghép đơn để so sánh tuyến theo lãi, quãng đường hoặc lãi/km. Chọn tuyến để xem các điểm trả và cước từng chặng. Giữ thứ tự giao và điều kiện nhận tuyến của máy chủ.
- 25.2. Dừng đúng điểm lấy bánh mì, đồ ăn hoặc trà sữa. Chọn Vào quầy nhận hàng để mở cảnh trong quán, xem các kiện và xác nhận một lần. Quay lại trước khi xác nhận vẫn giữ trạng thái chờ lấy hàng. Quầy gắn với trạm hợp đồng, không yêu cầu đi bộ từ xe đến cửa. Tên bưu kiện theo cặp điểm đầu và cuối để giữ nguyên khi XP thay đổi.
- 25.3. Lãi dự kiến trước khi nhận dùng cước trừ năng lượng theo quãng đường hợp đồng, tầm hoạt động của xe trên đường bằng và giá trạm 0 trong ngày. Biên nhận tính lãi từng chặng từ thưởng thực nhận trừ năng lượng ước tính và khoản dự phòng cho hư hỏng tăng thêm. Tiền đã nạp tại trạm được trình bày riêng. Chưa bao gồm đường đến quầy, đường vòng, phạt hoặc bảo dưỡng khác. Không phát sinh khoản thu chi mới.
- Giữ Phase 15 tên miền ở backlog.

### 17/12/2026 · Bản 24 · Chở khách · Phase 25.4–25.6

- 25.4. Điện thoại → Nhận khách → Bật nhận khách. Chọn đón ngay, sau 1 phút hoặc 3 phút thực cho taxi hoặc xe ôm. Tính giờ hẹn từ lúc xác nhận. Hiển thị giờ Việt Nam và thời gian chờ khi đã vào ô. Khách chỉ xuất hiện khi đến giờ, đến muộn vẫn được đón. Thời gian giao khách tính từ khi đón thành công. Nhận việc thông thường vẫn đón ngay.
- 25.5. Hiển thị ô bên phải và hướng dừng khi đón khách. Kiểm tra góc, khoảng cách, tốc độ và xe NPC chắn lối lên xe trong mô phỏng. Xe cứu thương giữ luồng cấp cứu riêng. Giữ tọa độ trạm để máy chủ kiểm tra vị trí và tốc độ.
- 25.6. Biên nhận và lịch sử hiển thị sao kèm lý do cho chuyến mới. Lệch điểm trả mất 1 sao, trễ mất 1 sao, hư hỏng thêm mất 2 sao. Giữ tiền boa taxi 5 sao và các mức thưởng hiện có.
- Chạy [SQL 046](supabase/migrations/202612170046_passenger.sql) sau 045 trước khi phát hành. Lịch hẹn tài khoản do Supabase tính và kiểm tra. Thêm cột trip_review trên sổ cái, không suy đoán tiêu chí cho chuyến cũ. [Kiểm tra 046](docs/sql/check-046.sql) cần appointments và reviews cùng true. Không thêm biến môi trường. Phase 15 vẫn ở backlog.

### 17/12/2026 · Bản 25 · Gara · Phase 26.1–26.3

- 26.1 So sánh hai xe theo giá mua, năng lượng cho 10 km, chi phí sửa 10% hư hỏng, tầm hoạt động và số nghề tương thích. Giá năng lượng dùng cùng trạm và ngày trong game.
- 26.2 Lái thử xe nguyên bản từ gara khi không có chuyến đang làm. Có thể thử xe chưa sở hữu. Quay lại bằng nút Lái thử · Về gara.
- 26.3 Xem 20 dịch vụ gần nhất của xe đang chọn. Khách lưu riêng trên máy. Tài khoản dùng SQL 047 sau 046, ghi xe từ thời điểm cài đặt và không suy đoán xe cho giao dịch cũ.

### 17/12/2026 · Bản 26 · Khu phố · Phase 26.4–26.6

- 26.4 Cuối tuần theo giờ Việt Nam trong game, người dân đi muộn hơn, cổng trường vắng nhóm chờ, công viên thêm người đọc sách lúc trời khô.
- 26.5 Tìm Công viên · Sân chơi trên bản đồ, đi bộ tới tám ô màu giữa cầu trượt và xích đu rồi chọn Lật ô tìm cặp. Tìm bốn cặp trong ít lượt nhất, không tính tiền hay XP.
- 26.6 Chợ Hoa Nắng mở phiên thứ Bảy và Chủ nhật từ 6h đến trước 12h. Có biển riêng, thêm khách khi trời khô và bốn món theo giá hiện hành. Ngoài phiên vẫn có chợ thường 5–19h.

### 17/12/2026 · Bản 27 · Nhà ở · Phase 27.1–27.3

- 27.1 Mục Trang trí có ba bố cục gợi ý, cho xem trước trên sơ đồ 12 ô, di chuyển hoặc đổi chỗ hai món trong phòng khách. Áp dụng đồng thời vị trí và màu phòng, chỉ dùng đồ đã có.
- 27.2 Xem nhà 3D cho chọn đèn vàng ấm, trắng sáng, dịu mắt hoặc tắt riêng ở mỗi phòng và tầng trên. Ánh sáng ngoài trời vẫn theo giờ game.
- 27.3 Mỗi nhà lưu ba mẫu trên máy theo hồ sơ. Mẫu gồm bố cục, màu và đèn. Lúc mở mẫu, đồ mua thêm sẽ được đặt vào ô còn trống. Tài khoản cần SQL 048 sau 047 để lưu vị trí và màu đã áp dụng vào hồ sơ. Mẫu và cài đặt đèn không đồng bộ giữa thiết bị.

### 17/12/2026 · Bản 28 · Đi cùng bạn · Phase 27.4–27.6

- 27.4 Trưởng đoàn mở M → Tìm địa điểm → Thêm → Chia sẻ tuyến hoặc dùng tuyến đã lưu. Phòng giữ 1–5 điểm, tối đa 5 km mỗi chặng. Mở bảng đoàn xem thứ tự, dùng GPS đoàn trên bản đồ để quay lại sau khi chọn đích riêng.
- 27.5 Bảng đoàn liệt kê tài xế đang chờ. Trưởng đoàn chuyển chặng hoặc hoàn thành khi mọi xe dừng trong 12 m và có dữ liệu gần đây. Hành khách không tính thêm xe. Có thể dừng tuyến sớm. Tuyến tự chọn không trả thưởng.
- 27.6 Sau gián đoạn đồng bộ, tự thử lại hoặc bấm Thử nối lại. Khi phiên còn hiệu lực, lấy vị trí xe và chặng từ máy chủ. Sau khi hết phiên 35 giây, thử vào lại phòng cũ nếu còn mở, còn chỗ và có quyền. Không lưu mã mời lâu dài.

### 17/12/2026 · Bản 29 · Trải nghiệm di động · Phase 28.1–28.3

- 28.1 Trong Cài đặt mô phỏng → Điều khiển, đổi thứ tự ga và phanh độc lập với bên đặt bàn đạp. Có thể chuyển cụm di chuyển khi đi bộ và đi xe hai bánh sang phải. Giữ mặc định cũ và lưu lựa chọn trên trình duyệt.
- 28.2 Trong Hiển thị và âm thanh, bật tương phản cao cho nút và thông tin lái xe, giảm rung camera. Vẫn tôn trọng cài đặt giảm chuyển động của hệ điều hành.
- 28.3 Tiết kiệm pin có hai mức mục tiêu 30 FPS (mặc định) và 24 FPS (tỉ lệ điểm ảnh tối đa 0,85×). Điều chỉnh ngưỡng tự hạ chi tiết theo mục tiêu, giữ bước vật lý 1/120 giây. Cần đo pin và nhiệt thực tế trên Android và iOS.

### 17/12/2026 · Bản 30 · Kiểm tra phát hành · Phase 28.4–28.6

- 28.4 Đo Khám phá trên bản build ngoại tuyến với cùng mã thế giới, từ lúc nhấn nút đến khi hết màn hình tải. Ghi riêng thời gian dựng cảnh và số điểm ảnh. Mở lại sa hình với Xforce và xe số sàn để theo dõi thời gian và bộ nhớ sau khi thoát.
- 28.5 Kiểm tra gửi lặp yêu cầu mua xe đạp, sửa xe và đổi bố cục nhà. Mỗi mã yêu cầu chỉ tạo một dòng sổ giao dịch, giữ nguyên số dư và phiên bản hồ sơ khi thử lại. Gửi lại yêu cầu cũ sau giao dịch khác phải trả hồ sơ mới nhất.
- 28.6 Khám phá lưu ngay lúc tab bị ẩn. Thử tải lại khi ngoại tuyến, nối lại ghế đoàn còn hiệu lực và vào lại phòng bằng phiên mới khi ghế cũ hết hạn.
- Chạy lại bằng `CHROME_CHANNEL=chrome npm run release:check` sau khi nạp môi trường Node. Lệnh dùng PGlite và máy chủ cục bộ. So sánh các dòng `Scene check` cùng thiết bị và cấu hình. Mốc 15 giây dùng để phát hiện cảnh treo trong kiểm thử, không phải cam kết tốc độ trên máy người chơi.

## 17/12/2026 · Kế hoạch Bản 31–42 · Phase 29.1–34.8

**Đã triển khai cục bộ Bản 31–42. Bản 54 đã đo WebGL 30 phút trên Mac, còn thử điện thoại thật.** Bốn đợt gồm 12 bản, 43 phase nhỏ. Tiếp tục dùng Vercel và Supabase, ưu tiên điện thoại và máy tính cấu hình thấp. Phase 15 chuyển tên miền riêng vẫn ở backlog, ngoài bốn đợt này.

### Đợt 1 · Bản 31–34 · Mở rộng thế giới

| Bản | Các phase dự kiến |
|---|---|
| 31 · Đường sắt và tàu hỏa · Đã triển khai 17/12/2026 | 29.1 Dựng đường ray và nhà ga<br>29.2 Tàu chạy theo lịch, có âm thanh và rung nhẹ khi đi qua<br>29.3 Đèn đỏ nhấp nháy, chuông cảnh báo và barie nâng hạ tại đường ngang<br>29.4 Xe NPC xếp hàng chờ và đi tiếp khi barie mở |
| 32 · Bến phà và đường thủy · Đã triển khai 17/12/2026 · SQL 050 | 29.5 Bến phà hai bên sông<br>29.6 Mua vé, lái xe lên phà và qua sông<br>29.7 Thuyền đánh cá và tàu hàng hoạt động |
| 33 · Cao tốc chuyên sâu · Đã triển khai 17/12/2026 · SQL 051 | 30.1 Trạm thu phí ETC và thủ công<br>30.2 Ghi nhận điểm vào, tính phí theo quãng đường khi ra<br>30.3 Trạm dừng nghỉ lớn<br>30.4 Làn khẩn cấp và xe tuần tra cao tốc |
| 34 · Bãi đỗ xe thông minh · Đã triển khai 17/12/2026 · SQL 052 | 30.5 Lấy vé và thanh toán theo thời gian<br>30.6 Đèn báo ô trống và bảng số chỗ còn lại<br>30.7 Ghi nhớ vị trí đỗ và tìm xe qua điện thoại trong game |

### Đợt 2 · Bản 35–38 · Phương tiện và nghề nghiệp mới

| Bản | Các phase dự kiến |
|---|---|
| 35 · Xe đầu kéo và rơ-moóc · Đã triển khai cục bộ 17/12/2026 | 31.1 Mô hình đầu kéo mới<br>31.2 Khớp nối vật lý, góc quay độc lập, bánh moóc cắt vào trong khi ôm cua, tải trọng theo container<br>31.3 Ghép, tháo, xuống xe kiểm tra khớp nối và đánh lái khi lùi moóc<br>31.4 Điểm giao container chuyên dụng |
| 36 · Kho vận và xe nâng · Đã triển khai cục bộ 17/12/2026 | 31.5 Kho hàng có thể đi bộ vào<br>31.6 Điều khiển xe nâng và nâng hạ càng<br>31.7 Xếp pallet lên xe và kiểm tra tải trọng |
| 37 · Nghề dịch vụ đô thị · Đã triển khai cục bộ 17/12/2026 · SQL 053 | 32.1 Xe thu gom rác<br>32.2 Xe quét và rửa đường<br>32.3 Xe bảo trì đèn đường<br>32.4 Nhiệm vụ theo tuyến và khu vực |
| 38 · Sự cố và sửa xe · Đã triển khai cục bộ 17/12/2026 | 32.5 Thủng lốp, hết ắc quy và quá nhiệt động cơ, có tùy chọn bật hoặc tắt sự cố<br>32.6 Xuống xe thay lốp dự phòng<br>32.7 Mở nắp capo, kích bình và kiểm tra xe |

### Đợt 3 · Bản 39–41 · Kinh tế, giải trí và cạnh tranh

| Bản | Các phase dự kiến |
|---|---|
| 39 · Kinh doanh cho thuê xe · Đã triển khai cục bộ 17/12/2026 · SQL 054 | 33.1 Đưa xe cá nhân vào dịch vụ cho thuê<br>33.2 Khách NPC thuê theo thời hạn<br>33.3 Tiền cọc, khấu hao và lợi nhuận. Supabase xác nhận thời gian thuê, doanh thu và quyền sử dụng xe |
| 40 · Khu vui chơi · Đã triển khai cục bộ 17/12/2026 · SQL 055 | 33.4 Bowling<br>33.5 Bi-a<br>33.6 Máy gắp thú và quà lưu niệm<br>33.7 Tủ trưng bày phần thưởng tại nhà |
| 41 · Giải đua cá nhân · 17/12/2026 · Đã triển khai cục bộ, mùa theo tháng trên trình duyệt | 34.1 Xe bóng ma tái hiện thành tích tốt nhất<br>34.2 So sánh thời gian từng đoạn đường<br>34.3 Thử thách theo dòng xe<br>34.4 Bảng thành tích theo mùa |

**Giá thuê tham khảo cho Bản 39** tính theo ngày trong game. Cần cân đối với giá mua xe, thu nhập từ công việc và khấu hao trước khi áp dụng.

| Xe | Giá thuê dự kiến mỗi ngày |
|---|---:|
| Xe đạp điện | 30.000 ₫ |
| Xe máy | 70.000 ₫ |
| VinFast VF3 | 350.000 ₫ |
| Mitsubishi Xforce | 650.000 ₫ |
| BMW 330i | 1.500.000 ₫ |
| Xe tải | 1.200.000 ₫ |

### Đợt 4 · Bản 42 · Tối ưu thế giới lớn

17/12/2026 · Đã dùng chung hình học, tải cảnh theo hướng chạy và chia nhỏ việc thêm ô cảnh. Đã đo heap Node trong 60 phút mô phỏng. Ngày 18/12 đã [đo WebGL 30 phút trên Apple M4](docs/update-54.md). Còn thử khi lái trên điện thoại thật.

- 34.5 Tái sử dụng mô hình NPC và phương tiện.
- 34.6 Tải trước cảnh theo hướng di chuyển.
- 34.7 Giảm giật khi chuyển vùng ở tốc độ cao.
- 34.8 Kiểm tra rò rỉ bộ nhớ khi chơi liên tục 30–60 phút.

## 17/12/2026 · Hai phase bổ sung theo phản hồi người chơi

Đã triển khai riêng cả hai phase ngày 17/12/2026 và kiểm tra cục bộ. Giữ nguyên thứ tự Bản 31–42 và Phase 15 trong backlog. Xem kết quả và phạm vi kiểm tra trong [tiến độ](TIEN-DO.md).

### Phase 35.1 · Bàn giao hàng tận tay trước khi hiện việc tiếp theo

- Hiện trạng trong `src/career.jsx` là cả cảnh giao từ xe và động tác trao hàng khi đi bộ đều có điều kiện loại xe hai bánh. Kiểm tra trước với đơn giao trà sữa bằng xe đạp điện.
- Khi đủ điều kiện giao, giữ cảnh 3D và chọn góc thấy cả người giao, người nhận và món hàng. Người giao đưa hàng ra, khách đưa tay nhận, món hàng chuyển sang tay khách rồi khách gật đầu. Với xe hai bánh, thể hiện động tác lấy hàng từ giỏ hoặc thùng nếu có.
- Chỉ hiện biên nhận sau khi cảnh trao nhận kết thúc và giao dịch được xác nhận. Để người chơi chủ động bấm **Giao đơn tiếp** hoặc **Về bảng việc**. Giữ đúng thứ tự này cả với đơn ghép.
- Kiểm tra ô tô, xe đạp điện và xe máy trên máy tính, điện thoại dọc và ngang. Khi mạng chậm, giữ cảnh và báo đang xác nhận. Nếu thử lại, không trả thưởng hai lần hoặc tự chuyển đơn khi giao thất bại.

### Phase 35.2 · Quan sát đầu xe khi lùi

- Cập nhật 18/12/2026. Mặc định vào R giữ góc đang dùng như lúc tiến, kể cả khi có cấu hình cũ. Chỉ khi bật lại tùy chọn tự mở camera sau mới dùng camera phía sau làm khung chính và bổ sung ô nhìn từ trên xuống thấy toàn bộ thân xe, hai góc đầu xe và vật cản xung quanh. Giữ quy ước trái phải rõ ràng giữa ảnh lùi và sơ đồ.
- Vẽ vùng đầu xe quét qua theo góc lái và kích thước từng xe. Làm nổi bật góc trước có nguy cơ va chạm, kể cả khi phía sau vẫn trống.
- Cho phép phóng to hoặc thu gọn ô phụ. Không che vô lăng, ga, phanh hay cần số khi xoay điện thoại. Trả lại góc nhìn trước đó khi ra khỏi R nếu camera lùi bật tự động.
- Kiểm tra ở Nghề nghiệp, Khám phá và Trường lái với xe ngắn và xe dài. Khi lùi đánh lái sát cột hoặc tường ở cả hai phía, người chơi phải thấy đầu xe văng về bên nào trước khi chạm. Kiểm tra cả chế độ tiết kiệm pin.

## 17/12/2026 · Kế hoạch Bản 43–55

**Đã triển khai cục bộ Bản 43–55 ngày 18/12/2026.** 13 bản, 66 phase nhỏ. Phase 15 chuyển tên miền riêng tiếp tục ở backlog.

### Đợt 1 · Giao thông và môi trường

| Bản | Phạm vi dự kiến |
|---|---|
| 43 · Thời tiết · Đã triển khai cục bộ | 36.1 Đường ngập theo lượng mưa và khoảng sáng gầm xe<br>36.2 Nước bắn theo tốc độ bánh<br>36.3 Gió ngang tác động xe tải và xe hai bánh<br>36.4 Cây đổ, sạt lở và đóng đường<br>36.5 GPS tìm đường tránh |
| 44 · Giao thông thông minh · Đã triển khai cục bộ | 36.6 Ùn tắc theo lưu lượng thực tế<br>36.7 NPC vượt xe chậm<br>36.8 Xe bị chắn bấm còi<br>36.9 NPC đi vòng nơi xảy ra tai nạn<br>36.10 Xe ưu tiên hú còi và các xe nhường đường |
| 45 · Công trình giao thông · Đã triển khai cục bộ | 37.1 Cầu nâng cho tàu thuyền<br>37.2 Ánh sáng chuyển tiếp ở cửa hầm<br>37.3 Điều tiết từng chiều ở đường thi công<br>37.4 Biển điện tử theo tình trạng đường<br>37.5 Đường cấm theo giờ và tải trọng |

### Đợt 2 · Phương tiện và nghề nghiệp

| Bản | Phạm vi dự kiến |
|---|---|
| 46 · Sân bay · Đã triển khai cục bộ | 38.1 Nhà ga, đường băng và máy bay hoạt động<br>38.2 Đón khách theo lịch bay<br>38.3 Xe hành lý<br>38.4 Xe buýt ra máy bay<br>38.5 Vận chuyển hàng hóa hàng không |
| 47 · Xây dựng · Đã triển khai cục bộ | 38.6 Xe ben và xe trộn bê tông<br>38.7 Điều khiển máy xúc<br>38.8 Chở đất đá và vật liệu<br>38.9 Chuyển động nâng thùng và đổ hàng<br>38.10 Công trình thay đổi theo tiến độ giao vật liệu |
| 48 · Nông nghiệp · Đã triển khai cục bộ | 39.1 Ruộng, trang trại và vườn cây<br>39.2 Máy kéo và máy gặt<br>39.3 Thu hoạch<br>39.4 Chở nông sản đến chợ<br>39.5 Giá thu mua theo nguồn cung |
| 49 · Cứu thương và cứu hỏa · Đã triển khai cục bộ | 39.6 Xe chuyên dụng<br>39.7 Tổng đài khẩn cấp<br>39.8 Động tác đưa người lên cáng<br>39.9 Vòi phun chữa cháy<br>39.10 Đánh giá thời gian và độ an toàn |

**Bản 46 · Sân bay Bắc Thành (38.1–38.5)**

- Mở bản đồ M, chọn Sân bay Bắc Thành để tới nhà ga, sân đỗ B2 hoặc kho hàng không. TX246 hạ cánh mỗi hai phút thực. Bảng nhà ga hiển thị trạng thái chuyến bay.
- Trong Nghề nghiệp, chọn xe phù hợp rồi nhận ca tại Gara nhánh Bắc. Dừng hẳn trong 7 m và kéo phanh tay tại từng điểm GPS. Hoàn tất hai điểm rồi kết ca ở Kho công nghiệp.
- Đón khách TX246 cần 150 XP và xe con phù hợp. Xe tải C1 chở vali từ 200 XP hoặc chở hàng không từ 300 XP. Minibus và xe khách chạy tuyến sân đỗ từ 250 XP.
- Tài khoản online cần chạy [SQL 056](supabase/migrations/202612180056_airport.sql) sau 055 và [kiểm tra 056](docs/sql/check-056.sql) trước khi phát hành.

**Bản 47 · Công trường Bến Cảng (38.6–38.10)**

- Trong Nghề nghiệp, chọn xe ben hoặc tải C1 cho ca san nền (250 XP). Xe tải C1 cũng có thể gắn bồn trộn theo ca (300 XP). Nhận ca tại Kho công nghiệp.
- Tới vòng GPS, dừng hẳn và kéo phanh tay. Tại bãi máy xúc, lần lượt chọn Xúc đất đá → Quay cần → Trút vào ben. Với xe trộn, chọn Nạp bê tông tại trạm trộn.
- Lái tới công trường và nâng thùng hoặc xả bê tông. Tải trọng chỉ tính từ lúc nạp đến lúc đổ. Công trường hiện trước mốc dự kiến. Kết ca tại Bến cảng để ghi tiến độ và nhận tiền.
- Mỗi ca hoàn tất tăng một mốc từ mặt bằng qua móng, cột, khung rồi hoàn thiện. Vẫn nhận được việc sau mốc 4/4. Tiến độ riêng từng hồ sơ, lưu trên Supabase với tài khoản online.
- Áp dụng [SQL 057](supabase/migrations/202612180057_construction.sql) sau 056, chạy [kiểm tra 057](docs/sql/check-057.sql) trước khi phát hành.

**Bản 48 · Nông trại Đồng Nam (39.1–39.5)**

- Mở bản đồ M trong Nghề nghiệp, tìm nhóm Nông trại Đồng Nam. Có ruộng lúa, vườn cam và chợ nông sản. Cảnh và máy móc chỉ tải khi ở gần.
- Chọn tải C1. Ca cam cần 150 XP, ca lúa cần 200 XP. Nhận ca tại Kho công nghiệp. Dừng trong 7 m và kéo phanh tay ở ruộng hoặc vườn để khởi động máy theo chu trình tự động. Xe chở 1,6 tấn cam hoặc 2,2 tấn lúa tới chợ. Dừng và kéo phanh tay để bán, sau đó về Bến cảng kết ca.
- Giá thu mua riêng mỗi hồ sơ, chốt khi nhận ca. Mỗi ca hoàn tất giảm giá mặt hàng vừa bán và tăng giá mặt hàng còn lại một bậc, tối đa ba bậc mỗi chiều so với mức gốc. Cước 2.625 m tính riêng. Hủy chuyến không đổi nguồn cung.
- Chạy [SQL 058](supabase/migrations/202612180058_agriculture.sql) sau 057, sau đó [kiểm tra 058](docs/sql/check-058.sql) trước khi phát hành.

**Bản 49 · Tổng đài khẩn cấp (39.6–39.10)**

- Trong Nghề nghiệp, mở Tổng đài khẩn cấp khi chưa có chuyến. Xem địa điểm, cự ly, thời gian mục tiêu và tiền công. Cấp cứu cần xe con và 200 XP, cứu hỏa cần tải C1 và 300 XP.
- Xe chuyên dụng theo ca giữ thông số lái và tình trạng xe đã chọn. Đi theo GPS, dừng hẳn trong phạm vi 10 m ở từng điểm. Ca cấp cứu có cửa sau mở, nâng cáng, gập chân, đưa bệnh nhân lên và bàn giao. Ca cứu hỏa có thang, cụm bơm, vòi nối xe và nhân viên phun nước.
- Tổng đài đánh giá thời gian từ lúc nhận bệnh nhân hoặc thiết bị đến hết cảnh bàn giao, kèm trạng thái hư hỏng phát sinh. Kết quả hiển thị cuối chuyến. Giữ cách thanh toán và xác thực các ca dịch vụ hiện có, không cần SQL mới.

### Đợt 3 · Cuộc sống và kinh tế

| Bản | Phạm vi dự kiến |
|---|---|
| 50 · Quan hệ NPC · Đã triển khai cục bộ | 40.1 Tên, nghề và địa chỉ riêng<br>40.2 Khách quen nhớ tài xế<br>40.3 Hội thoại có lựa chọn<br>40.4 Khách gọi đặt xe trực tiếp<br>40.5 Hợp đồng theo độ thân thiết |
| 51 · Công ty vận tải · Đã triển khai cục bộ | 40.6 Tên và logo công ty<br>40.7 Tuyển tài xế NPC<br>40.8 Phân xe và tuyến<br>40.9 Quản lý lương, chi phí và doanh thu, xác thực trên Supabase và giới hạn thu nhập thụ động<br>40.10 Mở chi nhánh |
| 52 · Đấu giá xe · Đã triển khai cục bộ | 41.1 Phiên đấu giá giới hạn thời gian<br>41.2 Xe thanh lý theo tình trạng<br>41.3 Kiểm tra trước khi đấu<br>41.4 Phục chế để bán lại<br>41.5 Lịch sử sở hữu và giá trị xe |

**Bản 50 · Quan hệ NPC (40.1–40.5)**

- Tám hành khách có tên, nghề, địa chỉ, diện mạo và câu chuyện riêng. Sau khi hoàn thành chuyến taxi hoặc xe ôm, người chơi có thể nhận cuộc gọi từ khách quen ngay trên Bảng việc hoặc trong Điện thoại → Danh bạ / Nhận khách. Địa chỉ dùng cho hồ sơ, GPS dùng tám điểm hẹn hiện có.
- Chọn trò chuyện hoặc để khách nghỉ. Khách nhớ lựa chọn sau khi kết ca. Chuyến 4 sao tăng 1 điểm, 5 sao tăng 2 điểm, tối đa 5 điểm mỗi người.
- Từ 3 điểm, có thể chọn chạy hợp đồng riêng khi nhận cuộc gọi. Mỗi 3 chuyến hợp đồng đạt ít nhất 4 sao với cùng một người được thưởng 120.000 ₫. Chuyến bị hủy không cộng lượt. Hợp đồng 5 chuyến hiện có vẫn hoạt động độc lập.
- Chạy [SQL 059](supabase/migrations/202612180059_regulars.sql) sau 058, rồi [kiểm tra 059](docs/sql/check-059.sql). Quan hệ bắt đầu tính từ chuyến hoàn tất sau cập nhật, lưu tại driver_life.regulars theo hồ sơ.

**Bản 51 · Công ty vận tải (40.6–40.10)**

- Trong Nghề nghiệp → Kinh doanh → Công ty vận tải, có thể đặt tên dài 3–28 ký tự và chọn một trong bốn logo. Giữ nguyên các tài xế, xe và ca đã giao. Bốn tài xế NPC có chuyên môn riêng. Mỗi ca cần một xe dự phòng còn sử dụng được.
- Giới hạn 12 giờ ca mới mỗi tài xế theo ngày giao tuyến, đặt lại lúc 0 giờ Việt Nam. Mỗi ca chạy một lần, không tự lặp. Phải nhận lãi mới có thể giao lại xe và tài xế.
- Sau 3, 6 và 10 ca đã nhận lãi của toàn đội, có thể đầu tư lần lượt vào Trung tâm (nội thành, liên tỉnh), Bắc Thành (sân bay) và Bến Cảng (container, kho vận). Mỗi chi nhánh chỉ tăng doanh thu cho ca mới đúng tuyến, không tạo tiền khi xe nghỉ. Vốn và khoản cộng theo từng nền kinh tế hiển thị trước khi mở.
- Báo cáo tách doanh thu, lương, chi phí xe, vận hành và kết quả sau đầu tư. Các khoản chi trước Bản 51 giữ tổng cũ. Bảo dưỡng thủ công tính riêng trong ví.
- Chạy [SQL 060](supabase/migrations/202612180060_carrier.sql) sau 059 và [kiểm tra 060](docs/sql/check-060.sql) trước khi phát hành.

Bản 52 mở phiên chung mỗi 10 phút trong gara online. Người chơi xem tình trạng xe, phí phục chế và lãi/lỗ dự kiến trước khi đặt giá. Supabase giữ tiền người dẫn đầu, hoàn khi bị vượt giá và xử lý nhận xe sau khi phiên đóng. Chạy [SQL 061](supabase/migrations/202612180061_auctions.sql) sau 060 rồi [kiểm tra 061](docs/sql/check-061.sql).

### Đợt 4 · Điều khiển, tài khoản và hiệu năng

| Bản | Phạm vi dự kiến |
|---|---|
| 53 · Điều khiển và tài khoản · Đã triển khai cục bộ | 42.1 Tay cầm Xbox và PlayStation<br>42.2 Vô lăng vật lý trên trình duyệt tương thích<br>42.3 Hiệu chỉnh vùng chết và độ nhạy<br>42.4 Nghiêng điện thoại để lái<br>42.5 Cấu hình theo thiết bị<br>42.5.1 Đăng nhập Facebook · Pending |
| 54 · Tối ưu kỹ thuật · [Đã triển khai cục bộ](docs/update-54.md) | 42.6 Hoàn tất đo WebGL 30–60 phút trên thiết bị thật từ Bản 42<br>42.7 Khôi phục cảnh khi mất WebGL context<br>42.8 Chuyển một phần tính toán giao thông sang Web Worker<br>42.9 Giảm dữ liệu đồng bộ trong phòng<br>42.10 Đo thời gian từng khung hình để tìm nguyên nhân giật |

Bản 53 đã có cấu hình thiết bị và Facebook trong mã nguồn. Còn thử phần cứng và OAuth thật theo [hướng dẫn Bản 53](docs/update-53.md). Facebook mặc định tắt đến khi cấu hình máy chủ.

#### Phase 42.5.1 · Đăng nhập Facebook · Pending

18/12/2026 · Tạm dừng cấu hình và phát hành theo yêu cầu. [Mốc tiếp tục](docs/update-53.md).

- Dùng Supabase Auth trên máy tính và điện thoại. Cấu hình ứng dụng Meta, Facebook Login, URL chuyển hướng OAuth và App ID, App Secret trong Supabase.
- Lấy tên và ảnh khi được cấp quyền. Xử lý trường hợp thiếu email. Chỉ liên kết từ tài khoản đã xác thực, bảo toàn tiền, xe, nhà và tiến độ.
- Kiểm tra tài khoản trùng và ngăn nhận lại thưởng khởi đầu. Chỉ cho hủy liên kết nếu còn phương thức đăng nhập khác.

### Đợt 5 · Bản 55 · Giải trí trên xe

Đã triển khai cục bộ ngày 18/12/2026. Giữ sáu kênh tổng hợp, thêm MP3 và hai kênh nhạc gốc theo giờ. Mở bằng P, chuyển bằng [ và ]. Đài HTTPS ngoài cần nguồn được cấp phép theo [hướng dẫn Bản 55](docs/update-55.md).

- **43.1 · Màn hình giải trí.** Hiện ảnh bìa, tên bài, ca sĩ và các nút phát, tạm dừng, chuyển bài, chỉnh âm lượng.
- **43.2 · Nhạc cá nhân.** Chọn nhiều file MP3 trên máy tính hoặc điện thoại, lập danh sách phát, phát ngẫu nhiên và lặp bài. Phát trực tiếp trên thiết bị, không tải nhạc lên Vercel hay Supabase.
- **43.3 · Radio trực tuyến.** Chỉ tích hợp nguồn được phép phát. Lưu đài yêu thích và cho phép tự chuyển đài khi mất kết nối nếu người chơi bật tùy chọn.
- **43.4 · Âm thanh theo vị trí.** Nghe rõ trong cabin. Khi xuống xe, âm thanh lọc qua cửa và nhỏ dần theo khoảng cách, mở cửa nghe rõ hơn. Hạ âm lượng lúc GPS chỉ đường hoặc có cuộc gọi rồi khôi phục.
- **43.5 · Điều khiển.** Mở trình phát và chuyển bài bằng phím tắt, điều khiển qua điện thoại trong game và nút thu gọn trên mobile. Chọn phím còn trống khi triển khai vì J đang điều khiển gạt mưa.

Đã thử chuyển nguồn, mô phỏng suy giảm âm thanh và mất kết nối, kiểm tra bố cục dọc và ngang trên Chrome. Còn thử trên điện thoại thật với cuộc gọi, chỉ dẫn GPS và đài trực tiếp được phép phát.

### 18/12/2026 · Bản 43 · Phase 36.1–36.5

- Trong Khám phá và Nghề nghiệp chơi đơn, chọn Mưa rồi tìm dấu cảnh báo trên bản đồ. Đường nhánh có lối vòng ở Đô thị, Nông thôn và Ven biển có thể ngập. Vùng cao và Sa mạc đá đỏ có sạt lở. Khu công nghiệp và Thảo nguyên có cây đổ. Giữ sự kiện cũ khi xe hoặc người chơi còn ở gần để tránh xuất hiện chướng ngại ngay trước mặt.
- Mực nước mô phỏng tại điểm ngập từ 6 đến 32 cm theo lượng mưa tích lũy. Xe gầm thấp chịu lực cản lớn hơn. Nước bắn theo tốc độ và độ sâu. Gió ngang ảnh hưởng rõ hơn với xe tải và xe hai bánh đang chạy.
- GPS tìm lối vòng hai chiều. Khi không có đường vòng qua đoạn bị đóng, ẩn tuyến và báo cho người chơi. Chưa đồng bộ sự kiện chặn đường ở Đoàn xe.

### 18/12/2026 · Bản 44 · Phase 36.6–36.10

- **36.6** Trên trục chính, xe giảm tốc dần khi có ít nhất hai xe chạy chậm phía trước trong cùng làn và tăng tốc dần khi hàng xe tan, kể cả ngoài giờ cao điểm.
- **36.7** Xét thời gian bám sau xe chậm, báo rẽ trước khi vượt trên đường hai chiều và kiểm tra lại khoảng trống. Tránh đổi sang làn cũng đang tắc.
- **36.8** NPC phía sau nhắc còi một lần sau 3,5 giây bị người chơi chắn đường. Các xe dùng chung khoảng nghỉ 12 giây. Hạn chế còi lúc đêm, gần giao lộ và khi nhường đường.
- **36.9** Xe trên trục chính có thể lách qua hiện trường xe hai bánh ngã sau khi chờ và kiểm tra làn bên cạnh. Nếu không đủ chỗ thì dừng. Phạm vi là tránh tại chỗ, chưa tính tuyến qua phố khác.
- **36.10** Nhường xe cấp cứu tại nút giao đường nhánh, dịch về lề khi đủ chỗ. Còi ưu tiên chọn xe gần nhất trong 85 m và đổi nhịp khi cách dưới 26 m. Cả hai loại còi dùng âm lượng xe lưu thông.

### 18/12/2026 · Bản 45 · Phase 37.1–37.5

Mở bản đồ bằng M và chọn **Công trình giao thông** để dẫn đường đến điểm tiếp cận. Danh sách phụ thuộc địa hình trong vùng đang tải. Dùng mã thế giới `vdo3` với tất cả các vùng để thử đủ bốn loại địa điểm.

- **37.1** Cầu nâng hai cánh trên đoạn có sông. Barie chặn xe vào trước khi nâng, chờ xe, moóc hoặc người chơi rời mặt cầu, mở lại khi tàu đã qua và cầu hạ xong.
- **37.2** Hầm có vách, dải phản quang và đèn trần. Ánh sáng thay đổi dần ở cửa hầm, ẩn hiệu ứng mưa tuyết khi ở bên trong.
- **37.3** Đoạn thi công cấp lượt 16 giây mỗi chiều, giữa hai lượt có 8 giây đỏ cả hai chiều. Xe người chơi và NPC trên trục chính cùng chịu tín hiệu.
- **37.4** Biển điện tử hai đầu cập nhật theo trạng thái công trình. Cảnh báo dừng dùng chung vùng hiển thị với chỉ dẫn GPS trên màn hình nhỏ.
- **37.5** Một số đường nhánh có tuyến vòng cấm xe trên 3,5 t từ 6h đến trước 9h và từ 16h đến trước 19h theo giờ game. GPS chọn đường vòng theo khối lượng mô phỏng của mẫu xe. Chưa cộng riêng khối lượng từng kiện hàng.
- Chu kỳ cầu và công trường chạy cục bộ, chưa đồng bộ trạng thái giữa nhiều máy trong Đoàn xe. Giữ Phase 15 ở backlog.

## Lộ trình sau Bản 55 · Phase 44–50 · 18/12/2026

Phạm vi đã chốt theo thứ tự dưới đây. Phase 15 về tên miền và 42.5.1 về đăng nhập Facebook vẫn tạm dừng độc lập.

### Phase 44 · Đưa 24 xe chuyên dụng vào Nghề nghiệp · Đã triển khai cục bộ

[Danh mục xe, giá, XP và việc phù hợp](src/game/special-career.js) dùng chung cho cả hai thế hệ hồ sơ. [Migration 063](supabase/migrations/202612180063_specialists.sql) đã kiểm thử cục bộ, chưa áp dụng lên máy chủ. Thiết bị chạy theo bước nhận, tác nghiệp và bàn giao. Các thay đổi vật lý lên vật thể ngoài xe nằm ở Phase 46–47.

| Mốc | Phạm vi | Điều kiện nghiệm thu |
|---|---|---|
| 44.1 | Giao dịch từ Showroom | Xem xe, mở đúng mẫu ở gara, xác nhận mua hoặc bán theo hồ sơ đang chơi |
| 44.2 | Giá và XP | Kiểm tra tiền, XP, quyền sở hữu và ca đang chạy ở máy khách và PostgreSQL |
| 44.3 | Gara | Đặt mua, cất xe, chọn lại, lưu tình trạng và trả xe đang bán về xe khởi đầu |
| 44.4 | Ghép xe với 36 công việc | Giữ xe cũ, lọc việc đúng loại, giữ các mốc XP và quy tắc thưởng |
| 44.5 | Âm thanh | Phân biệt động cơ theo loại xe và thay đổi theo tải |
| 44.6 | Vật lý | Cập nhật khối lượng, độ nghiêng và phanh khi nhận, giao hoặc hủy chuyến |
| 44.7 | Khoang lái | Cụm thiết bị theo xe, hiển thị tải và trạng thái vận hành |
| 44.8 | Tương tác | Gắn thiết bị với điểm tác nghiệp và tiến trình chuyến. Các mô phỏng chuyên sâu thuộc Phase 46–47 |

### Phase 45 · Hoàn thiện ngoại thành · Đã triển khai cục bộ 18/12/2026

[Ảnh trong game, hướng dẫn và số đo](docs/ngoai-thanh/README.md#phase-45--đèo-mây-và-vận-tải-vùng-cao). Có 13 điểm GPS. Ba hợp đồng trong Khám phá lưu tiến trình và chấm sao riêng. Đá sạt cố định, chưa có sạt lở động. Chưa phát hành hoặc đo FPS trên điện thoại thật.

45.1 Ruộng lúa, ruộng bậc thang và vườn cây. 45.2 Làng, chợ và quán ven đường. 45.3 Thác, suối và cầu treo. 45.4 Đèo, vực và sạt lở. 45.5 Sương theo độ cao. 45.6 Xe ngược chiều và chỗ tránh. 45.7 Trạm nghỉ, bãi quay đầu và điểm ngắm cảnh. 45.8 Hợp đồng vận tải vùng cao.

### Phase 46 · Công trình và nông nghiệp · Đã triển khai cục bộ 18/12/2026

[Hướng dẫn và bảy ảnh trong game](docs/phase-46/README.md). Ba ca Nghề nghiệp có thao tác từng bước. Máy chạy theo đường định sẵn trong bãi. Lưu sau mỗi điểm GPS, quyết toán và tăng mốc xây dựng khi kết ca. Chưa phát hành.

46.1 Xúc đất lên xe ben. 46.2 Đổ vật liệu. 46.3 Lu nền đường. 46.4 Đổ bê tông. 46.5 Cày ruộng. 46.6 Thu hoạch lúa. 46.7 Cập nhật diện mạo công trình theo tiến độ.

### Phase 47 · Cứu hộ và dịch vụ công cộng · Đã triển khai cục bộ 18/12/2026

[Hướng dẫn và tám ảnh trong game](docs/phase-47/README.md). Cứu hộ tại chỗ thay đổi theo loại xe. Xe thang bổ sung cứu người sau khi dập lửa. Hai ca vệ sinh chia từng điểm GPS thành hai bước. Máy chạy hoạt ảnh khi người chơi bấm thao tác, chỉ lưu khi xong điểm hoặc chuyến. Xe được tời tại chỗ, chưa có chặng kéo về gara.

47.1 Kéo xe bằng cáp. 47.2 Đưa xe hỏng lên sàn. 47.3 Vận chuyển bệnh nhân. 47.4 Phun nước dập lửa. 47.5 Giải cứu bằng xe thang. 47.6 Ép rác, quét và tưới đường.

### Phase 48 · Đồ họa 3D · Đã triển khai cục bộ 18/12/2026

[Ảnh trong game và số liệu WebGL](docs/phase-48/README.md). Dùng shader cho trời, gió, bóng xe giản lược trên đường ướt và vật liệu xe chuyên dụng. Giới hạn bộ đệm vệt bánh và hạt bụi.

48.1 Bình minh và hoàng hôn. 48.2 Phản chiếu khi mưa. 48.3 Bụi sau bánh. 48.4 Vệt bánh trên đất. 48.5 Cây theo gió. 48.6 Vật liệu thân xe, kính và kim loại.

### Phase 49 · Chơi nhiều người · Đã triển khai cục bộ 18/12/2026

[Hướng dẫn và ảnh hai người chơi](docs/phase-49/README.md). Công ty theo phòng, mời thuê có xác nhận và chia thưởng từng chuyến. Vận tải, cứu hộ và thi công dùng GPS đoàn. Đồng bộ 23 mẫu chuyên dụng và trạng thái thiết bị. Cần migration 064 sau 063 trước khi phát hành.

49.1 Nhiệm vụ chung. 49.2 Phối hợp cứu hộ và thi công. 49.3 Thuê người chơi làm tài xế. 49.4 Công ty vận tải nhiều người. 49.5 Đồng bộ xe chuyên dụng và thiết bị.

### Phase 50 · Tối ưu và phát hành · Đã kiểm tra cục bộ, chờ máy thật và phát hành

[Bản 14.0.0 và số liệu kiểm tra](docs/phase-50/README.md). Đã đo WebGL, giảm chi tiết địa hình và cây xa, chạy 30 phút trên Chrome và mô phỏng 60 phút trong Node. Kiểm tra migration đến 064 và sổ giao dịch trên PGlite. Còn thử điện thoại cấu hình thấp thật, đối soát hệ thống đích và phát hành.

50.1 Đo và tối ưu GPU, RAM, tải bản đồ. 50.2 Điều chỉnh chi tiết theo khoảng cách. 50.3 Thử điện thoại cấu hình thấp. 50.4 Lái liên tục 30–60 phút. 50.5 Kiểm tra migration, giao dịch và phát hành.

### Bổ sung sau Phase 50 · 18/12/2026 · Trạm xăng, bản đồ và SEO

- [Hướng dẫn và ảnh chụp](docs/tram-xang/README.md). Cuộn trong bản đồ từ 0,5× đến 4×. Trạm 3D có lối lái vào và hai trụ, tính 18.000 đồng/lít theo dung tích xe trong Nghề nghiệp.
- HTML riêng cho 11 trang game và 5 trang sổ tay, có canonical, Open Graph và ảnh chia sẻ theo trang. Giữ phạm vi sitemap hiện hành.
- Kiểm tra cục bộ. Còn áp dụng migration 065 sau 064 trên hệ thống đích, phát hành web và xác minh ảnh chia sẻ trên tên miền thật.

### Lộ trình nâng cấp theo nghiên cứu Strada · 18/12/2026

- **Phase 51 · Âm thanh động cơ cao cấp · Đã kiểm tra cục bộ.** [Ảnh, âm thanh và số đo](docs/phase-51/README.md). AudioWorklet cho BMW 330i, Mercedes GLC và ba xe thể thao Strada. Bổ sung Corsa 6S, Falco R, Strale 82 vào Showroom, Khám phá và gara Nghề nghiệp. Giá 650 triệu đến 1,45 tỷ đồng, mở khóa từ 4.200 đến 6.000 XP. Giữ bộ âm thanh nhẹ cho xe khác và chế độ tiết kiệm pin.
- **Phase 52 · Tài nguyên 3D và vật liệu Strada · Đã kiểm tra cục bộ.** [Ảnh và kết quả thử](docs/phase-52/README.md). Dùng chung tài nguyên theo nhu cầu, hai mức chi tiết giữ trục bánh, vật liệu thân xe, giọt mưa, đá và vỏ cây. Còn đo VRAM và thử máy thật.
- **Bổ sung Phase 52 · Tiếp nhiên liệu trên Đèo Mây.** Ba trạm xăng và sạc ở Chân đèo, Đồi Thông, Cầu Suối. Khám phá một mình có GPS tìm trạm theo đường đi, dự báo tiêu hao khi lên dốc và tiếp ứng 15% khi xe dừng hẳn lúc cạn bình.
- **Phase 53 · Phản chiếu động · Đã kiểm tra cục bộ.** [Ảnh và kết quả Chrome](docs/phase-53/README.md). Lớp phủ sơn, kính và đèn Strada. Xe người chơi dùng CubeCamera từng mặt ở Cao và Ultra trong Khám phá. Giảm nhịp theo thời gian khung hình và chi phí CPU. Còn thử máy thật.
- **Phase 54 · Nội thất · Đã kiểm tra cục bộ.** [Ảnh khoang lái của năm xe](docs/phase-54/README.md). Nội thất riêng cho Corsa 6S, Falco R và Strale 82. Đồng hồ vòng tua và ba gương trực tiếp cho cả ba xe cùng BMW 330i và Mercedes GLC. Còn thử trên điện thoại thật.
- **Phase 55.1 · Mặt đường · Đã kiểm tra cục bộ.** [Ảnh khô, mưa và sau mưa](docs/phase-55.1/README.md). Độ nhám theo hạt nhựa, vệt mòn theo làn, nước đọng giảm trên dốc. Dùng lại ảnh phản chiếu Phase 53 trên Cao và Ultra. Còn thử máy thật.
- **Phase 55.2 · Rừng và địa hình · Đã kiểm tra cục bộ.** [Ảnh và số đo Đèo Mây](docs/phase-55.2/README.md). Thông năm tầng, cây lá rộng, tre, bụi thấp, cỏ và đá ven vách. Giảm chi tiết theo khoảng cách và cấu hình. Còn thử điện thoại thật.
- **Phase 55.3 · Ánh sáng · Đã kiểm tra cục bộ.** [Ảnh theo giờ trên Đèo Mây](docs/phase-55.3/README.md). Bóng tán cây theo gió và nắng, mây theo hướng sáng, sương sớm theo địa hình và thời tiết tự động theo vùng. Còn thử điện thoại thật.
- **Phase 55.4 · Đèo Hải Vân · Đã kiểm tra cục bộ.** [Ảnh và kiểm tra](docs/phase-55.4/README.md). Tuyến đèo ven biển, điểm ngắm cảnh, biển báo và hộ lan. Kết nối hai đầu tuyến với GPS.
- **Phase 55.5 · Hầm Hải Vân · Đã kiểm tra cục bộ.** [Ảnh và kiểm tra](docs/phase-55.5/README.md). Thêm nhánh xuyên núi song song đường đèo, cửa hầm, đèn, quạt, hốc dừng, âm vang, chuyển sáng và dẫn đường qua hầm. Kiểm tra sáu góc máy và va chạm hai chiều.
- **Phase 56 · Máy ảnh · Đã kiểm tra cục bộ.** Khung ảnh. Mở rộng chế độ chụp ảnh và góc máy điện ảnh, giữ chu kỳ phím X.
- **Phase 57 · Hư hỏng · Đã kiểm tra cục bộ trên Xforce.** Ảnh hông xe. Trầy xước và móp thân theo vị trí va chạm.
- **Phase 58 · Hiệu năng · Đã đo cục bộ, chờ thiết bị thật.** [So sánh trên Hải Vân](docs/phase-58/README.md). Đo khung hình, GPU, RAM, pin và nhiệt trên điện thoại. So sánh theo từng phase trên cùng tuyến.

## Phase 59 · Giáng sinh và nhà thờ · Đã duyệt

- **59.1 · Kiến trúc 3D · Đã triển khai cục bộ.** [Ánh Sao, An Bình và Thiên Ân](docs/phase-59.1/README.md), sân xe, lối đi, cổng, hàng rào, cửa tự mở và GPS.
- **59.2 · Nội thất và đi lại · Đã kiểm tra cục bộ.** Ảnh ba nhà thờ. Ghế gỗ, bàn thờ, bục giảng, nến, đèn chùm, trần vòm và ngồi bằng Enter trong góc nhìn thứ ba.
- **59.3 · Trang trí Giáng sinh · Đã kiểm tra cục bộ.** [Ảnh ban đêm của ba nhà thờ](docs/phase-59.3/README.md). Cây thông, hang đá, máng cỏ, ngôi sao, quà, vòng lá, đèn theo giờ và tuyết nhẹ ở Thiên Ân.
- **59.4 · Linh mục và giáo dân · Đã kiểm tra cục bộ.** Ảnh và âm thanh tại ba nhà thờ. Linh mục giảng, giáo dân tìm ghế, ca đoàn và organ chạy theo vòng thử trước khi tích hợp lịch lễ ở 59.6.
- **59.5 · Bài giảng tiếng Việt · Đã kiểm tra cục bộ.** [Nghe thử ba bài](docs/phase-59.5/README.md). Giọng Nam Minh, phụ đề tùy chọn, âm thanh định hướng và độ vang riêng theo nhà thờ.
- **59.6 · Giờ lễ · Đã kiểm tra cục bộ.** [Lịch, chuông và ảnh đêm 24/12](docs/phase-59.6/README.md). Ba nhà thờ dùng giờ Việt Nam trong game, có chuông báo và 12 tiếng lúc giao ngày.
- **59.7 · Giáng sinh toàn thành phố · Đã kiểm tra cục bộ.** Hồ Sen và các khu phố. Cây thông, vòm sao, đèn phố và công viên, showroom, nhà dân, mũ và khăn NPC, nhạc không lời soạn riêng.
- **59.8 · Hoàn thiện · Đã kiểm tra cục bộ.** [Công tắc, camera, âm thanh và số đo Chrome](docs/phase-59.8/README.md). Giữ nhà thờ và lịch lễ khi tắt trang trí. Chưa đo trên điện thoại thật.

## Phase 61 · Đời sống giáo xứ và nâng cấp độ chân thực

Áp dụng cho 10 giáo xứ. Giữ các hoạt động trong cùng thế giới 3D và bảo toàn lối đi giữa các hàng ghế. Mục 61.10 còn chờ kiểm tra thiết bị.

- **61.1 · Nội thất thánh đường · Đã kiểm tra cục bộ.** [Ảnh 10 cung thánh](docs/phase-61.1/README.md). Đặt tượng Chúa Giêsu chịu đóng đinh trên thánh giá ở trung tâm phía sau bàn thờ, nhìn rõ từ cộng đoàn. Tạo hình điêu khắc trang nghiêm, có khăn choàng, bảng INRI. Mỗi nơi có phối cảnh cung thánh, bàn thờ, kính màu và hoa văn riêng. Bố trí tranh 14 chặng Đàng Thánh Giá dọc hai bên nhà thờ.
- **61.2 · Giáo dân đến dự lễ · Đã triển khai cục bộ.** Hai ô tô và hai xe máy đến từ đường nối mỗi giáo xứ. Giáo dân gửi xe, đi bộ vào thánh đường và ra về sau lễ.
- **61.3 · Nghi thức Thánh lễ · Đã triển khai bản rút gọn.** Đoàn rước, giúp lễ, đọc sách, đáp ca, dâng lễ, truyền phép và hiệp lễ. [Hình ảnh và phạm vi mô phỏng](docs/phase-61.3/README.md).
- **61.4 · Nhân vật giáo xứ · Đã triển khai tại sân và trong lễ.** Ngoại hình, trang phục, giọng nói và lịch riêng của linh mục, nữ tu, giáo dân. [Lịch và lời chào](docs/phase-61.4/README.md).
- **61.5 · Sinh hoạt tại nhà mục vụ và nhà xứ · Đã triển khai cục bộ.** Nhân viên văn phòng, hai lớp giáo lý và sinh hoạt theo giờ ở 160 phòng. [Ảnh và lịch phòng](docs/phase-61.5/README.md).
- **61.6 · Lịch phụng vụ · Đã triển khai bản rút gọn.** Chúa nhật, Mùa Vọng, Giáng sinh, Mùa Chay, Phục sinh và các ngày lễ lớn. [Giờ lễ và phạm vi](docs/phase-61.6/README.md).
- **61.7 · Đưa đón trẻ · Đã triển khai cục bộ.** Phụ huynh đi ô tô và xe máy, dắt con vào lớp buổi sáng và đón về buổi chiều ở 10 trường. [Lịch và ảnh](docs/phase-61.7/README.md).
- **61.8 · Sân vườn · Đã triển khai cục bộ.** 240 ghế đá, 20 đài phun nước, chim bồ câu, cây lá và âm thanh môi trường. [Ảnh và hướng dẫn](docs/phase-61.8/README.md).
- **61.9 · Kỷ vật và lịch sử · Đã triển khai cục bộ.** Kệ 40 món, nhật ký thắp nến và dự lễ trên máy theo giáo xứ, hang đá Đức Mẹ và 8 giáo dân mỗi nơi. [Ảnh](docs/phase-61.9/).
- **61.10 · Đã tối ưu cục bộ, chờ đo trên điện thoại thật.** Giảm tải NPC, hình học và ánh sáng đêm. Hang đá hai tầng tại 10 giáo xứ. [Kết quả Chrome](docs/phase-61.10/README.md). Còn đo RAM, nhiệt độ, FPS và tải tài nguyên trên thiết bị.

## Phase 62 · Nghệ thuật và đời sống giáo xứ

- **62.1 · Đã triển khai cục bộ.** Tượng Chúa Giêsu, Đức Mẹ Lộ Đức, Thánh Giuse và Thánh Phêrô tại 10 giáo xứ. [Ảnh và nguồn](docs/phase-62.1/README.md).
- **62.2 · Đã triển khai cục bộ.** Núi đá, rêu, dây leo, thác nước, đèn đêm và máng cỏ với bò, lừa, chiên tại 10 hang đá Đức Mẹ. [Ảnh ngày và đêm](docs/phase-62.2/README.md).
- **62.3 · Đã triển khai cục bộ.** Đá, gỗ, mái ngói, kính màu và nắng qua cửa tại 10 giáo xứ. Ảnh kiểm tra.
- **62.4 · Đã duyệt.** Ngoại hình và sinh hoạt NPC.
- **62.5–62.7 · Đã duyệt.** Nghi thức, âm thanh không gian và hoạt động giáo xứ.
- **62.8–62.10 · Đã duyệt.** Sự kiện, tương tác và tối ưu theo khoảng cách, đo trên thiết bị thật.

## Phase 63 · Công viên Hồ Sen và du lịch · Hoàn thành 21/12/2026

- **63.1 · Hoàn thành 21/12/2026** Mở rộng về phía nam với [Đại lộ Hồ Sen](docs/winter/README.md#đại-lộ-hồ-sen), 5 phân khu và 10 lô cho 63.2.
- **63.2 · Hoàn thành 21/12/2026** Thêm 10 trò trên đại lộ, mỗi khu hai trò. Tổng cộng 20 trò dùng vé công viên và cáp treo bán vé riêng.
- **63.3 · Hoàn thành 21/12/2026** [Công viên nước Hồ Sen](docs/winter/README.md#công-viên-nước-hồ-sen) với hồ bơi, hồ sóng, sông lười, bốn máng trượt và NPC. Vé trọn gói hiện bao gồm 24 trò.
- **63.4 · Hoàn thành 21/12/2026** [Phố ẩm thực](docs/winter/README.md#phố-ẩm-thực-và-sen-retreat) với 3 quán, 6 món và NPC phục vụ.
- **63.5 · Hoàn thành 21/12/2026** Sen Retreat có lễ tân, 2 phòng, 1 villa, nhận chìa khóa, ngủ và trả phòng.
- **63.6 · Hoàn thành 21/12/2026** [Ba đảo Vịnh Ngọc](docs/winter/README.md#tham-quan-ba-đảo) có bãi tắm, bến du thuyền và quầy vé NPC.
- **63.7 · Hoàn thành 21/12/2026** Tuyến 4 ga Hồ Sen, San Hô, Hải Âu và Ngọc Trai. Xuống tham quan và lên lại cabin trong phiên.
- **63.8 · Hoàn thành 21/12/2026** [Lễ hội pháo hoa](docs/winter/README.md#lễ-hội-pháo-hoa) tại Hồ Sen và Vịnh Ngọc, ba suất mỗi tối.
- **63.9 · Hoàn thành 21/12/2026** Gia đình chuyền bóng, nhóm bạn chụp ảnh và khán giả tụ tập xem pháo hoa.
- **63.10 · Hoàn thành 21/12/2026** Giảm tải cảnh ven biển, NPC, pháo hoa và âm thanh. [Đo hiệu năng đêm hội](docs/winter/README.md#đo-hiệu-năng-đêm-hội). Còn xác nhận trên điện thoại thật.

- **63.11 · Hoàn thành 21/12/2026** [Bản đồ công viên](docs/winter/README.md#bản-đồ-công-viên) gồm 7 khu, biển chỉ dẫn và GPS tới 26 quầy. Đổi tên hiển thị thành Việt Nam Life.
- **63.12 · 21/12/2026** [Vườn thú và thủy cung](docs/winter/README.md#vườn-thú-và-thủy-cung) tại khu thứ tám, quầy 27, có NPC mua vé và năm suất cá heo mỗi ngày. Mở rộng 63.12 gồm máng ăn, máy thả thức ăn cho cá, ghế khán đài, nhảy vòng, đẩy bóng và vỗ tay. [Safari](docs/winter/README.md#safari-phía-sau-hồ-cá-heo) nối sau khán đài, thêm 10 loài trong 10 sinh cảnh.

Phần bổ sung trước 63.1 nâng cấp trải nghiệm của 10 trò hiện có. Tham khảo [cách chơi](docs/winter/README.md).
