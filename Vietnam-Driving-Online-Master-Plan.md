# Việt Nam Life — Master Plan V1.0

> Một tay lái, vạn hành trình.

**24/12/2026** · [Đợt 29–35, Phase 126–139](#dot-29-35). Đợt 29–34 đã triển khai. Đợt 34 chờ SQL 0128 trên Supabase. Đợt 35 là kế hoạch.

**24/12/2026** · [Đợt 21–28, Phase 110–125](#dot-21-28). Đợt 21 đã kiểm tra trên Chrome với tuyến mẫu Bắc Ninh – Hà Nội. Đợt 22 đã thử đồ họa và giao diện trên Chrome. Đợt 23 đã kiểm tra đường phố và nhà dân. Đợt 24 đã thử nhân vật và Xforce trên Chrome, kiểm tra 5 loại xe qua ranh giới bằng mô phỏng. Đợt 25 đã nối điểm dừng với lối đi bộ và thử trên Chrome. Đợt 26 đã mở 25 mốc đường bộ, kiểm tra hai chiều bằng mô phỏng và thử GPS trên Chrome. Đợt 27 đã dựng cảnh tại 23 mốc và thử tàu ven bờ. Còn mở rộng mặt nước giữa các vùng. Đợt 28 đã thử cục bộ, còn triển khai 0126 và nghiệm thu online. [Hướng dẫn GPS và lưu vị trí](docs/vietnam-atlas.md).

**23/12/2026** · [Kế hoạch đợt 11–20, Phase 94–109](#dot-11-20) · Đợt 11 đã triển khai cục bộ, đợt 12 đã thử trên Chrome tại Hồ Sen. [Đợt 13–20 đang triển khai từng phần](TIEN-DO.md#dot-13-20).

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

<a id="ban-43"></a>

### 18/12/2026 · Bản 43 · Phase 36.1–36.5

- Trong Khám phá và Nghề nghiệp chơi đơn, chọn Mưa rồi tìm dấu cảnh báo trên bản đồ. Đường nhánh có lối vòng ở Đô thị, Nông thôn và Ven biển có thể ngập. Vùng cao và Sa mạc đá đỏ có sạt lở. Khu công nghiệp và Thảo nguyên có cây đổ. Giữ sự kiện cũ khi xe hoặc người chơi còn ở gần để tránh xuất hiện chướng ngại ngay trước mặt.
- Mực nước mô phỏng tại điểm ngập từ 6 đến 32 cm theo lượng mưa tích lũy. Xe gầm thấp chịu lực cản lớn hơn. Nước bắn theo tốc độ và độ sâu. Gió ngang ảnh hưởng rõ hơn với xe tải và xe hai bánh đang chạy.
- GPS tìm lối vòng hai chiều. Khi không có đường vòng qua đoạn bị đóng, ẩn tuyến và báo cho người chơi. Đoàn xe chọn vùng chặn theo vị trí trưởng đoàn trong bản cập nhật chung, hoãn tạo khi thành viên ở sát điểm chặn.

### 18/12/2026 · Bản 44 · Phase 36.6–36.10

- **36.6** Trên trục chính, xe giảm tốc dần khi có ít nhất hai xe chạy chậm phía trước trong cùng làn và tăng tốc dần khi hàng xe tan, kể cả ngoài giờ cao điểm.
- **36.7** Xét thời gian bám sau xe chậm, báo rẽ trước khi vượt trên đường hai chiều và kiểm tra lại khoảng trống. Tránh đổi sang làn cũng đang tắc.
- **36.8** NPC phía sau nhắc còi một lần sau 3,5 giây bị người chơi chắn đường. Các xe dùng chung khoảng nghỉ 12 giây. Hạn chế còi lúc đêm, gần giao lộ và khi nhường đường.
- **36.9** Xe trên trục chính có thể lách qua hiện trường xe hai bánh ngã sau khi chờ và kiểm tra làn bên cạnh. Nếu không đủ chỗ thì dừng. Xe con còn có thể đi vòng theo một nhánh đủ rộng nối lại trục chính ở cả hai chiều. Chưa tìm đường qua nhiều phố.
- **36.10** Nhường xe cấp cứu tại nút giao đường nhánh, dịch về lề khi đủ chỗ. Còi ưu tiên chọn xe gần nhất trong 85 m và đổi nhịp khi cách dưới 26 m. Cả hai loại còi dùng âm lượng xe lưu thông.

### 18/12/2026 · Bản 45 · Phase 37.1–37.5

Mở bản đồ bằng M và chọn **Công trình giao thông** để dẫn đường đến điểm tiếp cận. Danh sách phụ thuộc địa hình trong vùng đang tải. Dùng mã thế giới `vdo3` với tất cả các vùng để thử đủ bốn loại địa điểm.

- **37.1** Cầu nâng hai cánh trên đoạn có sông. Barie chặn xe vào trước khi nâng, chờ xe, moóc hoặc người chơi rời mặt cầu, mở lại khi tàu đã qua và cầu hạ xong.
- **37.2** Hầm có vách, dải phản quang và đèn trần. Ánh sáng thay đổi dần ở cửa hầm, ẩn hiệu ứng mưa tuyết khi ở bên trong.
- **37.3** Đoạn thi công cấp lượt 16 giây mỗi chiều, giữa hai lượt có 8 giây đỏ cả hai chiều. Xe người chơi và NPC trên trục chính cùng chịu tín hiệu.
- **37.4** Biển điện tử hai đầu cập nhật theo trạng thái công trình. Cảnh báo dừng dùng chung vùng hiển thị với chỉ dẫn GPS trên màn hình nhỏ.
- **37.5** Một số đường nhánh có tuyến vòng cấm xe trên 3,5 t từ 6h đến trước 9h và từ 16h đến trước 19h theo giờ game. GPS và biển cấm xét tổng khối lượng mô phỏng của xe và hàng đang chở có dữ liệu kg.
- Đoàn xe dùng mốc thời gian phòng cho cầu và công trường. Cầu hoãn nâng khi phát hiện người hoặc xe trên cầu. Đồng hồ máy, độ trễ và NPC cục bộ có thể gây sai khác. Giữ Phase 15 ở backlog.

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

[Ảnh trong game, hướng dẫn và số đo](docs/ngoai-thanh/README.md#phase-45--đèo-mây-và-vận-tải-vùng-cao). Có 13 điểm GPS. Ba hợp đồng trong Khám phá lưu tiến trình và chấm sao riêng. Đợt 6 bổ sung đá rơi khi mưa ở biển cảnh báo trên Đèo Mây. Vùng va chạm cố định trong thời gian sự kiện, còn một lối qua. Chưa phát hành hoặc đo FPS trên điện thoại thật.

45.1 Ruộng lúa, ruộng bậc thang và vườn cây. 45.2 Làng, chợ và quán ven đường. 45.3 Thác, suối và cầu treo. 45.4 Đèo, vực và sạt lở. 45.5 Sương theo độ cao. 45.6 Xe ngược chiều và chỗ tránh. 45.7 Trạm nghỉ, bãi quay đầu và điểm ngắm cảnh. 45.8 Hợp đồng vận tải vùng cao.

### Phase 46 · Công trình và nông nghiệp · Đã triển khai cục bộ 18/12/2026

[Hướng dẫn và bảy ảnh trong game](docs/phase-46/README.md). Ba ca Nghề nghiệp có thao tác từng bước. Máy chạy theo đường định sẵn trong bãi. Lưu sau mỗi điểm GPS, quyết toán và tăng mốc xây dựng khi kết ca. Chưa phát hành.

46.1 Xúc đất lên xe ben. 46.2 Đổ vật liệu. 46.3 Lu nền đường. 46.4 Đổ bê tông. 46.5 Cày ruộng. 46.6 Thu hoạch lúa. 46.7 Cập nhật diện mạo công trình theo tiến độ.

### Phase 47 · Cứu hộ và dịch vụ công cộng · Đã triển khai cục bộ 18/12/2026

[Hướng dẫn và tám ảnh trong game](docs/phase-47/README.md). Sau khi tời xe, xe kéo và xe sàn có thể nhận chặng về gara trong cùng phiên. Chặng này không cộng thưởng lần hai. Xe thang bổ sung cứu người sau khi dập lửa. Hai ca vệ sinh chia từng điểm GPS thành hai bước. Máy chạy hoạt ảnh khi người chơi bấm thao tác, chỉ lưu khi xong điểm hoặc chuyến. Xe được tời tại chỗ, chưa có chặng kéo về gara.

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
- **61.9 · Kỷ vật và lịch sử · Đã triển khai cục bộ.** Kệ 40 món, nhật ký thắp nến và dự lễ trên máy theo giáo xứ, hang đá Đức Mẹ và 8 giáo dân mỗi nơi. [Kịch bản kiểm tra hang đá](tests/integration/grotto.mjs).
- **61.10 · Đã tối ưu cục bộ, chờ đo trên điện thoại thật.** Giảm tải NPC, hình học và ánh sáng đêm. Hang đá hai tầng tại 10 giáo xứ. [Kết quả Chrome](docs/phase-61.10/README.md). Còn đo RAM, nhiệt độ, FPS và tải tài nguyên trên thiết bị.

## Phase 62 · Nghệ thuật và đời sống giáo xứ

- **62.1 · Đã triển khai cục bộ.** Tượng Chúa Giêsu, Đức Mẹ Lộ Đức, Thánh Giuse và Thánh Phêrô tại 10 giáo xứ. [Ảnh và nguồn](docs/phase-62.1/README.md).
- **62.2 · Đã triển khai cục bộ.** Núi đá, rêu, dây leo, thác nước, đèn đêm và máng cỏ với bò, lừa, chiên tại 10 hang đá Đức Mẹ. [Ảnh ngày và đêm](docs/phase-62.2/README.md).
- **62.3 · Đã triển khai cục bộ.** Đá, gỗ, mái ngói, kính màu và nắng qua cửa tại 10 giáo xứ. Ảnh kiểm tra.
- **62.4 · Đã triển khai cục bộ 22/12/2026.** [Ngoại hình và sinh hoạt giáo dân](docs/phase-62.4/README.md) tại 10 giáo xứ. Chào ở sân, cầm sách và hát theo ca đoàn.
- **62.5 · Đã triển khai cục bộ 22/12/2026.** [Nghi thức cộng đoàn](docs/phase-62.5/README.md) tại 10 giáo xứ, gồm làm dấu Thánh Giá, chúc bình an và phép lành cuối lễ.
- **62.6 · Đã triển khai cục bộ 22/12/2026.** [Âm thanh không gian](docs/phase-62.6/README.md) theo hướng nhìn, khoảng cách, cửa thánh đường và tầng nhà mục vụ. Tiếng đàn theo lịch ca đoàn.
- **62.7 · Đã triển khai cục bộ 22/12/2026.** [Sinh hoạt giáo xứ](docs/phase-62.7/README.md) tại 10 giáo xứ, gồm tập đàn, hai lớp giáo lý và các hoạt động theo giờ tại nhà mục vụ, nhà xứ.
- **62.8 · Đã triển khai cục bộ 22/12/2026.** [Sự kiện sân giáo xứ](docs/phase-62.8/README.md) theo ca trực tại 10 giáo xứ. Gói quà, chăm hoa, gom lá và lưu nhật ký theo ngày.
- **62.9 · Đã triển khai cục bộ 22/12/2026.** [Trò chuyện với nhân vật](docs/phase-62.8/README.md#trò-chuyện), chào hỏi, hỏi lịch lễ, chỉ đường theo vai trò, nhận và báo hoàn thành công việc.
- **62.10 · Đã tối ưu cục bộ 22/12/2026, chờ đo điện thoại thật.** [Hiệu năng giáo xứ](docs/phase-62.10/README.md) theo khoảng cách, góc nhìn và tường che khuất. Đã đo trên Mac mini M4, có kịch bản Android qua USB.

## Phase 63 · Công viên Hồ Sen và du lịch · Đã triển khai cục bộ đến 63.18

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

- **63.13 · Hoàn thành cục bộ 22/12/2026** [Đoàn linh vật Hồ Sen](docs/winter/README.md#đoàn-linh-vật-hồ-sen) có ba linh vật, hai nghệ sĩ tung hứng, diễu hành qua năm khu và chỉ dẫn trên bản đồ.
- **63.14 · Hoàn thành cục bộ 22/12/2026** [Album du lịch cá nhân](docs/winter/README.md#album-du-lịch-cá-nhân) có ảnh nhóm, lưu ảnh theo hồ sơ trên trình duyệt, tải JPG và xóa có xác nhận.
- **63.15 · Hoàn thành cục bộ 22/12/2026** [Chợ đêm Hồ Sen](docs/winter/README.md#chợ-đêm-hồ-sen) mở 18h–5h với 6 món và 3 quà lưu trong hồ sơ. Online cần migration 079.
- **63.16 · Hoàn thành cục bộ 22/12/2026** [Lịch vận hành công viên](docs/winter/README.md#lịch-vận-hành-công-viên) cho 24 trò, tạm dừng theo mưa, sương mù và tuyết, hiển thị tình trạng tại quầy và bản đồ.
- **63.17 · Đã triển khai cục bộ 22/12/2026** [Đi đôi ở Hồ Sen](docs/winter/README.md#đi-đôi-ở-hồ-sen) trong phòng Đoàn xe, mời và nhận lời, đi chung cabin hoặc du thuyền. Đã thử kênh giả lập, còn thử hai thiết bị online thật.
- **63.18 · Đã triển khai cục bộ 22/12/2026** [Đo hiệu năng công viên](docs/winter/README.md#đo-hiệu-năng-công-viên), kiểm tra va chạm và chỗ ngồi, giảm cập nhật màu và cấp phát khi tra lịch. Còn đo phiên dài trên điện thoại thật.

Phần bổ sung trước 63.1 nâng cấp trải nghiệm của 10 trò hiện có. Tham khảo [cách chơi](docs/winter/README.md).

## Lộ trình 64–72 · Nghề nghiệp, thương mại và du lịch · Đề xuất 22/12/2026

[Kiểm kê 36 loại công việc, 8 mô hình kinh doanh, nguồn tham khảo, bài thử và tiêu chí nghiệm thu](docs/phase-64-72/README.md). Đã khảo sát 64.1 và dựng mô hình thử 64.2. Đã triển khai 64.3–64.4 cho xe khách nội đô. Đã mở [trung tâm Hải Minh 64.5](docs/phase-64-72/hai-minh.md) cho hành khách đi bộ. Đã triển khai 65.1–65.6 cục bộ. Đã triển khai 66.1–66.9 cục bộ. Đã triển khai 67.1–67.6 cục bộ. Đã triển khai 68.1–68.5 và 69.1–69.6 cục bộ. Đã triển khai [70.1 · Hai sân bay](docs/phase-64-72/hai-minh.md#701--hai-sân-bay) cục bộ. Đã mở [70.2 · Nhà ga đi và đến](docs/phase-64-72/hai-minh.md#702--nhà-ga-đi-và-đến) cục bộ. Đã mở [70.3 · Trường bay](docs/phase-64-72/hai-minh.md#703--trường-bay) cục bộ. Đã triển khai [70.4 · Phi công chở khách](docs/phase-64-72/hai-minh.md#704--phi-công-chở-khách) cục bộ. Đã triển khai [70.5 · Hành khách bay liên thành phố](docs/phase-64-72/hai-minh.md#705--hành-khách-bay-liên-thành-phố) cục bộ. Đã triển khai [70.6 · Việc làm hàng không](docs/phase-64-72/hai-minh.md#706--việc-làm-hàng-không) cục bộ. Đã triển khai [70.7 · Thời tiết và khôi phục chuyến](docs/phase-64-72/hai-minh.md#707--thời-tiết-và-khôi-phục-chuyến) cục bộ. Đã triển khai [71.1 · Thử boong tàu sân bay](docs/phase-64-72/hai-minh.md#711--thử-boong-tàu-sân-bay) cục bộ. Đã triển khai [71.2 · Tham quan Hải Âu 71](docs/phase-64-72/hai-minh.md#712--tham-quan-hải-âu-71) cục bộ. Đã triển khai [71.3 · Ca làm việc trên Hải Âu 71](docs/phase-64-72/hai-minh.md#713--ca-làm-việc-trên-hải-âu-71) cục bộ. Đã triển khai [71.4 · Huấn luyện bay Hải Âu 71](docs/phase-64-72/hai-minh.md#714--huấn-luyện-bay-hải-âu-71) cục bộ. Đã triển khai [72.1 · Du lịch liên tuyến](docs/phase-64-72/hai-minh.md#721--du-lịch-liên-tuyến) cục bộ. Đã triển khai [72.2 · Du lịch cùng bạn](docs/phase-64-72/hai-minh.md#722--du-lịch-cùng-bạn) cục bộ. Đã triển khai [72.3 · Kiểm tra vé, ví và khôi phục](docs/phase-64-72/hai-minh.md#723--kiểm-tra-vé-ví-và-khôi-phục) cục bộ. [72.4 · Kiểm thử hành trình](docs/phase-64-72/kiem-thu-72-4.md) đã chốt ngày 22/12/2026 trên Chrome máy Mac. 62.10 vẫn chờ đo điện thoại thật. Tên thành phố và trung tâm mới là tên tạm.

Mốc chơi được đầu tiên gồm 64.1–64.4, 65.1–65.3, 66.1–66.2 và 67.1–67.2. Người chưa sở hữu ô tô có thể làm ca pha chế, gọi xe đến trung tâm thương mại và mua đồ bằng tiền vừa kiếm. Kế tiếp mở chuyến xe đò đi và về giữa hai thành phố, rồi dùng lại hai đầu tuyến cho đường thủy và hàng không.

## Phase 64 · Nghiên cứu bản đồ và nền tảng hành trình

[Khảo sát 64.1 và thử nghiệm 64.2](docs/phase-64.1-2/README.md) · [Sơ đồ tương tác](docs/phase-64.1-2/map.html). Đề xuất tải trước vùng đích. Chờ thử 3D trước khi chốt đường băng và cảng.

- **64.1** Kiểm kê đường bộ, luồng sông, phà, bến cảng, sân bay, khu thương mại và lịch NPC. Đánh dấu công trình giữ nguyên, điểm cần nới và vị trí đề xuất trên bản đồ.
- **64.2** Dựng thử hai đầu tuyến Đô thị hiện tại ↔ Hải Minh ven biển. So sánh bản đồ liền mạch và tải từng vùng. Thử bằng xe, tàu và máy bay đơn giản trước khi chốt tỷ lệ, đường băng, vùng tiếp cận và luồng vào cảng.
[Hành khách và quầy vé 64.3–64.4](docs/phase-64-72/chuyen-di.md) · Ba điểm đón nội đô, vé cá nhân và màn hình chờ tới bến. Tài khoản cần migration 080.

- **64.3** Quản lý riêng nhân vật, xe đang gửi, hành lý, ghế và điểm quay về. Chuyển giữa đi bộ, lái phương tiện và ngồi làm khách. Hỗ trợ người chưa có xe.
- **64.4** Thêm mục Chuyến đi trên điện thoại và quầy vé trực tiếp. Tìm điểm đi, điểm đến, hiển thị thời gian, giá, đặt chỗ, hủy, hoàn tiền và khôi phục vé. Tách khỏi chức năng dịch chuyển nhanh cũ.
- **64.5** Xây khu trung tâm Hải Minh có bến xe, khách sạn, phố biển, khu thương mại và các lô dành cho sân bay, cảng. Thử đi và về hai chiều, mất kết nối giữa chặng và tải lại ở thành phố khác.

## Phase 65 · Gọi xe, xe đò và hành khách đường bộ

[65.1–65.3 · Taxi và xe ôm](docs/phase-64-72/taxi.md) · [65.4–65.6 · Bến xe, lái xe đò và hành khách](docs/phase-64-72/chuyen-di.md). Bản tài khoản cần migration 083 sau 082. Tại Bến Gió có thể xuống nghỉ và lên lại bằng vé cũ.

- **65.1** Đứng bên đường vẫy taxi hoặc chọn điểm đón trên điện thoại. NPC báo giá, biển số và thời gian chờ, tìm chỗ dừng phù hợp. Có thể hủy trước khi lên xe.
- **65.2** Mở cửa, lên ghế khách, chọn góc nhìn trong xe, xoay ngắm cảnh, yêu cầu dừng và xuống đúng phía. Dùng chung tuyến cho taxi và xe ôm với tư thế phù hợp.
- **65.3** Thanh toán, hóa đơn, đánh giá và xử lý tài xế không đến, kẹt đường, đổi đích. Thử đặt xe từ nhà tới trung tâm thương mại và quay lại.
- **65.4** Xây bến xe hai thành phố, quầy vé, bảng giờ, sân đón trả, khoang hành lý, trạm nghỉ. Thêm xe ghế ngồi và xe giường nằm.
- **65.5** Nâng cấp nghề chở khách liên tỉnh thành lái xe đò theo tuyến. Nhận lệnh xuất bến, đón khách, kiểm vé, xếp hành lý, dừng đúng trạm, bàn giao cuối tuyến. Giữ ca cũ cho bản lưu hiện tại.
- **65.6** Làm hành khách xe buýt, xe đò và xe trung chuyển. Chọn ghế hoặc giường, nghe báo trạm, xuống giữa đường hoặc đi hết tuyến. Nghiệm thu chuyến liên thành phố khứ hồi.

## Phase 66 · Nghề đời thường không cần phương tiện

[66.1–66.9 · Bảng việc, chuỗi cung ứng và kinh doanh](docs/phase-64-72/viec-lam.md) liên kết 24 nơi nhận ca với 8 cơ sở. Tài khoản cần migration 088 sau 087.

- **66.1** Bảng việc lọc theo ngành, địa điểm, ca, tay nghề, lương và yêu cầu phương tiện. Thêm ca học việc miễn phí, chấm công, xin nghỉ, đánh giá và thăng bậc. Tách tay nghề khỏi XP lái xe.
- **66.2** Pha chế và phục vụ tại Vòm Lá, nhà trà. Nhận đơn, chọn nguyên liệu, pha, giao đúng bàn và tính tiền. Mở cho người mới không có xe.
- **66.3** Thu ngân, bán hàng, nhân viên kho. Quét hàng, tính tiền thừa, kiểm đếm, bổ sung kệ và xử lý đổi trả.
- **66.4** Đầu bếp, thợ bánh và chủ quán. Chuẩn bị theo công thức, quản lý nguyên liệu, phục vụ giờ cao điểm và đặt đơn giao hàng.
- **66.5** Lễ tân khách sạn, buồng phòng, hướng dẫn viên và nhiếp ảnh gia du lịch. Xếp phòng, dẫn đoàn, chụp ảnh theo yêu cầu và giao album.
- **66.6** Thợ sửa xe tại gara, kỹ thuật viên điện nước, nhân viên vệ sinh và chăm sóc cảnh quan. Mô phỏng chọn dụng cụ, kiểm tra và nghiệm thu theo từng ca.
- **66.7** Làm vườn, chăm vật nuôi, đánh cá và bán nông sản. Tận dụng Đồng Nam, mở chuỗi cung ứng từ nông trại hoặc bến cá tới nhà hàng và siêu thị.
- **66.8** Nhân viên thư viện, trợ giảng, lễ tân bệnh viện và nhân viên văn phòng. Xếp lịch, phân loại hồ sơ hư cấu, đón và hướng dẫn NPC.
- **66.9** Liên kết ca làm với tám mô hình kinh doanh. Từ học việc lên trưởng ca rồi mở cơ sở, thuê NPC và theo dõi doanh thu, chi phí. Kiểm tra không cộng trùng lương và lãi.

## Phase 67 · Trung tâm thương mại trong thành phố

[67.1–67.2 · Khảo sát lô đất và tầng trệt Bắc Thành Center](docs/phase-64-72/trung-tam-thuong-mai.md). Tài khoản trực tuyến cần migration 089 sau 088 cho hóa đơn taxi Bắc Thành.

- **67.1** Khảo sát lô đất và đường tiếp cận. Nâng cấp Vịnh Sao và Hồ Sen Plaza, giữ giờ mở cửa, GPS và quầy nhận ca cũ.
- **67.2** Thêm **Bắc Thành Center** trong đô thị hiện tại. Mở tầng trệt trước với siêu thị, quán nước, quầy thu ngân, bãi xe và điểm đón taxi. Hoàn tất vòng làm việc – mua sắm – về nhà.
[67.3 · Bến Ngọc Mall tại Hải Minh](docs/phase-64-72/hai-minh.md#673--bến-ngọc-mall) đã mở cục bộ. Tài khoản trực tuyến cần migration 090 sau 089.

- **67.3** Thêm **Bến Ngọc Mall** tại Hải Minh, nối bến xe và cảng. Ưu tiên đặc sản, quà du lịch, hành lý và nhà hàng nhìn ra biển.

[67.4 · Di chuyển giữa các tầng](docs/phase-64-72/trung-tam-thuong-mai.md#674--di-chuyển-giữa-các-tầng) đã mở tại bốn trung tâm. Vé xe và kiện hàng có hiệu lực trong lượt tham quan.

- **67.4** Mở tầng hầm, thang máy, thang cuốn, cầu thang, sơ đồ từng tầng, chỗ gửi xe và lối giao hàng. Chỉ dựng chi tiết tầng đang dùng và các tầng nhìn thấy.

[67.5 · Mua sắm và giải trí](docs/phase-64-72/trung-tam-thuong-mai.md#675--mua-sắm-và-giải-trí) đã mở cục bộ tại sảnh và L1. Tài khoản trực tuyến cần migration 091 sau 090.

- **67.5** Thời trang, điện máy, nội thất, nhà sách, khu ăn uống, rạp phim và trò chơi. Thử đồ, mua, dùng, giao về nhà hoặc đổi trả theo loại sản phẩm.
- **67.6** Ca bảo vệ, quản lý quầy, thuê mặt bằng và sự kiện cuối tuần. Kiểm tra NPC xếp hàng, đóng cửa khi khách còn bên trong và hiệu năng giờ đông.

[67.6 · Điều hành trung tâm](docs/phase-64-72/trung-tam-thuong-mai.md#676--điều-hành-trung-tâm) đã triển khai cục bộ. Thuê quầy theo ba đơn. Tài khoản trực tuyến cần migration 092 sau 091.

## Phase 68 · Đò ngang và tàu sông

[68.1 · Khảo sát bến đò Hồ Sen](docs/phase-64-72/do-ngang-ho-sen.md) đã có hai lối xuống và bảng giờ. [Đợt 3](docs/kiem-thu-dot-3/README.md) đã nối mặt nước dưới cầu thấp với sông chính, giữ nguyên tuyến phà.

- **68.1** Khảo sát hai bờ, độ sâu mô phỏng, cầu thấp, dòng chảy và giao cắt với phà chở ô tô. Dựng bến đò đi bộ ở hai bờ, có lối lên xuống và bảng giờ.
- **68.2** Vé đò, hàng chờ, áo phao, ghế ngồi, rời bến và lên bờ. Phân biệt đò ngang với phà có xe và xe đò đường bộ.

[68.2 · Hành khách đi đò](docs/phase-64-72/do-ngang-ho-sen.md#682--hành-khách-đi-đò) đã mở cục bộ. Tài khoản trực tuyến cần migration 093 sau 092.

- **68.3** Nghề lái đò. Tập ga, lái, trôi theo dòng và cập bến. Nhận khách theo sức chứa, thu vé, điều khiển hai chiều, neo đò và chốt ca.
  [Hướng dẫn lái đò và chốt ca](docs/phase-64-72/do-ngang-ho-sen.md#683--nghề-lái-đò)
- **68.4** Buýt sông nhiều bến và chuyến ngắm cảnh. Mua vé theo chặng, thông báo bến kế, lên xuống giữa tuyến và nối xe buýt, taxi.
  [Hướng dẫn tuyến S01 và chuyến ngắm cảnh](docs/phase-64-72/do-ngang-ho-sen.md#684--buýt-sông-s01)
- **68.5** Nâng cấp nghề lái phà và tàu chở hàng sông. Thử cầu nâng, tải xe, sóng, mưa, chuyến cuối ngày và bàn giao khi người lái bỏ ca.
  [Hướng dẫn nhận tải và bàn giao ca trên sông](docs/phase-64-72/do-ngang-ho-sen.md#685--ca-lái-phà-và-tàu-hàng-sông)

## Phase 69 · Cảng biển và nghề thuyền trưởng

- **69.1** Phân khu bến khách, bến du thuyền, cảng hàng, kho bãi, bến cá và khu bảo dưỡng. Nối đường xe tải hiện có với bãi container. Thử luồng tàu lớn trước khi dựng cảng chi tiết.
  [Sơ đồ phân khu, luồng thử và đường xe tải](docs/phase-64-72/hai-minh.md#691--cảng-hải-minh-và-bãi-container)
- **69.2** Điều khiển tàu máy nhỏ rồi tàu khách. Mô phỏng quán tính, lực đẩy, bánh lái, dòng nước, sóng, góc nhìn buồng lái và camera cập bến.
  [Tập lái hai loại tàu và cách cập cầu](docs/phase-64-72/hai-minh.md#692--tập-lái-tàu-ở-hải-minh)
- **69.3** Nghề thuyền trưởng tàu khách, tàu cao tốc, du thuyền. Nhận tuyến, hành khách và thủy thủ, rời cảng, đi qua các điểm dẫn, cập bến. Đánh giá độ êm, an toàn và đúng giờ.
  [Nhận tuyến, dẫn tàu và đánh giá](docs/phase-64-72/hai-minh.md#693--nghề-thuyền-trưởng)
- **69.4** Làm khách tuyến Hải Minh ↔ Vịnh Ngọc. Đặt vé, gửi hành lý, qua cầu dẫn, chọn ghế hoặc cabin, ra boong ngắm cảnh, xuống đảo, nghỉ và mua vé về. Giữ tour ngắn tại Hồ Sen.
  [Vé, hành lý và cách trở về từ Đảo Ngọc Trai](docs/phase-64-72/hai-minh.md#694--hành-khách-hải-minh--vịnh-ngọc)
- **69.5** Nghề thuyền trưởng tàu hàng, thủy thủ, điều độ cảng và vận hành cẩu. Chuyển container từ xe lên tàu và nhận ở cảng đích, theo dõi một mã hàng xuyên suốt. [Ca HM03 → VN01](docs/phase-64-72/hai-minh.md#695--ca-vận-tải-biển) đã có bản cục bộ.
- **69.6** Kiểm tra thủy triều mô phỏng, tàu khác, mắc cạn, chuyển bến và hủy chuyến do thời tiết. Thử đi bộ trên boong khi tàu quay, lưu giữa biển và trở về bờ. [Ca mô phỏng và hàng nguy hiểm](docs/phase-64-72/hai-minh.md#696--thủy-triều-và-lưu-giữa-biển) đã có bản cục bộ.

## Phase 70 · Hàng không và nghề phi công

- **70.1** Đo vùng đất và khoảng trống hai đầu đường băng tại sân bay cũ. Chọn phương án mở rộng sau thử nghiệm 64.2. Dựng sân bay thứ hai ở Hải Minh, có đường lăn, sân đỗ, nhà ga, tháp và kho hàng.
- **70.2** Nhà ga đi và đến, bảng chuyến, quầy thủ tục, ký gửi, kiểm tra vé, phòng chờ, cửa ra máy bay, xe buýt sân đỗ và băng chuyền hành lý. Đồng bộ bốn ca mặt đất và TX246.
- **70.3** Trường bay trong game trên máy bay nhỏ. Thử ga, nghiêng, hướng, độ cao, lực nâng, lực cản, gió, cất và hạ cánh. Có chế độ trợ lái, bàn phím, tay cầm và cảm ứng.
- **70.4** Nghề phi công chở khách. Nhận chuyến, kiểm tra buồng lái, lăn ra đường băng, cất cánh, bay hành trình, tiếp cận, hạ cánh và về sân đỗ. Thử bay lại và chuyển sân khi cần.
- **70.5** Làm hành khách bay sang thành phố khác. Gọi taxi ra sân bay, chọn ghế, làm thủ tục, lên máy bay, nhìn qua cửa sổ, nhận hành lý và đi tiếp tới khách sạn. Có lựa chọn xem trọn chuyến hoặc tua chặng hành trình.
- **70.6** Nghề tiếp viên, nhân viên làm thủ tục, điều phối sân đỗ và phi công hàng hóa. Dùng chung danh sách khách, ghế, kiện hàng và trạng thái chuyến.
- **70.7** Kiểm tra mây, thời tiết, chuyển vùng ở độ cao lớn, va chạm đường băng, trễ chuyến, hành lý đến muộn và khôi phục chuyến bay khi tải lại.

## Phase 71 · Tàu sân bay và du lịch ngoài khơi

- **71.1** Thử boong chuyển động, gió, thang nâng, tải mô hình và đồng bộ hệ tọa độ tàu – người – máy bay. Chỉ mở cất hạ cánh trên tàu sau khi thử nghiệm ổn định.
- **71.2** Tàu sân bay hư cấu neo ngoài khơi. Khách đi tàu trung chuyển, tham quan khoang chứa, boong bay, đài quan sát và chụp ảnh. Có tuyến trở lại cảng.
- **71.3** Ca điều khiển tàu sân bay trên tuyến mô phỏng, nghề hướng dẫn tham quan và nhân viên boong. Phân tách giờ tham quan và giờ hoạt động bay.
- **71.4** Thử thách phi công hạ cánh trên boong và cất cánh trở về đất liền trong chế độ huấn luyện. Kiểm tra chuyển động tương đối và camera khi tàu đổi hướng.

## Phase 72 · Du lịch liên tuyến và kiểm thử phát hành

- **72.1** Ghép chuyến nhiều chặng, thời gian nối chuyến, khách sạn, điểm tham quan và album theo thành phố. Đề xuất hành trình theo ngân sách và giờ về.
- **72.2** Đi cùng bạn bè online, giữ ghế liền nhau, phân vai người lái và hành khách, đồng bộ khi đổi vùng hoặc người lái thoát.
- **72.3** Kiểm tra vé, ví, tiền công, hoàn tiền, giữ chỗ trùng, đổi giờ, lưu giữa chuyến và tương thích với hồ sơ cũ.
- **72.4 · Đã chốt 22/12/2026.** Đã chạy hành trình từ lúc chưa có xe đến khi về nhà, kiểm tra nghề, phương tiện và cửa hàng cũ, công bố kết quả đo Chrome trên máy tính. Chủ dự án miễn phần đo điện thoại thật cho phase này.

## Lộ trình 73–82 · Giao thông, đời sống và kinh tế online · 22/12/2026

**Trạng thái chung · Đã lập kế hoạch, chưa triển khai.** Mỗi mục đánh số là một lượt có thể giao riêng. Bắt đầu từ 73.1, cập nhật tiến độ sau từng lượt và dùng mục .10 để nghiệm thu toàn phase. Tuyến, địa điểm và loại hình thí điểm là đề xuất để khảo sát.

Dùng chung GPS, điện thoại, ví, hồ sơ nghề và hành trình từ các phase trước. Khi mở rộng dữ liệu, thử cả hồ sơ mới và cũ. Với giao dịch có thưởng hoặc thu tiền, thử thao tác lặp và tải lại giữa chừng để kiểm tra số dư. Ghi kết quả thực tế vào TIEN-DO.md.

## Phase 73 · Đường sắt, nhà ga, tàu hỏa và metro

**23/12/2026 · Đã triển khai và kiểm tra 73.1–73.2 trên Chrome.** [Khảo sát, lý trình và ảnh tuyến thử Bắc Thành – Đồng An – Hải Minh](docs/phase-73/README.md). Hai đoàn chạy theo lịch DAT, tín hiệu báo chiếm đoạn. Đã triển khai 73.3–73.4, thử nhà ga, chỉ đường, thanh toán, đổi và hoàn vé trên Chrome. Migration 0110 đã qua PGlite, chưa áp dụng trên Supabase thật. Đã kiểm tra [73.5–73.6](docs/phase-73/README.md) trên Chrome, gồm đổi toa, báo xuống, quá ga hai chiều và hai chặng lái. Migration 0111 đã thử cục bộ. Đã triển khai [73.7–73.10](docs/phase-73/README.md) và kiểm tra khứ hồi trên Chrome. Đã chốt Phase 73 cục bộ. Điều độ theo hồ sơ, metro M1 mô phỏng bằng sơ đồ, giữ ghế nhóm bằng một vé. Migration 0112 đã qua PGlite, chưa áp dụng trên máy chủ thật.

- **73.1** Đối chiếu ray, ga, lịch tàu và đường ngang Phase 31 với bản đồ Bắc Thành – Hải Minh. Lập sơ đồ tuyến thử có ga giữa, đánh dấu đoạn tận dụng được, chỗ cần cầu, hầm và ranh giới tải vùng.
- **73.2** Nối ray liên tỉnh, bố trí ghi chuyển hướng, đoạn tránh tàu và tín hiệu theo từng đoạn ray. Thử hai đoàn ngược chiều và xe chờ barie.
- **73.3** Mở sảnh ga, bảng giờ, quầy vé, lối qua sân ga, điểm gửi xe và khu đón taxi. Dẫn đường từ trạm buýt tới đúng cửa toa.
- **73.4** Bán vé theo ga lên và xuống, giờ đi, toa ghế hoặc giường nằm. Hiển thị chỗ trống, giá, hạn giữ chỗ, điều kiện đổi và hoàn vé.
- **73.5** Cho khách soát vé, cất hành lý, tìm chỗ, đi giữa các toa, ngắm cảnh và xuống ga giữa. Phát thông báo trước khi đến ga và hướng dẫn khi đi quá bến.
- **73.6** Mở nghề lái tàu với kiểm tra đầu máy, nhận tín hiệu, chỉnh lực kéo, phanh, dừng đúng mốc và mở cửa đúng phía. Chấm độ êm và đúng giờ.
- **73.7** Mở ca trưởng tàu và điều độ ga. Đối chiếu khách lên xuống, xác nhận đóng cửa, đổi sân ga và thông báo trễ trên cùng lịch chạy.
- **73.8** Thử metro nội đô Bắc Thành qua ga liên tỉnh, khu dân cư và trung tâm thương mại. Bố trí cổng vé, thẻ lượt, sơ đồ tuyến, cửa chuyển tuyến và chuyến cuối.
- **73.9** Ghép tàu và metro vào hành trình Phase 72. Xử lý lỡ chuyến nối, giữ ghế nhóm và khôi phục đúng toa khi tải lại qua ranh giới vùng.
- **73.10** Đi từ nhà bằng metro rồi chuyển tàu tới Hải Minh và trở về. Chạy lại ở vai lái tàu, kiểm tra tín hiệu, va chạm, camera qua hầm, vé và thời gian tải ga đông.

## Phase 74 · Bệnh viện, sức khỏe và nghề y tế

**23/12/2026 · Đã triển khai 74.1–74.10 và kiểm tra cục bộ trên Chrome.** [Luồng Hòa An, ảnh và kiểm tra](docs/phase-74/README.md). Hai cửa ngoài bản đồ, sáu phòng xem 3D, sức khỏe, đặt lịch, xe mô phỏng, bàn giao hợp đồng Phase 47, bốn ca y tế và hóa đơn riêng. Hàng chờ, giường, kho theo hồ sơ. Migration 0113 đã qua PGlite, chưa chạy trên Supabase thật.

- **74.1** Khảo sát bệnh viện, xe cứu thương và sự kiện cứu hộ Phase 47. Vẽ luồng từ hiện trường đến tiếp nhận, lưu viện và ra viện.
- **74.2** Thêm trạng thái sức khỏe trong game, mức mệt, nhu cầu nghỉ và hồi phục. Hiển thị nguyên nhân, thời gian còn lại và cách tiếp tục chơi khi đang làm nhiệm vụ.
- **74.3** Mở khu tiếp nhận, phòng chờ, phòng khám, khu cấp cứu, phòng lưu bệnh và quầy thuốc. Tách đường xe cấp cứu khỏi lối khách.
- **74.4** Cho người chơi đặt lịch trên điện thoại, lấy số tại quầy, theo dõi lượt, đổi giờ hoặc hủy. Giải phóng lượt khi khách rời hàng.
- **74.5** Nối cuộc gọi cứu hộ với điều phối xe, tìm người cần giúp, vận chuyển và bàn giao theo cùng mã lượt khám.
- **74.6** Mở ca lễ tân và điều dưỡng. Xác nhận lịch, phân phòng theo tình huống mô phỏng, quản lý giường và bàn giao khách cuối ca.
- **74.7** Mở nghề bác sĩ theo kịch bản game. Đọc thông tin tình huống, chọn hoạt động chăm sóc, theo dõi tiến độ và xác nhận hoàn tất.
- **74.8** Mở nghề dược sĩ, nhận hàng từ kho, soạn đơn mô phỏng và đối chiếu người nhận. Xử lý hết hàng và trả hàng về kho.
- **74.9** Lập hóa đơn từng dịch vụ, lưu lịch sử riêng tư, hẹn tái khám và nối lại ca làm bị gián đoạn. Chuẩn bị mã hóa đơn cho Phase 80.
- **74.10** Thử khám theo lịch và cứu hộ đột xuất khi hết giường, đổi ca hoặc mất kết nối. Kiểm tra trả giường, hóa đơn và khả năng trở lại hành trình.

## Phase 75 · Trường học, đại học và đào tạo nghề

**23/12/2026 · Đã triển khai 75.1–75.10 và kiểm tra cục bộ trên Chrome.** [Bảng kỹ năng, ảnh và cách thử](docs/phase-75/README.md). Ban Mai, cơ sở đại học dùng chung Thư viện Ánh Dương, ba khóa nghề, hai vai dạy, thực tập mô phỏng theo mô hình 66.9, thi và nhận ca. Migration 0114 đã qua PGlite, chưa áp dụng trên Supabase thật.

- **75.1** Kiểm kê trường hiện có, trường lái, trường bay và yêu cầu nghề Phase 66. Lập bảng kỹ năng, nơi học và chứng chỉ đã được công nhận.
- **75.2** Chọn trường phổ thông, cơ sở đại học và xưởng nghề thí điểm. Mở lớp học, thư viện, sân trường, phòng thực hành và điểm đón xe.
- **75.3** Tạo hồ sơ học viên, đăng ký khóa, học phí, học bổng và thời khóa biểu. Báo trùng với ca làm, cho đổi lớp hoặc bảo lưu.
- **75.4** Tổ chức ngày học phổ thông với xe đưa đón, điểm danh, bài tập nhóm, giờ ra chơi và câu lạc bộ sau giờ học.
- **75.5** Mở học phần đại học về du lịch và vận tải. Chọn tín chỉ, làm đồ án theo nhóm, nộp bài và xem phản hồi.
- **75.6** Thử khóa nghề sửa xe, bếp và vận hành kho tại cơ sở sẵn có. Chia bài thực hành thành thao tác có hướng dẫn và lượt tự làm.
- **75.7** Mở ca giáo viên và giảng viên thực hành. Chuẩn bị lớp, giao bài, theo dõi học viên NPC và chấm theo tiêu chí công khai.
- **75.8** Ghép học viên với doanh nghiệp Phase 66.9 để thực tập, nhận phụ cấp và đánh giá. Cho đổi nơi nếu cơ sở đóng cửa.
- **75.9** Tổ chức thi, thi lại và cấp chứng chỉ trên điện thoại. Mở nhiệm vụ nâng cao và giữ quyền làm nghề đã có của hồ sơ cũ.
- **75.10** Theo một học viên từ đăng ký đến nhận ca đầu tiên. Thử vắng học, rớt thi, tải lại giữa bài và công nhận chứng chỉ cũ.

## Phase 76 · Gia đình, bạn bè và đời sống NPC

**23/12/2026 · Đã triển khai 76.1–76.10 và kiểm tra cục bộ trên Chrome.** [Bản đồ cư dân An Bình, cách chơi và kiểm thử](docs/phase-76/README.md). Tám cư dân, lịch tuần, quan hệ, hẹn gặp, hộ NPC, quyền tài sản, quỹ, sự kiện và album theo hồ sơ. Đã thử đổi vùng, nhà và ca trong bảy ngày mô phỏng. Migration 0115 qua PGlite, chưa áp dụng trên Supabase thật.

- **76.1** Rà soát NPC ở nhà, trường, nơi làm và điểm du lịch. Chọn một khu phố thử nghiệm, phân biệt cư dân có hồ sơ lâu dài với khách vãng lai.
- **76.2** Gắn cư dân với nơi ở, nghề, lịch tuần và phương tiện. Theo dõi một ngày đi làm, mua sắm và về nhà qua nhiều vùng.
- **76.3** Bổ sung danh bạ, làm quen, sở thích, mức thân thiết và ký ức về các cuộc gặp. Giới hạn thưởng khi lặp cùng tương tác.
- **76.4** Cho mời bạn ăn uống, xem phim, đi chơi và hẹn lại khi bận. Đồng bộ lịch, địa điểm gặp và trạng thái đến muộn.
- **76.5** Tạo hộ gia đình, quan hệ họ hàng và lời mời ở chung. Tách quyền vào nhà, dùng xe, sửa nội thất và chi tiêu chung.
- **76.6** Chia việc nhà, mua nhu yếu phẩm, đưa đón đi học và lập quỹ sinh hoạt tự nguyện. Hiển thị phần đóng góp từng người.
- **76.7** Tổ chức sinh nhật, họp mặt và chuyến đi gia đình. Quản lý danh sách khách, chỗ ngồi, ảnh chung và quyền xem album.
- **76.8** Mở tương tác hàng xóm, nhờ giúp việc, thăm hỏi và giải quyết lịch hẹn xung đột. Cho từ chối hoặc kết thúc quan hệ.
- **76.9** Mô phỏng giản lược cư dân ở xa, khôi phục vị trí theo lịch khi quay lại. Thu hồi quyền dùng tài sản chung khi thành viên rời hộ.
- **76.10** Chạy thử một tuần trong game với nhiều hộ, đổi nhà và đổi ca. Kiểm tra NPC không xuất hiện hai nơi, lịch hẹn, quyền riêng tư và tải khu đông cư dân.

## Phase 77 · Bất động sản, xây nhà và kinh doanh cho thuê

**23/12/2026 · Đã triển khai 77.1–77.10 và kiểm tra cục bộ trên Chrome.** [Bốn lô, hướng dẫn xây và cho thuê, kết quả kiểm tra](docs/phase-77/README.md). Giao dịch NPC theo hồ sơ. Đã thử bán kèm hợp đồng, đổi nhà và thu hồi chìa khóa. Đợt 4 đã thử lên xuống tầng hai theo ô thang của nhà tự xây tại Bến Suối và Vườn Trúc.

- **77.1** Đối chiếu nhà, đất, gara, đấu giá và hợp đồng thuê hiện có. Lập bản đồ lô thử nghiệm và danh sách quyền sở hữu cần giữ nguyên.
- **77.2** Mở bản đồ tìm nhà theo giá, diện tích, thời gian tới nơi làm và phương tiện công cộng. Cho đặt lịch xem nhà và so sánh chi phí tháng.
- **77.3** Mở nghề môi giới, nhận ký gửi, dẫn khách xem, thương lượng, giữ cọc và sang tên. Xử lý hai khách cùng đặt một lô.
- **77.4** Cho vẽ mặt bằng trên lưới, đặt tường, cửa, cầu thang, mái và gara. Xem trước chi phí, hoàn tác và lưu bản thiết kế.
- **77.5** Đặt vật liệu, thuê đội thi công Phase 46 và nghiệm thu từng phần. Cho tạm dừng, bổ sung hàng thiếu và tiếp tục sau khi tải lại.
- **77.6** Lắp điện nước, nội thất và thiết lập lối vào. Kiểm tra đường đi của NPC, khoảng mở cửa và khả năng đưa xe ra khỏi gara trước khi bàn giao.
- **77.7** Chia phòng hoặc căn cho thuê, niêm yết giá, kỳ hạn, cọc và dịch vụ đi kèm. Cho người thuê xem, ký, nhận chìa khóa và gia hạn.
- **77.8** Mở ca quản lý tòa nhà, tiếp nhận báo hỏng, gọi thợ, đối chiếu công tơ và xử lý trả phòng, hoàn cọc.
- **77.9** Tổng hợp tỷ lệ lấp đầy, tiền thuê, sửa chữa và lợi nhuận từng căn. Tách tiền cọc giữ hộ khỏi doanh thu và dự trù khoản vay Phase 80.
- **77.10** Thử mua đất, xây, cho thuê, bán khi còn hợp đồng và chuyển nhà. Kiểm tra tài sản người thuê, quyền vào nhà, số dư và nhà cũ.

## Phase 78 · Nông thôn, làng quê và trang trại

**23/12/2026 · Đã triển khai 78.1–78.10 và kiểm tra cục bộ trên Chrome.** [Làng Đồng Nam, quy trình một vụ và ảnh kiểm thử](docs/phase-78/README.md). Sân đình, chợ, kho, cầu đi bộ, ruộng, chăn nuôi, giao việc cho máy theo luống, hợp tác xã và lịch khách. Điều phối giao hàng và dịch vụ du lịch bằng điện thoại. Migration 0117 cần chạy sau 0116 khi dùng tài khoản.

- **78.1** Khảo sát vùng ven, đường làng, sông, bến đò và ruộng có thể nối với Phase 66.7–66.8. Chọn làng thử có đường ra chợ và kho.
- **78.2** Dựng cụm nhà, sân đình, chợ sớm, cầu nhỏ, kênh tưới và đường nội đồng. Đánh dấu lối đi bộ, giới hạn xe tải và điểm quay đầu.
- **78.3** Cho nhận hoặc thuê ruộng, chia thửa, chọn giống theo mùa, dự toán vốn và lập lịch gieo, chăm, thu hoạch.
- **78.4** Mô phỏng độ ẩm, mưa, tưới tiêu và sâu bệnh trong game. Hiển thị ảnh hưởng đến sản lượng và giới hạn thiệt hại khi vắng mặt.
- **78.5** Mở chuồng trại, đồng cỏ và ao nuôi. Quản lý thức ăn, vệ sinh, thu trứng, sữa và cá theo lịch của người làm.
- **78.6** Cho thuê máy cày, máy gặt và xe kéo. Thực hiện công việc theo luống, kiểm tra độ phủ, mức nhiên liệu và chi phí trả máy.
- **78.7** Phân loại nông sản, cân, đóng gói, lưu kho lạnh và ghi hạn dùng theo lô. So sánh bán ngay với giữ hàng chờ đơn.
- **78.8** Mở hợp tác xã gom hàng nhiều hộ, nhận đơn từ chợ, quán ăn và siêu thị. Chia tiền theo khối lượng và chất lượng giao thực tế.
- **78.9** Mở dịch vụ ở nhà dân, tham quan vườn, đi đò và phiên chợ quê. Ghép lịch khách với mùa thu hoạch và số chỗ còn trống.
- **78.10** Chạy một vụ từ thuê đất đến giao hàng, thử mưa kéo dài, phà ngừng và hàng quá hạn. Đối chiếu tồn kho, thu nhập và tiến độ sau khi quay lại.

## Phase 79 · Nhà máy, sản xuất và chuỗi logistics

**23/12/2026 · Đã triển khai 79.1–79.10 cục bộ.** [Nhà máy gạo Đồng Nam, định mức và kiểm thử](docs/phase-79/README.md). Chrome đã kiểm tra luồng từ lúa tới kệ, bàn giao, lỗi máy, thiếu pallet và đổi xe tải sang tàu hàng. Node và PGlite đã kiểm tra xuất biển qua Phase 69.5. Đợt 4 đã thử thu hồi và hoàn tiền sau ký nhận. Cần áp dụng [0124](supabase/migrations/202612230124_factory_refunds.sql) cho tài khoản online.

- **79.1** Lập sơ đồ từ trang trại Phase 78 qua nhà máy đến kho, cửa hàng và cảng Phase 69.5. Chọn một sản phẩm thử và thống nhất đơn vị, mã lô, mã container.
- **79.2** Bố trí cổng, trạm cân, bãi chờ, kho nguyên liệu, dây chuyền và cửa xuất hàng. Thử luồng xe tải, xe nâng và người đi bộ.
- **79.3** Tạo định mức nguyên liệu, bao bì, điện, thời gian máy và hao hụt cho mỗi mẻ. Xem trước sản lượng và giá thành.
- **79.4** Mở nghề thu mua và kiểm nhập. Đặt hàng, đối chiếu phiếu cân, nhận từng phần và trả lô sai chất lượng.
- **79.5** Mở ca vận hành dây chuyền, nạp liệu, chọn mẻ, theo dõi công suất và dừng máy khi có sự cố. Bàn giao mẻ dở cho ca sau.
- **79.6** Mở nghề bảo trì và kiểm phẩm. Lên lịch sửa, lấy mẫu, cách ly hàng lỗi và truy ngược các lô nguyên liệu khi thu hồi.
- **79.7** Điều khiển xe nâng, xếp pallet, quét vị trí kho và đóng container. Khi tách hoặc gộp lô vẫn tra được nguồn gốc từng kiện.
- **79.8** Điều phối xe tải, tàu hàng đường sắt và tàu biển. Đặt khung giờ bốc dỡ, chuyển phương tiện, theo dõi giao trễ và ký nhận tại đích.
- **79.9** Cho chủ nhà máy thuê NPC, lập ca, chọn đơn theo công suất và xem lợi nhuận sau lương, vận chuyển, hao hụt và phạt trễ.
- **79.10** Theo một lô từ ruộng đến kệ hàng, thử hỏng máy, thiếu kiện và đổi phương tiện giữa chuyến. Đối chiếu nguyên liệu, thành phẩm, phế phẩm và tiền công.

## Phase 80 · Ngân hàng, tiết kiệm, vay vốn và bảo hiểm

**23/12/2026 · Đã triển khai 80.1–80.10 cục bộ.** [Ngân hàng An Bình, quy tắc và kiểm thử](docs/phase-80/README.md). Quầy và ATM, ba tài khoản trong một hồ sơ, tiết kiệm, vay tài sản, bảo hiểm và ca nghiệp vụ. Chrome đã thử đổi giờ, tải lại, bổ sung hóa đơn và mất phản hồi với RPC mô phỏng. Migration 0119 qua PGlite, chưa áp dụng trên Supabase thật.

- **80.1** Đối chiếu ví, ứng dụng ngân hàng, tiền lương, cọc và hóa đơn. Quy định cách ghi từng giao dịch bằng tiền trong game và chuyển hồ sơ cũ mà vẫn giữ số dư.
- **80.2** Mở quầy, ATM và tài khoản cá nhân, hộ gia đình, doanh nghiệp. Cho nộp, rút, chuyển tiền, xác nhận người nhận và tra biên lai.
- **80.3** Tạo mục tiêu tiết kiệm, chọn kỳ hạn, gửi định kỳ và tất toán sớm. Hiển thị trước số tiền nhận theo đồng hồ game.
- **80.4** Mô phỏng vay mua xe, nhà và máy móc. So sánh trả trước, tiền mỗi kỳ và tổng chi phí trước khi xác nhận hợp đồng.
- **80.5** Lập lịch trả nợ, nhắc hạn, trả trước và xin giãn kỳ khi thiếu tiền. Hiển thị rõ cách tính thời gian vắng mặt trước khi ký.
- **80.6** Mở gói bảo hiểm xe, nhà, sức khỏe và hàng vận chuyển. Cho so sánh phí, mức tự trả, giới hạn chi trả và trường hợp loại trừ.
- **80.7** Nối sự kiện trong game với hồ sơ yêu cầu bồi thường. Đính kèm hóa đơn, theo dõi xét duyệt, giải thích từ chối và cho bổ sung chứng từ.
- **80.8** Mở ca giao dịch viên, tư vấn khoản vay và giám định viên. Phân quyền xem hồ sơ, lưu quyết định và ngăn tự duyệt hồ sơ của mình.
- **80.9** Thêm báo cáo dòng tiền, lịch nghĩa vụ sắp tới và cảnh báo thiếu số dư. Đối chiếu giao dịch đang chờ sau khi mất mạng.
- **80.10** Thử gửi tiết kiệm, vay mua xe, sửa xe và nhận bồi thường. Đổi giờ máy, gửi yêu cầu lặp và tải lại đúng hạn để kiểm tra tiền lãi, nợ và khoản chi chỉ ghi một lần.

## Phase 81 · Du lịch xuyên Việt và mở rộng tỉnh thành

Đã triển khai 81.1–81.10 cục bộ ngày 23/12/2026 theo mô hình tuyến thu gọn. [Bản đồ chặng, hướng dẫn và kết quả Chrome](docs/phase-81/README.md). Hai lượt về nhà đạt, RSS đỉnh cao hơn mốc 72.4. Hồ sơ online cần migration 0120 sau 0119.

- **81.1** Lập bản đồ hành lang Bắc – Trung – Nam, chọn điểm nối với Bắc Thành và Hải Minh. So sánh quãng đường, thời gian chơi và chi phí tải từng vùng.
- **81.2** Quy định tỷ lệ thu gọn, cửa ngõ chuyển vùng, trạm nghỉ và điểm lưu. Thử đi qua ranh giới bằng xe cá nhân và tàu mà vẫn giữ hướng, giờ và hành lý.
- **81.3** Thử cụm miền Bắc lấy cảm hứng từ Hà Nội và Ninh Bình với phố cổ, tuyến ven núi, bến thuyền và điểm đón đoàn.
- **81.4** Mở cụm miền Trung lấy cảm hứng từ Huế, Đà Nẵng và Hội An. Nối đường đèo, ga ven biển, phố đi bộ và tour đêm.
- **81.5** Mở cụm miền Nam lấy cảm hứng từ TP.HCM và Cần Thơ. Nối metro, bến xe, chợ nổi và chuyến tham quan miệt vườn.
- **81.6** Mở rộng bộ ghép chuyến Phase 72 cho hành trình nhiều ngày. So sánh tự lái, đường sắt, máy bay và tàu thủy theo ngân sách, giờ về và chặng nghỉ.
- **81.7** Cho đặt phòng nhiều đêm, thuê xe một chiều, gửi hành lý và đổi lịch khi lỡ chặng. Hiển thị phí phát sinh trước khi đổi cả hành trình.
- **81.8** Mở ca hướng dẫn viên xuyên vùng, đón đoàn, điểm danh, thuyết minh và hỗ trợ khách lạc. Chấm chuyến theo lịch trình và phản hồi khách.
- **81.9** Thêm hộ chiếu du lịch trong game, dấu từng vùng, món địa phương, quà lưu niệm và bản đồ ảnh. Giữ ảnh cũ khi chuyển sang album theo tỉnh.
- **81.10** Đi xuyên ba miền rồi về nhà, thử một lượt không có xe và một lượt tự lái. Đo FPS, P95 thời gian khung hình, RAM và thời gian chuyển vùng so với mốc 72.4.

## Phase 82 · Thế giới online liên tục và kinh tế nhiều người chơi

Đã triển khai 82.1–82.10 cục bộ ngày 23/12/2026. [Chợ thử Đồng Nam và kết quả kiểm tra](docs/phase-82/README.md). Ba vùng giao nhận dùng điểm và kho riêng. Đã kiểm tra Chrome và PGlite tới 12 nhóm. Chưa chạy migration 0121 trên Supabase thật. Giữ phạm vi thử nghiệm đến khi đối soát trên nhiều kết nối thật.

- **82.1** Rà soát nhóm Phase 72.2, doanh nghiệp và hồ sơ cá nhân. Phân định dữ liệu riêng, dữ liệu chung và thao tác cần máy chủ xác nhận. Chọn một khu chợ thử nghiệm.
- **82.2** Duy trì đồng hồ thế giới, lịch phương tiện, cửa hàng và ca NPC khi khu vực vắng người. Giới hạn phần tính bù và kiểm tra sau khi máy chủ khởi động lại.
- **82.3** Chia vùng đồng bộ theo khoảng cách, ưu tiên người và xe gần nhau. Bàn giao nhóm, ghế, hành lý và quyền lái khi qua ranh giới.
- **82.4** Xử lý mất mạng, vào lại từ thiết bị khác và người lái thoát. Khôi phục chuyến từ trạng thái máy chủ xác nhận, giải phóng ghế và xe hết hạn giữ.
- **82.5** Mở doanh nghiệp hợp tác với vai chủ, quản lý và nhân viên. Phân quyền kho, quỹ, hợp đồng và bàn giao khi thành viên rời nhóm.
- **82.6** Mở chợ liên vùng, đăng bán theo lô, tìm theo giá và khoảng cách, giữ hàng khi thanh toán. Xử lý hai người mua cùng kiện cuối.
- **82.7** Cho nhiều người cùng thực hiện hợp đồng sản xuất và giao hàng. Giữ tiền, xác nhận từng lần bàn giao, chia công và hoàn phần chưa thực hiện khi hủy.
- **82.8** Theo dõi lượng tiền tạo ra và thu về, tồn kho, giá và mức tập trung hàng hóa. Thử điều chỉnh nguồn cung NPC trong khu thử trước khi mở rộng.
- **82.9** Thêm chặn, báo cáo, lịch sử giao dịch và công cụ xử lý tranh chấp. Thử sao lưu, phục hồi và tạm ngừng riêng giao dịch lỗi mà vẫn cho người chơi rời chuyến.
- **82.10** Tăng dần số nhóm cùng mua bán và chuyển vùng, thử ngắt mạng và khởi động lại giữa giao dịch. Ghi độ trễ P95, tải máy chủ, số dư và tồn kho. Chỉ mở rộng vùng sau khi đối soát không mất hoặc nhân đôi tài sản.

## Lộ trình 83–88 · Đồ họa, chuyển động và bốn mùa · 22/12/2026

**Ưu tiên trước Phase 73–82 từ 22/12/2026.** Đã chốt [83.10](docs/phase-83/review/README.md) trên Chrome M4 và triển khai [84.1–84.6](docs/phase-84/README.md) cho nhân vật. [84.7–87.10 · kết quả Chrome và phạm vi kiểm tra ngày 23/12/2026](docs/phase-87/README.md). Đã đo Chrome ở 83.4–83.6. Còn kiểm chứng xuất lại qua Blender ở 83.3. [Ảnh, số đo và kiểm tra Phase 83](docs/phase-83/README.md). Đề xuất giữ Three.js 0.182.0 và React Three Fiber 9.8.2 để thử trên cảnh hiện có. Chọn phong cách gần đời thực, ưu tiên hình dáng, ánh sáng và chuyển động nhìn thấy khi chơi. Các mốc dưới đây có thể bắt đầu trên bản đồ hiện tại, độc lập với việc mở rộng Phase 73–82.

### Kết quả khảo sát và hướng thử

- [Người đi đường](src/dat-people.jsx) dùng các bộ phận ghép và điều khiển tay chân theo điểm. Thử một nhân vật có xương, nét mặt và nhiều động tác nối tiếp bằng [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) và [AnimationAction](https://threejs.org/docs/pages/AnimationAction.html). So sánh khi đứng gần và khi có cả đám đông.
- [Xe chuyên dụng](src/special-vehicle.jsx) đã có vật liệu điều chỉnh độ nhám và ánh kim. Dùng [MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html) làm chuẩn so sánh sơn, kính, lốp và vật liệu công trình dưới cùng ánh sáng.
- [Cảng](src/harbor.jsx) dùng một mặt phẳng màu. Thành phần Bay trong [cảnh đường bộ](src/dat-world.jsx) tạo vệt sáng bằng cách đổi màu điểm ảnh, còn [khu hồ](src/lake-district.jsx) có đoạn nước dựng bằng khối hộp. Thử tách sóng nâng mặt lưới và gợn nhỏ làm biến đổi phản sáng theo [GPU Gems về mặt nước](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models).
- [Gió trên cây](src/tree-wind.js) đã có độ rung thay đổi theo vị trí và độ cao. Mở rộng sang cành, cỏ, hoa và lá rụng theo [GPU Gems về gió](https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-6-gpu-generated-procedural-wind-animations-trees), thử [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) cho cụm cây lặp lại.
- [Cảnh lái xe](src/dat.jsx) có chế độ tự động và mùa đông. [Hiệu ứng thời tiết](src/dat-weather.jsx) đã có mưa, tuyết và chớp. Cần nối lịch bốn mùa với các hiệu ứng này và kiểm tra sự liên tục khi đổi vùng.

## Phase 83 · Cảnh quan, ánh sáng và vật liệu

- **83.1 · Đã đo trên Chrome.** Chụp cùng góc tại phố Bắc Thành, Hồ Sen và cảng Hải Minh ở sáng, trưa, chiều và đêm. Ghi cấu hình, độ phân giải, FPS, P95 thời gian khung hình, RAM và thời gian tải làm mốc.
- **83.2 · Đã chọn góc Hồ Sen.** Chọn một góc phố có người, xe, cây và bờ nước. Lập bảng tỷ lệ theo mét, màu vật liệu và ảnh tham chiếu có quyền sử dụng.
- **83.3 · Đã thử GLB · Chờ xuất lại bằng Blender.** Thử xuất mô hình từ Blender sang GLB. Kiểm tra trục, kích thước, điểm xoay, bản quyền, dung lượng và mẫu thay thế khi tải lỗi.
- **83.4 · Đã kiểm tra phơi sáng cửa đông trên Chrome.** Chuẩn hóa màu ảnh, ánh sáng môi trường, phơi sáng và chuyển sáng khi ra khỏi hầm. Giữ rõ biển báo và đèn tín hiệu.
- **83.5 · Đã kiểm tra góc khô và ướt trên Chrome.** Làm lại mặt đường, vỉa hè, mép bó vỉa, vạch sơn và nắp cống. Thử độ nhám và vệt mòn khi khô, ướt và nhìn xiên.
- **83.6 · Đã triển khai khu phố mẫu.** Tạo chiều sâu cho nhà phố bằng cửa thụt vào, ban công, mái hiên, khung kính và nội thất nhìn từ đường. Thay đổi mặt tiền từng căn.
- **83.7 · Đã triển khai tại cảnh mẫu, bổ sung độ cao theo lưới bờ hồ.** Nối địa hình với chân nhà, taluy, cầu và bờ nước. Làm mềm ranh giới đất, cát, đá và cỏ khi nhìn sát mặt đất.
- **83.8 · Đã triển khai tại cảnh mẫu.** Thử bóng tiếp xúc ở chân người, gầm xe và gốc cây. Chỉnh bóng nắng, đèn cửa hàng và phản sáng ban đêm để tránh vật thể trông như đang lơ lửng.
- **83.9 · Đã triển khai tại cảnh mẫu.** Tạo mức chi tiết gần, vừa, xa và tải cảnh theo hướng di chuyển. Ưu tiên biển báo, người và xe đang tới gần khi giảm chất lượng.
- **83.10 · Đã đo trên Chrome.** So ảnh và video cùng đường chạy với 83.1. Chốt mẫu cảnh và ngân sách khung hình từng cấu hình trước khi nhân rộng sang các khu khác.

## Phase 84 · Nhân vật, khuôn mặt và cử chỉ đời thường

- **84.1 · Đã khảo sát** Quay cận cảnh người chơi, tài xế và khách bộ hành hiện tại. Đánh dấu lỗi tỷ lệ, khớp cứng, bước trượt và ánh mắt vô định.
- **84.2 · Đã dựng mẫu** Dựng một nhân vật mẫu có khung xương, bàn tay, ngón tay và bàn chân. Thử gập vai, khuỷu, đầu gối và tư thế ngồi.
- **84.3 · Đã triển khai và kiểm tra đổi cảnh trên Chrome.** Tạo biến thể vóc dáng, khuôn mặt, màu da, kiểu tóc và trang phục. Giữ diện mạo nhân vật đã lưu khi đổi vùng.
- **84.4 · Đã triển khai và quay hội thoại.** Thêm chớp mắt, đổi hướng nhìn, biểu cảm nhẹ và quay đầu theo người đối diện. Giới hạn góc cổ và tránh mọi NPC cùng nhìn camera.
- **84.5 · Đã triển khai cử động chờ.** Thử nhịp thở, chuyển trọng tâm, nhìn đồng hồ, chỉnh túi và chờ xe. Phân bố thời điểm khác nhau cho từng người.
- **84.6 · Đã thử tuyến ven hồ trên Chrome.** Nối đứng, đi, chạy, rẽ và dừng theo tốc độ. Đặt chân theo dốc, bậc thềm và kiểm tra trượt chân khi đổi hướng.
- **84.7 · Đã thử taxi và xe máy.** Đồng bộ mở cửa, cúi đầu, vào ghế, nắm vô lăng và đạp phanh với kích thước xe. Kiểm tra cả ghế khách và xe máy.
- **84.8 · Đã thêm cử chỉ và né người.** Làm động tác trao hàng, xếp hàng, vẫy xe, che mưa và né vũng nước theo tình huống. Giữ khoảng trống giữa người và đồ vật.
- **84.9 · Đã giảm chi tiết theo khoảng cách.** Chuyển mức chi tiết khuôn mặt và tần suất cập nhật xương theo khoảng cách. Giữ liên tục bước chân khi nhân vật đi tới gần.
- **84.10 · Đã đo ghế taxi, khớp chân và 32 tổ hợp nhân vật.** Theo một NPC từ phố lên taxi tới cửa hàng, quay cận mặt và toàn cảnh giờ đông. Kiểm tra xuyên ghế, khớp gãy, cử chỉ lặp đồng loạt và hiệu năng.

## Phase 85 · Xe cộ, nội thất và chuyển động phương tiện

- **85.1 · Đã chọn Xforce.** So hình dáng, tỷ lệ bánh, vệt bánh, ghế và tầm nhìn của ô tô, xe máy, xe buýt và xe tải. Chọn một taxi làm mẫu đầu tiên.
- **85.2 · Đã nối vùng mở cửa với thân Xforce.** Dựng lại đường cong thân xe, khe cửa, vòm bánh, gương, tay nắm và cản xe. Đối chiếu kích thước với vùng va chạm cũ.
- **85.3 · Đã thử phản chiếu sáu hướng trên Xforce.** Tách sơn, kính, cao su, nhựa, kim loại và vải. Thử phản chiếu trời, cây và nhà khi xe đi qua phố.
- **85.4 · Đã đối chiếu buồng lái qua cửa hầm.** Cải thiện ghế, vô lăng, đồng hồ, cần số và bảng điều khiển. Kiểm tra chữ số khi chuyển từ nắng vào hầm.
- **85.5 · Đã kiểm tra ba gương trong mưa.** Làm rõ đèn pha, phanh, lùi, xi nhan và vùng sáng trên đường. Kiểm tra độ chói trong gương và khi gặp xe ngược chiều.
- **85.6 · Đã thử chuyển động taxi.** Đồng bộ vòng quay bánh, góc lái, độ nén giảm xóc, chúi đầu khi phanh và nghiêng thân khi cua với chuyển động xe.
- **85.7 · Đã thử ghế, cửa, bậc, cốp và hành lý taxi.** Nối cửa, bậc lên xuống, cốp, hành lý và tư thế người lái với 84.7. Kiểm tra điểm nhìn từ từng ghế.
- **85.8 · Đã thử sau xe tải và khi xe van đi ngược chiều.** Thêm giọt mưa, vùng gạt kính, bụi, bùn và nước bắn từ lốp. Kiểm tra tầm nhìn khi lái sát xe tải trong mưa.
- **85.9 · Đã kiểm tra mô hình xe và mức chi tiết theo khoảng cách.** Áp dụng mẫu cho xe máy, xe khách, xe hàng và xe NPC. Dùng phiên bản nhẹ cho giao thông ở xa, giữ đèn tín hiệu hoạt động.
- **85.10 · Đã đối chiếu video, phanh, va chạm và ba đề đường trường.** Chạy qua gờ, cua, hầm, bãi đỗ và đoạn thi sát hạch. So video trong và ngoài xe, đường phanh, va chạm và điểm thi với bản cũ.

## Phase 86 · Sóng biển, dòng sông và gợn hồ

- **86.1 · Đã ghi mốc cảnh mẫu.** Lập bản đồ các mặt nước từ cảng, vịnh, bãi biển tới sông, hồ và sông lười. Ghi cao độ, thủy triều, điểm lên bờ, cách tàu nổi và ngưỡng camera chuyển sang dưới nước.
- **86.2 · Đã thử lưới biển.** Thử tại Hải Minh một lưới dày gần mắt và thưa dần ngoài xa. Chồng các đợt sóng dài khác hướng và chu kỳ để thấy đỉnh và hõm sóng ngay ở góc sát mặt biển.
- **86.3 · Đã thử gợn và màu nước.** Thêm lớp gợn ngắn bắt nắng, phản chiếu trời theo góc nhìn và màu theo độ sâu. Neo sóng vào tọa độ thế giới để xoay camera không kéo theo vân nước.
- **86.4 · Đã giảm sóng vùng cảng.** Phân biệt ngoài khơi, sau đê chắn sóng và trong cảng. Điều chỉnh biên độ theo gió, giảm dần sát cầu dẫn và hòa mượt khi tàu qua cửa vịnh.
- **86.5 · Đã thử bọt và cát ướt.** Làm sóng vỡ thành bọt ở bãi thoải, nước rút để lại cát ướt và bọt tan quanh đá, chân cầu, mạn tàu.
- **86.6 · Đã thử Hồ Sen.** Tạo gợn lăn tăn liên tục trên hồ ngay cả khi gió nhẹ. Thêm vòng lan từ giọt mưa, cá và người bơi, giữ vùng khuất gió êm hơn.
- **86.7 · Đã tăng độ chính xác lưới gần bến phà.** Cho vân nước sông đi theo dòng qua khúc cua, xoáy nhẹ sau trụ cầu. Sông lười có gợn nhỏ và vệt nước sau người bơi.
- **86.8 · Đã nối phao và kiểm tra độ nhô tàu.** Nối độ cao sóng lớn với chuyển động tàu, phao và người nổi. Tạo sóng mũi, vệt chữ V và bọt chân vịt theo tốc độ. Tách gợn nhỏ khỏi chuyển động camera.
- **86.9 · Đã thử ngưỡng lặn.** Đồng bộ đường mặt nước khi lặn và ngoi lên. Chống nhấp nháy ở ranh giới, kiểm tra khúc xạ, ánh sáng dưới nước và mép bờ khi xoay nhanh.
- **86.10 · Đã kiểm tra cập bến, vòng bơi và bảy mặt nước trên GPU.** Quay cùng góc biển, sông, hồ lúc lặng gió, gió mạnh và mưa. Lái tàu cập bến rồi bơi một vòng sông lười sát hai bờ, lặn, ngoi và xoay ngang dọc ở hai cua. Kiểm tra giật hình, xuyên bờ và tàu nổi sai mực nước.

## Phase 87 · Gió, cây cỏ, hoa và lá rụng

- **87.1 · Đã chọn tuyến mẫu.** Kiểm kê cây đã dùng hiệu ứng gió, cây tĩnh, cỏ, bồn hoa và cờ. Chọn tuyến thử từ phố có hàng cây qua Hồ Sen tới bờ biển.
- **87.2 · Đã nối gió cho cây phố, công viên và khu nghỉ dưỡng.** Dùng chung hướng gió, tốc độ và cơn giật theo vị trí, thời gian cho lá, cờ, mưa và mặt nước. Giảm gió sau nhà và dưới mái.
- **87.3 · Đã thử chuyển động theo loại cây.** Giữ gốc đứng yên, để thân nghiêng nhẹ, cành trễ nhịp và lá rung nhanh hơn. Phân biệt cây thân gỗ, tre và tàu lá dừa.
- **87.4 · Đã dựng cỏ ven hồ.** Tạo cụm cỏ khác chiều cao, mật độ và sắc độ. Cho gió lướt thành từng dải, ngọn cỏ rạp xuống rồi bật lại.
- **87.5 · Đã thêm hoa theo mùa.** Cho cuống hoa uốn, cánh rung, nụ nở theo mùa và cánh hoa rơi khi có gió. Giữ chuyển động nhẹ ở bồn hoa ven đường.
- **87.6 · Đã mở rộng tán theo mùa trên bản đồ.** Phân nhóm cây thường xanh và cây rụng lá. Chuyển màu từng cụm từ xanh sang vàng, cam, nâu ở thời điểm lệch nhau theo loài.
- **87.7 · Đã kiểm tra đường lá rơi với mái công trình và 10 giáo xứ.** Phát lá từ đúng vị trí trên tán, cho xoay, chao và cuốn theo gió. Giảm mật độ tán khi lá rụng, để lộ cành và chồi mới.
- **87.8 · Đã thêm lá phủ và trôi.** Gom lá ở gốc cây, lề đường và hốc khuất. Lá khô bị xe cuốn, lá ướt bám đất, lá rơi xuống hồ trôi theo gợn.
- **87.9 · Đã giới hạn lá động.** Giới hạn số lá chuyển động gần người chơi, dùng lớp lá phủ ở xa. Giữ trạng thái tán khi quay lại và hỗ trợ tùy chọn giảm chuyển động.
- **87.10 · Đã ghi hình và đo RAM sáu vòng đổi vùng.** Quay cùng hàng cây lúc gió lặng, gió giật và đổi hướng. Kiểm tra gốc không trượt, lá không rơi trong nhà, cờ và gợn nước cùng hướng gió, bộ nhớ ổn định sau nhiều vòng.

## Phase 88 · Thời tiết tự động và vòng đời bốn mùa

**23/12/2026 · Đã triển khai 88.1–88.10 và kiểm tra Chrome cục bộ.** [Lịch, ảnh, hai video, số đo và phạm vi kiểm tra](docs/phase-88/README.md). Đã thử quyền chủ phòng trên PGlite, đồng hồ phòng mô phỏng trên hai phiên Chrome và 22 tình huống mưa tuyết. Trung vị tải Bắc Thành 2.606 ms. Còn xác minh migration 0109 và phòng thật.

- **88.1** Đối chiếu đồng hồ game, lịch sự kiện, chế độ tự động, mùa đông và thời tiết chọn tay. Thiết kế lịch xuân, hạ, thu, đông có thanh tua nhanh để thử.
- **88.2** Lập bảng khả năng nắng, nhiều mây, mưa, sương và tuyết theo mùa, vùng và giờ. Tạo chuỗi nhiều ngày có ngày nắng trọn vẹn, ngày mưa từng đợt và khoảng tạnh.
- **88.3** Chuyển dần mây, ánh sáng, bóng, gió, sương và âm thanh trước khi mưa. Sau mưa, cho mây tan, vũng nước cạn và mặt đường khô từng vùng.
- **88.4** Mùa xuân cho cây trụi lá đâm chồi, lá non mở dần, hoa nở và có mưa phùn xen nắng nhẹ.
- **88.5** Mùa hạ có nắng đậm, tán lá dày, mây dông và mưa rào. Nối gió trước mưa với sóng biển, áo mưa NPC và nước bắn từ bánh xe.
- **88.6** Mùa thu chuyển ánh sáng, giảm dần mật độ lá theo loài và kích hoạt các đợt rụng ở 87.6–87.8. Giữ cây thường xanh ven biển.
- **88.7** Mùa đông cho tuyết rơi theo gió, đọng trên mái, cành và đất, có vệt bánh rồi tan khi ấm lên. Đề xuất mặc định có tuyết ở vùng lạnh và cho chọn tuyết toàn bản đồ, độc lập với trang trí Giáng sinh.
- **88.8** Đồng bộ lịch và thời tiết khi lưu, tải lại, đi qua vùng và chơi cùng bạn. Giữ chế độ chọn tay khi chơi riêng và điều kiện cố định của bài thi.
- **88.9** Thêm dự báo trên điện thoại, tùy chọn giảm chớp, mật độ hạt và phản chiếu. Kiểm tra mưa tuyết dưới mái, trong xe, trong hầm và khi bay lên cao.
- **88.10** Chạy nhanh trọn năm từ xuân đến xuân, tải lại giữa đợt mưa và giữa lúc tuyết tan. Quay lại các góc 83.1, so FPS, P95, RAM và thời gian tải. Ghi hình lá đổi màu, rụng, mọc lại cùng biến đổi mặt nước và hành vi NPC.

## Lộ trình 89–93 · Dọn dự án, xe đạp, khu công nghiệp, di động và đồ họa

Ngày 23/12/2026. Đợt 5–9 đã triển khai cục bộ. Xem [tổng kiểm thử đợt 10 và các mục còn chờ](docs/ra-soat-master-plan-2026-12-23.md#dot-10). Thứ tự thực hiện theo [bảng đợt 5–10](docs/ra-soat-master-plan-2026-12-23.md#lich-dot-5-10). Mỗi đợt có báo cáo riêng trong Markdown, nêu phiên bản, thiết bị, ca thử, kết quả, lỗi đã sửa và phần còn chờ. Xong một đợt thì báo cáo và dừng để chủ dự án chọn đợt tiếp.

### Mốc hiện trạng

- Cảnh lái dùng Canvas của React Three Fiber và Three.js 0.182.0. WebGLRenderer trong phiên bản cài đặt tạo ngữ cảnh WebGL2. [Simulator](src/simulator.jsx) dùng [hậu kỳ riêng](src/drive-film.js) có bloom với nhiều mức chất lượng. Mức thấp hoặc thiếu EXT_color_buffer_float sẽ bỏ qua chuỗi này. [Mặt nước](src/living-water.jsx) đã có shader. Đây là kết quả đọc mã nguồn, chưa đo GPU từng máy.
- [Camera](src/simulator.jsx) đi qua footCamera khi có car.onFoot, gồm cả xe đạp. [Điều khiển](src/dat.jsx) ẩn một số nút đổi góc ở trạng thái walking. Đây là mốc trước đợt 6. Xe hai bánh nay có bộ góc riêng.
- [Nhà máy Đồng Nam](src/game/factory.js) đã có dây chuyền và dữ liệu lô. Mở rộng quy mô từ cơ sở này, dùng lại nghiệp vụ 78–79 và các tuyến hiện có.

<a id="phase-89"></a>

## Phase 89 · Thu gọn dự án và quản lý bằng chứng kiểm thử

**Đã dọn ngày 23/12/2026.** Xem [kết quả đợt 5](docs/ra-soat-master-plan-2026-12-23.md#dot-5). Bài thử mặc định không xuất ảnh minh họa hay video. Chỉ bật `TEST_MEDIA=1` khi cần xem lại. Tệp `qa-*` trong `test-results/media` quá 7 ngày được dọn ở lần xuất kế tiếp. Ảnh chẩn đoán lỗi riêng nằm trong test-results.

- **89.1** Kiểm kê theo thư mục, định dạng, kích thước và trạng thái Git. Mốc 23/12 có 253 tệp ảnh/video trong docs (62,8 MiB, 126 tệp trong chỉ mục Git) và 1.982 tệp trong test-results (158,3 MiB, không có trong chỉ mục). Đây là tổng cần rà, chưa phải dung lượng chắc chắn thu hồi.
- **89.2** Tìm tham chiếu trong mã, CSS, HTML, manifest, đường dẫn động, mô hình, bộ kiểm thử và tài liệu. Giữ tài nguyên chạy game, biểu tượng, texture, dữ liệu đầu vào cần để chạy lại bài thử và tài sản chưa xác định. Không xóa hàng loạt public, src hay thư mục cá nhân.
- **89.3** Chuyển thông tin cần giữ từ ảnh và phim thử sang Markdown theo phase. Ghi thao tác tái hiện, thông số, kết quả, giới hạn và lỗi còn mở. Sửa liên kết, kể cả ảnh nhúng và đường dẫn trong nhật ký.
- **89.4** Chuyển đầu ra ảnh, phim và trace của các bài thử khỏi docs. Mặc định ghi số liệu và kết luận, chỉ lưu ảnh tạm khi lỗi hoặc khi bật tùy chọn. Đặt thời hạn dọn cho tệp do bài thử tạo, giữ nguyên đầu vào so sánh.
- **89.5** Lập danh sách xóa có đường dẫn và lý do. Dọn các bản xuất, ảnh thử và video đã xác định không cần thiết, sau khi ghi nhận nội dung. Tách dung lượng trên máy, trong Git và bản phát hành. Không viết lại lịch sử Git.
- **89.6** Kiểm tra liên kết, build, tải tài nguyên trên Chrome, vào game, lái xe và chạy lại các bài thử từng ghi vào docs. Báo số tệp và MiB giảm thực tế. Sau các đợt sau, kiểm tra lại để tránh tích lũy media.

## Phase 90 · Xe đạp và góc nhìn lái xe

Đã triển khai cục bộ trong [đợt 6](docs/ra-soat-master-plan-2026-12-23.md#dot-6). X đổi góc trên xe đạp thường, Shift+X trên xe có động cơ để giữ xi nhan X. Các ca chưa kiểm chứng được ghi riêng trong báo cáo.

- **90.1** Lập bảng góc nhìn thực tế của xe đạp, xe máy và ô tô trong nghề nghiệp, khám phá và chơi nhóm. Thử phím, nút cảm ứng, kéo xoay, nhìn sau, lên xuống và dắt xe. Ghi rõ chức năng đã có trước khi sửa.
- **90.2** Nâng hình dáng khung, phuộc, vành, nan hoa, lốp, yên, ghi đông, tay phanh, dây, đùi đĩa, xích, líp, đèn phản quang và chân chống. Giữ nhận diện xe đạp cũ của người mới. Dùng mô hình rút gọn khi ở xa.
- **90.3** Đồng bộ góc quay bánh, bàn đạp, xích, thả trôi, phanh, nghiêng cua và dắt xe. Kiểm tra bàn tay, đầu gối, bàn chân với các vóc dáng, giỏ hàng và người ngồi sau.
- **90.4** Dùng chung thao tác đổi góc với xe cơ giới. Bổ sung góc còn thiếu phù hợp xe đạp gồm bám sau, mắt người lái thấy ghi đông, nhìn trước, nhìn sau và xoay tự do. Ghi nhớ lựa chọn riêng theo phương tiện, khôi phục khi lên xe.
- **90.5** Xử lý camera sát tường, đường dốc, hầm, gầm cầu, lúc phanh gấp và chuyển giữa chạy, dắt, dựng xe. Thêm tùy chọn giảm rung và tự đưa camera về hướng đi.
- **90.6** Kiểm tra Chrome máy tính và màn hình cảm ứng mô phỏng, gồm xe khởi đầu, giao hàng, đổi xe, đi taxi rồi quay lại xe đạp. So thời gian khung hình, kiểm tra hồi quy camera xe máy và ô tô.

## Phase 91 · Tổ hợp công nghiệp Đồng Nam

[Đợt 7 · 23/12/2026](docs/ra-soat-master-plan-2026-12-23.md#dot-7) đã triển khai 91.1–91.7 và rà Phase 81 trên Chrome cục bộ. Vận hành tại trạm là tùy chọn trong phiên chơi. Đường một chiều hướng dẫn bằng vạch và biển.

- **91.1** Khảo sát quỹ đất quanh xưởng, địa hình, khu dân cư, ruộng, ga và cảng. So phương án mở rộng tại chỗ với khu vệ tinh. Chốt bản đồ, bán kính quay xe đầu kéo và khoảng cách tải cảnh trước khi dựng.
- **91.2** Dựng trụ sở tập đoàn, biển nhận diện, quảng trường, khu khách, cổng nhân viên, bãi gửi xe, nhà ăn và điểm đón xe ca. Phân luồng người đi bộ, xe máy và xe tải.
- **91.3** Xây các phân xưởng có chức năng riêng cho tiếp nhận, sấy, xay xát, kiểm phẩm, đóng gói, bảo trì. Thêm silo, băng chuyền, đường ống, điện, xử lý nước và cây xanh cách ly. Máy chạy theo trạng thái ca.
- **91.4** Mở kho nguyên liệu, kho thành phẩm, kho cách ly, bãi container, cầu cân, cửa xuất nhập và trạm điều độ. Thử đường một chiều, quay đầu, lùi vào cửa kho, hàng chờ và lối cứu hộ.
- **91.5** Nối xe tải, đường sắt và cảng bằng điểm giao nhận thực tế. Giữ mã lô từ nông trại đến ký nhận, truy xuất và hoàn tiền. Không cộng tồn kho hoặc trả công lần hai khi đổi phương tiện.
- **91.6** Thêm NPC theo ca, xe đưa đón, đổi ca, phân quyền vận hành và bảng quản lý nhiều phân xưởng. Dùng lại sổ lô, doanh thu, chi phí và tiền công. Kiểm tra hồ sơ cũ trước khi thay đổi dữ liệu.
- **91.7** Chia cảnh theo khoảng cách, dùng chung hình học lặp, giảm chi tiết nội thất khuất. Chạy trọn ca ngày và đêm, giờ cao điểm, mưa và thu hồi hàng. Đo FPS, P95, RAM, số lệnh vẽ và thời gian vào khu.

## Phase 92 · Gameplay trên điện thoại

[Đợt 6](docs/ra-soat-master-plan-2026-12-23.md#dot-6) đã triển khai 92.1–92.4 và đo Chrome mô phỏng. [Đợt 9](docs/ra-soat-master-plan-2026-12-23.md#dot-9) đã triển khai 92.5–92.8 trên Chrome mô phỏng. Còn đo trên máy thật.

- **92.1** Chơi thử từ hồ sơ mới trên màn hình dọc, ngang và máy tính bảng. Đo số lần chạm, nút bị che, chạm nhầm, thời gian tới thao tác đầu tiên, FPS, P95 và RAM. Ghi riêng kết quả mô phỏng và phần chờ máy thật.
- **92.2** Bố trí lại HUD theo vùng ngón cái, tai thỏ và thanh hệ thống. Cho chỉnh cỡ, vị trí, độ trong suốt, tay thuận và khôi phục mặc định. Nút chính có vùng chạm tối thiểu 44 × 44 px CSS.
- **92.3** Tách thao tác di chuyển, nhìn quanh, ga, phanh, đánh lái và tương tác. Hỗ trợ nhiều ngón cùng lúc, hủy đúng khi mất chạm, mở menu, đổi hướng màn hình hoặc chuyển ứng dụng.
- **92.4** Thiết kế cụm nút theo đi bộ, đạp xe, xe máy, ô tô, bơi, tàu và máy bay. Cho đổi góc, nhìn sau, căn lại camera, lên xuống xe và leo thang mà không cần bàn phím.
- **92.5** Rút gọn đường đi tới bản đồ, GPS, việc làm, điện thoại trong game, mua vé, hóa đơn và kho. Kiểm tra bàn phím ảo, cuộn, xác nhận chi tiền và tránh bấm lặp khi mạng chậm.
- **92.6** Thêm hướng dẫn theo ngữ cảnh, hỗ trợ lái tùy chọn khi chơi tự do, giảm chuyển động và phản hồi chạm nếu máy hỗ trợ. Không tự thay luật sát hạch.
- **92.7** Tối ưu tải đầu, mật độ điểm ảnh, bóng, NPC, hiệu ứng, pin và nhiệt. Xử lý mất ngữ cảnh đồ họa, chuyển nền, gián đoạn mạng và tiếp tục chuyến mà không mất giao dịch.
- **92.8** Chạy hành trình chỉ dùng cảm ứng từ lúc chưa có xe, đạp xe, làm ca, bắt xe, mua hàng, về nhà và lên tầng. Kiểm tra riêng trường hợp xoay máy giữa chuyến. Chốt mô phỏng độc lập với đo thiết bị thật khi có máy.

## Phase 93 · Shader, vật liệu và hậu kỳ theo thiết bị

[Đợt 8 · 23/12/2026](docs/ra-soat-master-plan-2026-12-23.md#dot-8) đã triển khai cục bộ và thử tải Phase 82 trên PGlite. Chrome máy tính và mô phỏng cảm ứng đã đo. Chưa xác nhận trên điện thoại thật hay máy chủ sản xuất.

- **93.1** Ghi renderer, WebGL2, giới hạn GPU, extension, mức chất lượng và các bước hậu kỳ thực sự đang chạy. Chọn cảnh đối chiếu cố định từ 83–88, xe đạp và khu công nghiệp, cùng giờ, thời tiết và góc máy.
- **93.2** Đánh giá shader hiện có cho mặt đường, nước, cây, mưa và đèn. So chi phí từng hiệu ứng khi bật và tắt, kiểm tra không áp dụng hai lần bloom, chuyển màu hoặc khử răng cưa.
- **93.3** Thử vật liệu có độ nhám, pháp tuyến, bề mặt sơn, kim loại, kính, cao su, nền ướt và vệt sử dụng. Ưu tiên chi tiết nhìn thấy gần camera. Kiểm tra màu da và quần áo dưới nhiều nguồn sáng.
- **93.4** Thử bóng tiếp xúc, ánh sáng gián tiếp giả lập và phản chiếu có giới hạn. So sánh cách làm nhẹ với hiệu ứng không gian màn hình trên máy mạnh. Loại phương án gây nhấp nháy hoặc bóng xuyên vật.
- **93.5** Cân sáng, màu, bloom, sương theo chiều sâu và khử răng cưa. Chỉ thử xóa phông ở chế độ chụp ảnh. Giữ biển báo, đèn tín hiệu, gương, chữ và HUD dễ đọc cả ban đêm.
- **93.6** Lập cấu hình tiết kiệm, thường và cao theo khả năng máy, có đường lui khi thiếu extension. Tái sử dụng bộ đệm, giải phóng khi đổi vùng và tránh biên dịch shader giữa lúc lái.
- **93.7** So trước và sau bằng thời gian khung hình P95, FPS, RAM, thời gian tải và chất lượng quan sát. Mục tiêu ban đầu là 30 FPS trên cấu hình di động tiết kiệm và 60 FPS trên máy tính tham chiếu. Chỉ giữ hiệu ứng đạt ngân sách trên từng cấu hình. Ghi kết quả trong Markdown.

<a id="dot-11-20"></a>

## Kế hoạch đợt 11–20 · Tự lái, nâng cấp hình ảnh và bản đồ Việt Nam

Ngày 23/12/2026 · **Đã triển khai Phase 94 và thử nghiệm Phase 95 cục bộ. Đã thử kho GLB Phase 96. Phase 97–109 đang thử từng phần, chưa chốt phát hành.** Mỗi lần làm trọn một đợt rồi báo kết quả và dừng. Khi bắt đầu một đợt, đối chiếu hiện trạng, giữ dữ liệu người chơi và tách rõ phần đã chạy trên Chrome, phần mô phỏng cảm ứng và phần còn chờ máy thật.

| Đợt | Phase | Kết quả cần nhìn thấy trước khi chốt |
|---|---|---|
| 11 | 94 | Theo xe chậm, vượt có xi nhan, nhập lại làn an toàn |
| 12 | 95 | [Đã so bốn cấu hình tại Hồ Sen trên Chrome](TIEN-DO.md#dot-12). Giữ GLB và HDRI ở chế độ thử |
| 13 | 96–97 | [Đã thử kho GLB và Lan tại Hồ Sen](TIEN-DO.md#dot-13). Đang thử Phase 97 về chuyển động người chơi và NPC |
| 14 | 98–99 | Ánh sáng, vật liệu, bảng chỉnh nhanh, xe cộ, phố xá và giao diện lái xe theo mẫu bên phải |
| 15 | 100–101 | Bản đồ theo mẫu bên trái có Hoàng Sa, Trường Sa, GPS và đường 3D liên thông |
| 16 | 102–103 | Du lịch Ninh Bình và Hạ Long, có thuyền và hang động |
| 17 | 104–105 | Lái xe qua bốn đèo, đi bộ lên điểm ngắm cảnh và leo núi |
| 18 | 106 | Cầu nổi tiếng và cảnh ven sông từ Bắc vào Nam |
| 19 | 107–108 | Di sản miền Trung, cao nguyên, biển đảo và miền Tây |
| 20 | 109 | Chơi xuyên Việt, đối chiếu hai giao diện, tổng kiểm thử và đóng gói |

**Quy ước nghiệm thu.** Ghi phiên bản, vị trí, giờ, thời tiết, cấu hình, số liệu trước và sau vào TIEN-DO.md. Kiểm tra Chrome tại [localhost:5173](http://localhost:5173/) và chạy bản build khi đo tốc độ tải. Mỗi đợt có commit message gợi ý. Chỉ giữ tài nguyên dùng khi chơi, nguồn và ghi công cần thiết, dọn ảnh, video và bản xuất trung gian sau khi đối chiếu. Chưa đưa dịch vụ trả phí hay tài nguyên cần đăng nhập vào diện bắt buộc.

## Phase 94 · Đợt 11 · Tự lái vượt xe chạy chậm

23/12/2026 · Đã triển khai cục bộ cho GPS một người, từ làn ngoài sang làn ô tô bên trái cùng chiều trên đoạn đường chính đủ rộng. Chưa hỗ trợ vượt bằng làn đối diện hoặc xe kéo sơ mi rơ moóc. Phạm vi nhận biết biển cấm phụ thuộc dữ liệu tuyến. Xem [kết quả kiểm tra](TIEN-DO.md#dot-11).

- **94.1** Phân biệt xe chạy chậm cùng làn với xe đỗ, người đi bộ, hàng xe chờ đèn, xe nhường đường và xe đang rẽ. Dùng tốc độ tương đối trong nhiều khung hình, giữ khoảng cách trong lúc xác nhận.
- **94.2** Ước lượng thời gian vượt cả chiều dài hai xe và khoảng trống để quay lại. Chỉ vượt khi có lợi trong giới hạn tốc độ, xét tải, mưa, độ dốc và tầm nhìn.
- **94.3** Tìm làn cùng chiều được phép vượt, ưu tiên bên trái. Loại làn xe máy, làn ngược chiều, đoạn cấm vượt, giao lộ, cầu hẹp, đường sắt, đỉnh dốc và cua khuất. Không dùng khoảng trống trên vỉa hè.
- **94.4** Kiểm tra gương, điểm mù, xe phía sau đang tới nhanh và xe cắt ngang. Bật xi nhan trước khi dịch ngang, kiểm tra lại ngay trước lúc chuyển làn. Giữ số tiến nếu phải chờ.
- **94.5** Bám theo vị trí thay đổi của xe chậm trong khi vượt. Chờ đuôi xe mình qua đầu xe kia đủ xa, kiểm tra khe nhập làn, bật xi nhan ngược lại rồi trở về và tắt đèn.
- **94.6** Nếu xe trước tăng tốc hoặc có xe chen vào, hủy khi còn ở làn cũ hoặc giữ làn an toàn đang chạy. Không ép nhập, không đảo làn liên tục. Nhường quyền ngay khi người chơi can thiệp.
- **94.7** Thử Chrome với xe con, xe khách và xe tải đang chuyển động. Ghi thứ tự xi nhan, khoảng cách nhỏ nhất, tốc độ, va chạm, vé phạt và trạng thái GPS. Thử cả không vượt, hủy giữa chừng, làn về bị chiếm, đèn đỏ và tiếp quản. Đạt khi vượt xong về đúng làn hoặc tiếp tục bám an toàn, không tự cài P.

## Phase 95 · Đợt 12 · Cảnh mẫu một nhân vật và một HDRI

**23/12/2026** · [Kết quả thử và số đo](TIEN-DO.md#dot-12). Dùng hai GLB đã xuất sẵn từ Blender trong kho Three.js, ghép hoạt ảnh giữa hai bộ xương Mixamo bằng mã ngoại tuyến. Chưa thử xuất FBX trực tiếp qua tài khoản Adobe và Blender. Trước khi phát hành cần xác nhận quyền phân phối từng mẫu và thử quy trình nhập ở Phase 96.

- **95.1** Chọn lối đi cạnh ghế Hồ Sen. Khóa camera, góc nhìn, thời tiết và mật độ NPC. Ghi mốc hiện tại khi đứng gần, đi xa, xoay máy dọc và ngang. Tận dụng [mẫu GLB hiện có](src/sen-bench.jsx).
- **95.2** Chọn một nhân vật có quyền sử dụng và một bộ động tác từ [Mixamo](https://helpx.adobe.com/creative-cloud/help/mixamo-rigging-animation.html). Kiểm tra quyền nhúng tài nguyên vào game web. Nếu cần đăng nhập, ghi rõ bước còn chờ và dùng mẫu có giấy phép phù hợp để kiểm tra đường nạp.
- **95.3** Nhập FBX nếu nguồn xuất FBX, ghép khung xương và hoạt ảnh trong Blender, chỉnh mét, trục, bàn chân và điểm gốc rồi xuất GLB. Không giả định Mixamo cung cấp sẵn GLB.
- **95.4** Chọn một HDRI ngoài trời CC0 từ [Poly Haven](https://polyhaven.com/hdris), thử bản 1K. Dùng cho ánh sáng và phản xạ, giữ bầu trời động, kiểm tra hướng nắng và màu da.
- **95.5** Thay hình hiển thị của một nhân vật trong cảnh mẫu. Giữ điều khiển, va chạm, camera và hồ sơ. So riêng bốn tổ hợp cũ, chỉ đổi người, chỉ đổi ánh sáng và đổi cả hai.
- **95.6** Kiểm tra đứng, đi, chạy, nhảy, bóng chân, tỷ lệ với ghế, cửa và xe. So tải đầu, FPS, P95, RAM, số lệnh vẽ. Cho xem ảnh so sánh cùng góc trước khi quyết định nhân rộng.

## Phase 96 · Đợt 13 · Kho mô hình GLB và quy trình Blender

**23/12/2026** · [Kho GLB, nguồn và cách xuất](docs/kho-glb.md). Đã thử cục bộ Lan mặc áo dài qua Blender 4.3.2 và Meshopt trên Chrome. Mới thay hình hiển thị trong cảnh thử. Lan dùng sáu điểm xoay. Phần kiểm tra biến dạng xương chờ gắn xương ở Phase 97.

- **96.1** Kiểm kê người, xe, cây, đồ đường phố và công trình theo khoảng cách nhìn và số lần tái sử dụng. Ưu tiên vật thể gần camera, giữ hình học đơn giản cho va chạm và cảnh xa.
- **96.2** Tìm mẫu ở [Kenney](https://kenney.nl/assets), [Quaternius](https://quaternius.com/), [Poly Pizza](https://poly.pizza/) và [Sketchfab](https://sketchfab.com/). Ghi URL, tác giả, giấy phép từng mẫu, điều kiện chỉnh sửa, phân phối và ghi công. Loại mẫu không rõ quyền.
- **96.3** Với chi tiết đặc trưng Việt Nam còn thiếu, cân nhắc Meshy hoặc Tripo3D khi được phép dùng đầu vào và đầu ra. Chỉnh lưới, UV, tỷ lệ, vật liệu và chi tiết sai bằng Blender.
- **96.4** Quy ước một đơn vị bằng một mét, thống nhất hướng tiến, tâm bánh, cửa, ghế và điểm đặt chân. Kiểm tra bằng thước chuẩn, khung cửa, người và xe đặt cạnh nhau.
- **96.5** So bản gốc với [glTF Transform Draco](https://gltf-transform.dev/modules/functions/functions/draco) và Meshopt. Xử lý texture riêng bằng KTX2 hoặc định dạng phù hợp. Kiểm tra thời gian giải mã, bộ nhớ GPU, lỗi xương và chất lượng ảnh trước khi chọn.
- **96.6** Tạo mức chi tiết gần, vừa, xa. Chia sẻ hình học và vật liệu, tải khi cần, hủy tải khi đổi vùng, có mẫu dự phòng khi mất mạng. Không đưa tệp Blender và nhiều bản GLB trùng nhau vào gói phát hành.

[Báo cáo phạm vi Phase 97–109](docs/vietnam-atlas.md) · 23/12/2026. Các mục dưới đây là mục tiêu nghiệm thu. Điểm đã có trong sơ đồ không đồng nghĩa với việc đã dựng xong công trình hoặc hoạt động online.

**Lượt nâng cấp ngày 23/12/2026** · [Kết quả và phần còn mở](TIEN-DO.md#dot-13-20). Đã thử lại 21 chặng với ba hồ sơ khách riêng, HUD và ánh sáng mới, album theo điểm đến và lưu trú bằng điểm mô phỏng. Cần đối chiếu bản đồ đường thực, mô hình riêng, giao dịch máy chủ, thiết bị thật trước khi nghiệm thu.

## Phase 97 · Đợt 13 · Người chơi và NPC có chuyển động

- **97.1** Đối chiếu Phase 84. Chuẩn hóa tên xương, dáng nghỉ, chiều cao, vị trí mắt và tay. Chuyển động tác đứng, đi, chạy, nhảy sang cùng bộ xương.
- **97.2** Trộn hoạt ảnh theo vận tốc, xoay người, phanh bước và tiếp đất. Tránh trượt chân, giật khi đổi động tác hoặc cộng quãng đường hai lần.
- **97.3** Làm chuyển động ngồi, nằm, đứng dậy, lên xuống xe, đạp xe, chèo thuyền, bơi, leo bậc và chụp ảnh. Kiểm tra chân trên dốc, đầu dưới trần taxi, tay trên vô lăng và mái chèo.
- **97.4** Giữ ngoại hình, trang phục, phụ kiện và hồ sơ cũ. Tạo biến thể khuôn mặt, tóc, dáng đi, ánh mắt, chớp mắt và cử chỉ phù hợp bối cảnh.
- **97.5** Thay dần NPC ở phố, chợ, trường, giáo xứ, nhà ga và bến tàu. Giảm tần suất cập nhật xương ở xa, thử đám đông và người chơi online không dùng chung trạng thái hoạt ảnh.

## Phase 98 · Đợt 14 · Ánh sáng, PBR, hậu kỳ và công cụ chỉnh cảnh

- **98.1** Tiếp tục dùng React Three Fiber hiện có. Đánh giá @react-three/drei cho useGLTF, Environment và ContactShadows trên cùng renderer. So với bóng tiếp xúc và hậu kỳ Phase 93, tránh vẽ hiệu ứng hai lần.
- **98.2** Phối HDRI với nắng, đèn phố, sương và chu kỳ bốn mùa. Chuyển từ ngoài trời vào xe, hang động, nhà thờ và phòng kín mà không đổi sáng đột ngột.
- **98.3** Chuẩn hóa màu, normal, roughness, metalness và phản xạ cho da, vải, kính, sơn xe, gỗ, đá và đường ướt. Tập trung bóng mềm dưới người và xe gần camera.
- **98.4** Thử EffectComposer với Bloom chọn lọc, Vignette nhẹ và khử răng cưa. Bảo đảm nhìn rõ đèn giao thông, gương, biển báo và chữ trong mưa đêm. Tắt từng hiệu ứng độc lập.
- **98.5** Chọn Leva hoặc lil-gui cho bảng phát triển. Kéo chỉnh hướng nắng, phơi sáng, màu, độ nhám, bóng, sương và hậu kỳ. Có khôi phục mặc định, lưu và so cấu hình. Loại giao diện chỉnh khỏi bản chơi thường.
- **98.6** So cùng cảnh bằng ba mức tiết kiệm, tiêu chuẩn, cao. Chốt theo chất lượng thực tế, khung chậm và bộ nhớ, có đường lui khi máy yếu.

## Phase 99 · Đợt 14 · Xe, phố, cảnh quan và giao diện lái xe

- **99.1** Làm mẫu xe đạp, xe máy, ô tô, xe khách và thuyền. Đồng bộ bánh, tay lái, cửa, đèn, ghế và camera với mô phỏng hiện có.
- **99.2** Tạo bộ nhà phố, mái ngói, biển hiệu tiếng Việt, hàng quán, ngõ, dây điện, vỉa hè và bến nước. Phân biệt kiến trúc theo vùng.
- **99.3** Nâng cấp cây, lúa, hoa, đá vôi, bờ sông, sóng và thác. Giữ gió, lá theo mùa, mưa và vùng che của Phase 86–88.
- **99.4** Thử một tuyến phố, một khu dân cư và một bến thuyền trước khi mở rộng. Kiểm tra GPS, đi bộ, va chạm, nội thất và cảnh đêm.
- **99.5** Mẫu bên phải là màn lái toàn khung. Camera sau xe hơi cao, xe giữa phần dưới, thấy mặt đường, chân trời và cảnh hai bên. Chỉnh khoảng cách theo xe con, xe tải, xe máy và tỷ lệ màn hình.
- **99.6** Thẻ GPS trên trái xanh đậm trong mờ, bo góc, mũi tên và cự ly vàng, tên đích trắng. Thử “800 m · Ninh Bình”, tên dài và khi chưa đặt GPS.
- **99.7** Bản đồ tròn dưới trái viền vàng, đường nhánh, hướng Bắc, mũi tên xe xanh ngọc và tuyến vàng. Chạm để mở bản đồ lớn, đóng lại giữ chuyến.
- **99.8** Đồng hồ tốc độ bán nguyệt dưới phải, cung xanh ngọc, số trắng lớn, đơn vị km/h. Giữ số xe, xi nhan, cảnh báo và trạng thái tự lái dễ thấy.
- **99.9** Vệt vàng phát sáng và mũi tên bám mặt đường GPS. Cho tắt hoặc giảm sáng. Không xuyên cầu, nổi trên nóc hầm hay che vạch dừng.
- **99.10** Bố trí nút cảm ứng tránh đồng hồ, bản đồ và vùng khuyết màn hình. Thử xoay máy khi lái, ban đêm, mưa và tiếp quản GPS.

## Phase 100 · Đợt 15 · Bản đồ Việt Nam

**Điều kiện nghiệm thu bổ sung ngày 23/12/2026**. Mỗi đường ô tô cần lối đi tiếp hoặc vòng quay đầu. Kiểm tra cả đồ thị GPS và đường xe chạy thực tế. Nhà dân cần khác nhau về mái, số tầng, cửa và nội thất. Cổng mở được, sân thông tới cửa, người chơi đi vào và ra bằng cùng đường. Duy trì lối đi ở các mức đồ họa. [Phạm vi đã thử](docs/vietnam-atlas.md).

- **100.1** Mở rộng tuyến thu gọn [Phase 81](docs/phase-81/README.md) thành một bản đồ thu phóng liên tục từ phố đến toàn quốc. Dùng chung vị trí, đường phố, điểm GPS và lớp hành trình. Ghi rõ khu nào đã chơi được, khu nào mới có trên bản đồ.
- **100.2** Chọn nguồn địa hình, đường, sông, bờ biển, biên giới và hải đảo có quyền dùng. Đối chiếu nguồn bản đồ chính thức của Việt Nam, kiểm tra tên và vị trí Hoàng Sa, Trường Sa. Nếu dùng [OpenStreetMap](https://www.openstreetmap.org/copyright), theo dõi nghĩa vụ dữ liệu và ghi công. Không lấy ảnh nền bản đồ thương mại làm tài nguyên game.
- **100.3** Tạo lớp địa hình chữ S, các đảo, thành phố, quốc lộ, đường sắt, sông, cảng và sân bay. Chuẩn hóa chuyển đổi tọa độ sang mét, tách cự ly thực và cự ly rút gọn.
- **100.4** Tìm tên có hoặc không dấu, lọc trải nghiệm và phương tiện, thu phóng, chọn điểm đến, lưu yêu thích, đánh dấu nơi từng đến. Định vị khu khởi đầu tại Bắc Ninh. Ghi rõ các tên dịch vụ hư cấu. Hiển thị các đảo nhỏ theo mức thu phóng.
- **100.5** Thử lập chuyến Hà Nội – Ninh Bình – Hạ Long và hành trình Bắc – Trung – Nam, hiển thị thời gian, giá vé, chặng đi bộ và điểm chuyển phương tiện.
- **100.6** Mẫu bên trái là mức thu phóng toàn quốc của cùng bản đồ. Địa hình Việt Nam chữ S màu xanh trên nền biển xanh đậm, đường màu kem, tên địa điểm và nút phóng thu. Không chia đôi màn hình thường trực.
- **100.7** Vẽ hai cụm đảo riêng và ghi đầy đủ “Quần đảo Hoàng Sa”, “Quần đảo Trường Sa” ngay ở khung toàn quốc. Nhãn xanh đậm viền vàng, chữ sáng và đường dẫn đến từng cụm. Đặt theo nguồn đã đối chiếu ở 100.2, không suy tọa độ từ ảnh mẫu.
- **100.8** Hai nhãn dễ đọc trên màn hình nhỏ, không đè bờ biển, nút hay tên thành phố. Điểm neo theo tọa độ khi kéo, phóng thu và xoay máy. Nút toàn quốc bao trọn đất liền và các quần đảo.
- **100.9** Điểm đầu xanh ngọc, đích cờ vàng, tuyến vàng và nút “Bắt đầu”. Hiện quãng đường, thời gian và loại đường. Phân biệt nơi có thể lái tới với chặng đổi phương tiện.

## Phase 101 · Đợt 15 · Tải vùng và kết nối hành trình

**23/12/2026** · Đã thử nối tự động các chặng cùng phương tiện trên mạng du lịch, giữ canvas, tốc độ và tải cảnh kế tiếp. Trên Chrome, tuyến Hà Nội → Ninh Bình → Hải Phòng → Hạ Long đi qua hai ranh giới. Còn kết nối trực tiếp mô phỏng đường phố với thế giới liên tỉnh, kiểm tra ngoại tuyến và hiệu năng thiết bị. [Chi tiết nhà và nối chặng](docs/vietnam-atlas.md).

- **101.1** Chia địa hình thành ô, nạp trước theo tốc độ, hướng camera và tuyến GPS. Giữ cảnh xa nhẹ, chuyển gốc tọa độ khi đi xa và bay cao.
- **101.2** Ghép địa hình, cầu, đường hầm, sông và mặt nước ở ranh giới. Ngăn xe rơi khỏi mặt đường, tàu xuyên cầu hoặc camera giật khi thay vùng.
- **101.3** Giữ thời gian, thời tiết, người đồng hành, phương tiện, vé, hành lý, chỗ đỗ và công việc qua mỗi lần chuyển. Khôi phục sau tải lại hoặc mất mạng.
- **101.4** Đo đi và về nhiều lần. Kiểm tra giải phóng mô hình, texture, âm thanh và bộ nhớ. Thử dừng tải giữa chừng và chơi vùng đã lưu ngoại tuyến.
- **101.5** Bản đồ toàn quốc, bản đồ tròn, vệt dẫn đường và tự lái dùng chung mạng đường có hướng, mã đoạn và quyền lưu thông. Tách cao tốc, quốc lộ, đường địa phương, cầu vượt và hầm. Chỉ cho rẽ ở nút giao thực sự kết nối.
- **101.6** Thử Hà Nội – Ninh Bình, đi sai lối, gặp đường đóng và qua ranh giới vùng. Tính lại từ vị trí xe, đồng bộ cự ly và lệnh rẽ, không vẽ đường ô tô cắt biển.

## Phase 102 · Đợt 16 · Ninh Bình

- **102.1** Dựng bản mẫu địa hình núi đá vôi, đồng lúa, thung nước, làng và đường vào bến. Đối chiếu [tuyến thuyền Ninh Bình](https://vietnam.travel/things-to-do/guide-boat-tours-ninh-binh/).
- **102.2** Tràng An có mua vé, xếp hàng, áo phao, chọn thuyền, người chèo và khách cùng chuyến. Làm một vòng qua hang tối, hang sáng, đền và bến quay lại.
- **102.3** Đồng bộ mái chèo, gợn nước, tiếng vọng, ánh sáng cửa hang, cúi đầu và camera dưới trần thấp. Có chế độ ngắm cảnh và chụp ảnh.
- **102.4** Bái Đính là chặng tham quan riêng bằng đường bộ, xe điện và đi bộ. Dựng cổng, hành lang, sân, bậc và bảo tháp. Không ghép chùa vào tuyến đi thuyền xuyên hang.
- **102.5** Mở Tam Cốc – Bích Động, Hang Múa và Hoa Lư. Thử đổi từ xe sang thuyền, leo điểm ngắm cảnh, tìm lại xe và ngủ qua đêm.

## Phase 103 · Đợt 16 · Hạ Long và Cát Bà

- **103.1** Dựng bờ Bãi Cháy, bến Tuần Châu, đảo đá nhiều lớp và đường chân trời. Nhận dạng từng cụm núi bằng hình dáng riêng. Tham khảo [du lịch vịnh Hạ Long](https://vietnam.travel/things-to-do/what-to-do-in-ha-long-bay/).
- **103.2** Mở chuyến tàu ngày và nghỉ đêm, ngắm hòn Trống Mái, tham quan hang Sửng Sốt và lên đảo Ti Tốp. Có boong tàu, phòng nghỉ và hẹn giờ tập trung.
- **103.3** Làm tuyến kayak ở khu vực được chọn, chuyển tàu nhỏ, sóng sau đuôi tàu và cảnh hoàng hôn. Bổ sung hành trình kết nối Cát Bà – vịnh Lan Hạ.
- **103.4** Thử sương, mưa, đổi lịch, camera sát vách đá, nhiều tàu cùng bến, quay lại cảng đúng tàu và khôi phục giữa hành trình.

## Phase 104 · Đợt 17 · Tứ đại đỉnh đèo

- **104.1** Lập bốn tuyến riêng theo [Cục Du lịch Quốc gia Việt Nam](https://vietnamtourism.vn/index.php/news/items/15513). Mỗi tuyến có mặt cắt cao độ, khúc cua nhận diện, điểm nghỉ và vị trí chụp ảnh.
- **104.2** Ô Quy Hồ với mây tràn qua sống núi, thung lũng và điểm dừng săn mây.
- **104.3** Khau Phạ với ruộng bậc thang, mùa nước đổ, mùa lúa chín và góc nhìn xuống thung lũng.
- **104.4** Pha Đin với dốc dài, cua liên tiếp, bản làng và điểm nghỉ trên đỉnh.
- **104.5** Mã Pí Lèng với vách đá, hẻm Tu Sản và sông Nho Quế. Nối đường xuống bến và trải nghiệm thuyền ngắm hẻm vực.
- **104.6** Thử lên xuống đèo bằng xe máy, ô tô, xe khách. Kiểm tra tải trọng, phanh, hộ lan, xe ngược chiều, sương và tự lái không vượt ở cua khuất.

## Phase 105 · Đợt 17 · Leo núi và đường mòn

- **105.1** Tách đường xe chạy và lối đi bộ từ bãi đỗ lên điểm nhìn. Thêm bậc đá, đường đất, cầu gỗ, mốc đường và biển chỉ dẫn.
- **105.2** Tạo chuyến leo Fansipan và lựa chọn cáp treo trong game, thêm đường đi bộ ở Sa Pa và Mù Cang Chải. Dùng lịch trình mô phỏng, tránh ngụ ý mọi điểm ngoài đời đều cho phép leo tự do.
- **105.3** Mô phỏng sức bền, tiếp nước, nghỉ, trượt chân, hướng dẫn viên và hỗ trợ quay về. Camera tránh vách đá, bàn chân bám dốc và có điểm lưu giữa chặng.
- **105.4** Album bốn đèo và đỉnh núi, dấu mốc độ cao, hành trình nhóm, gọi xe về và kiểm tra không mắc kẹt khi rời đoàn.

## Phase 106 · Đợt 18 · Những cây cầu nổi tiếng

- **106.1** Lập hồ sơ ảnh ngày đêm, hình dáng nhịp, trụ, dây, mặt cầu, lối lên xuống và phương tiện được đi qua. Tạo đường vòng GPS cho xe không phù hợp.
- **106.2** Hà Nội có [Long Biên](https://vietnam.travel/things-to-do/3-walking-tours-ha-noi/), Nhật Tân và Thê Húc. Tách đường sắt, làn được phép lưu thông và cầu đi bộ.
- **106.3** Quảng Ninh có Bãi Cháy. Huế có Trường Tiền và thuyền trên sông Hương. Kiểm tra tĩnh không, phản chiếu và điểm chụp từ hai bờ.
- **106.4** [Đà Nẵng](https://vietnam.travel/things-to-do/must-do-da-nang-an-insider-list/) có cầu Rồng, cầu sông Hàn, Thuận Phước và cầu Vàng. Tạo cảnh trình diễn theo lịch game, cầu quay theo phiên và lối đi bộ trên núi.
- **106.5** Hội An có Chùa Cầu. Miền Nam có cầu Ba Son, Mỹ Thuận, Cần Thơ và Rạch Miễu. Phân biệt từng kết cấu, đèn đêm và cảnh tàu thuyền bên dưới.
- **106.6** Chạy thử đường bộ, đi bộ, đường sắt và đường thủy phù hợp từng cầu. Khi cầu đóng, xe xếp hàng hoặc đi vòng. Khi mở lại, không để GPS kẹt.

## Phase 107 · Đợt 19 · Di sản, phố cổ và miền Trung

- **107.1** Hà Nội có Hồ Gươm, phố cổ, Văn Miếu và hồ Tây. Thử tour đi bộ, xe đạp và xe buýt ngắm phố.
- **107.2** Mở [Phong Nha](https://vietnam.travel/things-to-do/cave-country-phong-nha/) với thuyền sông Son, hang nước, lối đi bộ và ánh sáng thạch nhũ.
- **107.3** [Huế](https://vietnam.travel/place-to-go/north-central-coast/hue/) có Đại Nội, chùa Thiên Mụ và thuyền sông Hương. Bổ sung đèo Hải Vân, bán đảo Sơn Trà và Ngũ Hành Sơn.
- **107.4** Hội An có phố đèn lồng, sông Hoài, thuyền đêm và làng nghề. Nối Mỹ Sơn, kiểm tra riêng khu vực đi bộ và bảo tồn cảnh quan.
- **107.5** Bổ sung bờ biển Quy Nhơn, Gành Đá Đĩa, Nha Trang và đồi cát Mũi Né. Thử hành trình tàu hỏa ven biển rồi đổi sang xe địa phương.

## Phase 108 · Đợt 19 · Cao nguyên, Nam Bộ và biển đảo

- **108.1** Đà Lạt có hồ Xuân Hương, đồi thông, ga cổ và đường đèo. Tây Nguyên có đồi cà phê, hồ Lắk và thác Dray Nur.
- **108.2** TP.HCM có bến Bạch Đằng, chợ Bến Thành, phố Nguyễn Huệ, buýt sông và cảnh đêm bên sông Sài Gòn.
- **108.3** Cần Thơ có bến Ninh Kiều và chợ nổi Cái Răng buổi sớm. Nối vườn trái cây, đò ngang và rừng tràm Trà Sư. Tham khảo [đời sống miền Tây](https://vietnam.travel/things-to-do/dining-mekong-delta/).
- **108.4** Mở Đất Mũi, rừng ngập mặn, Phú Quốc và Côn Đảo theo từng vùng tải riêng. Chọn tàu hoặc máy bay và kết nối lưu trú, lặn ngắm biển trong khu vực cho phép.
- **108.5** Mỗi cụm có ít nhất một hoạt động riêng, một lộ trình GPS đi và về, một góc ảnh nhận diện và một ca thử ngày đêm. Ghi rõ điểm chỉ có cảnh nền.

## Phase 109 · Đợt 20 · Nghiệm thu hành trình xuyên Việt

- **109.1** Thử ba hành trình từ hồ sơ khách mới. Tuyến miền Bắc đi thuyền và thăm chùa, tuyến núi lái đèo rồi đi bộ, tuyến xuyên Việt đổi tàu hỏa, xe, tàu biển và máy bay.
- **109.2** Kiểm tra hướng dẫn viên, vé, hóa đơn, đặt phòng, hoàn tiền, lưu ảnh theo vùng, tiếp tục giữa chuyến và nhóm online khi người lái rời đi.
- **109.3** Đối chiếu ảnh nguồn với cảnh ngày đêm. Kiểm tra tỷ lệ người, xe, cây, cầu, nhà, hướng ánh sáng, chuyển động và vật liệu trên máy tính và màn hình cảm ứng.
- **109.4** Đo tải lần đầu và lần sau, thời gian đổi vùng, FPS, P95, khung chậm nhất, heap JS, RSS và dung lượng tải thực. So cùng điều kiện với Phase 95 và đợt 10. Đánh dấu riêng khi chưa có máy thật.
- **109.5** Kiểm kê giấy phép, tệp thừa, bộ nhớ sau nhiều vòng, đường dẫn và khả năng quay lui. Báo cáo từng địa điểm đã chơi được, còn thiếu hoặc chờ tài nguyên. Chỉ đề xuất phát hành sau khi kiểm tra dữ liệu cũ và bản build.
- **109.6** Đối chiếu hai mẫu trên tuyến Hà Nội – Ninh Bình ở máy tính và điện thoại ngang, dọc. Kiểm tra khung toàn quốc có đủ hai tên quần đảo, điểm neo, tỷ lệ xe và vị trí từng thành phần khi lái.
- **109.7** Thử chọn tuyến, lái, đổi vùng, lạc đường, mở lại bản đồ và tiếp tục chuyến. Kiểm tra đường 3D khớp chỉ dẫn, không mất nhãn khi về toàn quốc, không che nút lái và đo chi phí vẽ giao diện.

<a id="dot-21-28"></a>

# Đợt 21–28 · Một thế giới Việt Nam · 24/12/2026

Mỗi đợt giữ nguyên tài khoản, tài sản và nghề nghiệp. Đối chiếu ảnh Chrome cùng vị trí và cùng giờ. Ghi rõ nơi đã lái thử, kết quả tự động và giới hạn trong TIEN-DO.md.

## Đợt 21 · Nền tảng thế giới chung

Đã triển khai ngày 24/12/2026. Từ khu trọ Bắc Ninh, xe chạy khoảng 1,49 km theo tỉ lệ game tới cửa ngõ Hà Nội trên đường phía tây. Chỉ hai mốc này có GPS liên tỉnh trong bản đồ toàn quốc. Đã thử với Xforce trong hồ sơ khách, lưu cục bộ trên cùng trình duyệt. Dựng lại toàn thành phố và đồng bộ máy chủ nằm ở các đợt sau.

- **110.1** Kiểm kê hai vòng mô phỏng, nguồn xe, đồng hồ, thời tiết và GPS. **110.2** Đưa lựa chọn điểm đến về phiên chơi chính, bỏ cửa sổ lái riêng. **110.3** M chỉ mở và đóng bản đồ. Chỉ cho bắt đầu hành trình đã nối với đường đi được.
- **111.1** Chuẩn hóa phép chiếu hai chiều và mốc thành phố theo tỉ lệ game. **111.2** Nối đường Bắc Ninh – Hà Nội vào mạng đường vật lý, có đường về, nhà, cây và nhận diện địa phương. **111.3** Lưu vị trí theo hồ sơ và xe, kiểm tra dữ liệu lỗi, tránh ghi đè nhiệm vụ. **111.4** Lái trên Chrome, đo sai số khi mở M, đóng M và tải lại tại giữa tuyến và ở đích. Kiểm tra cùng xe và không tạo canvas hành trình.

## Đợt 22 · Đồ họa và giao diện

Đã triển khai Phase 112–113 ngày 24/12/2026. Đã kiểm tra trên Chrome WebGL2 với Xforce, màn hình máy tính và kích thước điện thoại mô phỏng có vùng khuyết. Xem số đo và phạm vi tại TIEN-DO.md. Đo trên thiết bị thật thuộc đợt 28.

- **112.1** Đo chi phí dựng cảnh mẫu ở ba mức đồ họa. **112.2** Dùng chung HDRI, ánh sáng ngày đêm, mây, vật liệu PBR và bóng. **112.3** Kiểm tra phản xạ mưa, tông màu và hậu kỳ trên WebGL2.
- **113.1** Cân camera theo chiều dài xe và tỉ lệ màn hình. **113.2** Đồng nhất chỉ đường, bản đồ nhỏ, đồng hồ và điều khiển chạm. **113.3** Thử dọc, ngang, màn hình khuyết, không che xe và biển báo.

## Đợt 23 · Đường phố và nhà ở

Đã triển khai Phase 114–115 ngày 24/12/2026. Dùng chung vật liệu đường, cây theo vùng và sáu mẫu nhà GLB. Đoạn cửa ngõ Hà Nội có vỉa hè thay lan can và lối hạ thấp. Đã thử hành trình đi bộ vào nhà, lên tầng hai rồi trở lại đường trên Chrome. Quyền thuê và sở hữu được kiểm tra bằng bộ test cục bộ.

- **114.1** Dựng vật liệu nhựa đường, vạch, bó vỉa và lối qua đường. **114.2** Cây GLB theo vùng, gió và mùa. **114.3** Kiểm tra nút giao và va chạm dọc lề.
- **115.1** Chọn nhà theo vùng và lô, giữ kiểu sau tải lại. **115.2** Cổng, sân, cầu thang, phòng và nội thất. **115.3** Thử vào và rời nhà, quyền thuê, sở hữu và camera.

## Đợt 24 · Người và phương tiện

**24/12/2026** · Đã triển khai khung người và vật liệu dùng chung, bộ khung GLB và nội thất chi tiết trên Xforce. Giữ hệ thống vật lý, đèn, âm thanh và hư hỏng hiện có. Đã thử 60 NPC trên Chrome và 5 loại xe qua ranh giới phía tây bằng kiểm thử tự động. Còn mở rộng chi tiết buồng lái theo mẫu xe và lái thử từng loại qua ranh giới trên Chrome.

- **116.1** Chuẩn hóa xương và tỉ lệ nhân vật. **116.2** Khớp chân với địa hình, tay với vô lăng và tư thế ngồi. **116.3** Kiểm tra NPC đông và chuyển mức chi tiết.
- **117.1** Chuẩn hóa GLB, kính, sơn và khoang lái. **117.2** Dùng chung vật lý, đèn, âm thanh và hư hỏng. **117.3** Thử xe đạp, xe máy, ô tô, xe tải và xe khách qua ranh giới.

## Đợt 25 · Công trình và dịch vụ

**24/12/2026** · Đã triển khai GPS hai chặng trên bản đồ M, giờ hoạt động, cửa trượt, sảnh dân cư, chỉ dẫn quay lại xe và lối qua lan can. Hồ sơ thử có 40 điểm dịch vụ. Chrome đã thử chọn địa điểm, xuống xe, vào sảnh An Bình và tìm lại xe tại Vịnh Sao. Các giao dịch nhận ca, mua vé và giao nhận được kiểm tra bằng bộ kiểm thử tự động. Chưa đi trọn từng tuyến dịch vụ bằng tay trên Chrome.

- **118.1** Đưa trường, bệnh viện, giáo xứ và khu ở lên hệ tọa độ chung. **118.2** Nối cửa, nội thất, lịch NPC và điểm GPS. **118.3** Kiểm tra đi bộ và tiếp cận bằng xe.
- **119.1** Cập nhật nhà máy, trung tâm thương mại, khách sạn và khu vui chơi. **119.2** Kết nối ga, cảng và sân bay. **119.3** Thử nhận ca, mua vé, giao nhận và trở về xe.

## Đợt 26 · Mạng đường liên tỉnh

**24/12/2026** · Đã nối 25 mốc đường bộ trong thế giới một người với 28 trạm nghỉ có đường vòng. Bản đồ quốc gia xem trước đường GPS thực tế cho ô tô. Tự lái đã thử Hà Nội ↔ Đất Mũi bằng mô phỏng tắt xe nền. Vượt xe, đèn, rẽ sai và đường tránh có bài kiểm thử riêng. Chrome đã thử các mốc bằng cách đặt xe tại từng vùng. Chưa lái liên tục cả tuyến trên Chrome có giao thông. Phần cảnh quan chi tiết theo vùng chuyển sang đợt 27.

- **120.1** Nối tiếp các hành lang Bắc Bộ, miền Trung, Tây Nguyên và phía Nam. **120.2** Phân loại quốc lộ, cao tốc, đường đèo, hạn chế xe và trạm nghỉ. **120.3** Kiểm tra liên thông hai chiều, biển báo và điểm quay đầu.
- **121.1** GPS, bản đồ và tự lái dùng cùng đoạn đường. **121.2** Tính lại khi rẽ sai, ngập hoặc cấm đường. **121.3** Lái thử Bắc – Trung – Nam và chiều về, kiểm tra vượt xe và đèn tín hiệu.

## Đợt 27 · Cảnh quan Việt Nam
- **122.1** Núi đá vôi, hang động, ruộng bậc thang và bốn đỉnh đèo. **122.2** Dựng riêng cầu, di sản, đường bộ và đường mòn. **122.3** Thử ánh sáng, sương, va chạm và album theo địa điểm.
- **123.1** Biển, sông, thủy triều và mặt nước liền vùng. **123.2** Đảo ven bờ, Hoàng Sa và Trường Sa, ghi rõ điểm có tuyến. **123.3** Nối hành khách, bến, tàu và hành lý vào cùng phiên chơi.

**24/12/2026 · Đã triển khai theo cụm cảnh, còn phần nối vùng**
- 122 · Cảnh đặt trên đường chính tại 23 mốc, dùng cả mô hình GLB và hình học tạo theo địa hình. Có cầu vòm, cầu dây văng, mái chùa, cửa hang, ruộng tầng, lối đi bộ và ảnh có tên vùng. Các công trình mang tính minh họa. Còn chi tiết riêng cho từng đèo, nội cảnh hang và kiểm tra va chạm từng công trình.
- 123 · Bốn bến phục vụ ba điểm đảo. Mở bản đồ, chọn Cát Bà, Phú Quốc hoặc Côn Đảo, chọn GPS bến, đỗ xe và đi bộ xuống cầu tàu. Nhận vé, chọn 0–2 kiện rồi lên tàu. Xe ở bến gốc. Hoàng Sa và Trường Sa có nhãn trên bản đồ, chưa có chuyến.
- Mặt nước có sóng và triều theo đồng hồ chung trong mỗi cụm. Chuyến tàu chạy trên đoạn biển thu nhỏ, đi bộ được trên cầu bến đảo. Còn nối biển liên vùng, mở đất đảo và đồng bộ chuyến khi tải lại.

## Đợt 28 · Đồng bộ và nghiệm thu
- **124.1** Xác thực vị trí, phương tiện và quyền sở hữu trên máy chủ. **124.2** Chuyển vùng theo nhóm, đổi người lái, mất mạng và đăng nhập lại. **124.3** Kiểm tra tương thích hồ sơ cũ, chống nhân đôi tiền và tài sản.
- **125.1** Giới hạn bộ nhớ và giải phóng ô cảnh. **125.2** Đo FPS, P95, RAM và thời gian chuyển vùng trên Chrome và thiết bị thật có sẵn. **125.3** Chạy hồi quy, thử phục hồi bản lưu và ghi bằng chứng phát hành.

**24/12/2026 · Nghiệm thu cục bộ** · Xem số đo trong [TIEN-DO.md](TIEN-DO.md).
- 124 · Migration 0126 tách vị trí theo tài khoản và xe, đối chiếu quyền sở hữu, giới hạn vùng và phiên bản. Không cập nhật ví hoặc kho. Khi đổi mạng, phòng du lịch tự truy vấn lại phiên và vai trò. Đã thử trên PostgreSQL cục bộ. Còn kiểm tra đăng nhập lại, chuyển thiết bị và chuyển vùng bằng tài khoản thật sau khi chạy migration.
- 125 · Giới hạn 23 ô địa hình, ưu tiên tải gần camera, kiểm tra giải phóng cảnh qua hai vòng. Chrome máy tính 1280 × 720 đã thử lưu và tải lại. Còn đo điện thoại thật khi có thiết bị và chạy dài trên bản phát hành.

<a id="dot-29-35"></a>

# Đợt 29–35 · Hoàn thiện và nghiệm thu · 24/12/2026

Tiếp nối Phase 110–125. Mỗi đợt ghi kết quả, lỗi và giới hạn vào TIEN-DO.md. Tách riêng mô phỏng, Chrome chạy game, máy chủ thật và thiết bị thật. Khi so hình ảnh giữ cùng giờ, xe, thời tiết và góc nhìn.

## Đợt 29 · Thế giới và giao thông
- **126.1** Kiểm tra đồ thị 25 mốc, hai lối mỗi trạm, đường vòng, bề mặt và biển chỉ dẫn. **126.2** Tấp phải theo hướng đến, giữ làn qua nút giao và khởi hành trở lại. **126.3** Lái Hà Nội về Bắc Ninh, thử M và tải lại.
- **127.1** Bổ sung xăng, sạc, nghỉ, ăn uống và vệ sinh tại 28 trạm dọc đường. Nối GPS và kiểm tra tiếp cận. **127.2** Kiểm tra tự lái gặp xe chậm, chướng ngại, đèn, đường ngập và đường cấm. **127.3** Chạy liên tục Hà Nội – Đất Mũi – Hà Nội có giao thông, ghi số lần can thiệp, va chạm, năng lượng và độ lệch. Không đặt lại xe giữa hai chiều.

**24/12/2026 · Đã triển khai cục bộ.** Đã chạy hai chiều trên Chrome tăng tốc với giao thông thường. Xforce về Hà Nội không hư hỏng và gần hết nhiên liệu. Đã thử trạm nghỉ và kiểm tra 28 trạm bằng SQL cục bộ. Chờ chạy migration 0127 để thanh toán online. Xem [TIEN-DO.md](TIEN-DO.md) về điều kiện chạy và các hạng mục cần thử thêm.

## Đợt 30 · Đường phố, nhà và dịch vụ
- **128.1** Kiểm kê lô nhà theo vùng, phát hiện nhà nền và lề bị chắn. **128.2** Nối vỉa hè, lối qua đường, cổng, sân, cửa và cầu thang. **128.3** Đa dạng kiến trúc và nội thất theo lô, giữ kiểu sau tải lại. Thử camera, quyền mua và thuê bằng hai hồ sơ.
- **129.1** Rà 40 điểm dịch vụ từ bãi xe đến quầy và chiều về. **129.2** Bổ sung sảnh đi lại được, lịch NPC và lối ngoài giờ. **129.3** Thử nhận ca, nhận lương, vé, hành lý, giao nhận và tìm xe trên Chrome. Kiểm tra không thu hoặc trả tiền hai lần.

**24/12/2026 · Đã triển khai cục bộ.** Đã kiểm kê theo vùng, mở lối qua lan can, lát đường vào cổng và bổ sung biến thể nhà, thảm. Đã thử hai chiều ở 720 lô bản đồ gốc. Năm loại sảnh có cửa, quầy và nhân viên theo giờ. GPS lưu lối quay lại xe khi xuống ở điểm dịch vụ. Đã kiểm tra logic 40 điểm trên Chrome, riêng công viên dùng mạng đường nội khu. Nhà nền vẫn được thống kê riêng. Chi tiết và giới hạn thử nghiệm trong TIEN-DO.md.

## Đợt 31 · Đồ họa, nhân vật và xe
- **130.1** Đo GPU, bóng, mưa, phản xạ, hậu kỳ trên ba mức. **130.2** Cân ánh sáng, camera, HUD và vùng chạm dọc ngang. **130.3** So ảnh cùng góc ở phố đông, đèo và bờ biển cả ngày lẫn đêm.
- **131.1** Nâng tóc, da, quần áo, dáng đi và khớp tay chân. **131.2** Chuẩn hóa tỉ lệ GLB, kính, sơn, ghế, đồng hồ và góc lái ngoài Xforce. **131.3** Chạy xe đạp, xe máy, ô tô, tải và khách qua ranh giới trên Chrome, đo với đám đông, kiểm tra xuyên vật thể.

**24/12/2026 · Đã triển khai và thử cục bộ.** Đo ba mức trong mưa, kiểm tra HUD dọc và ngang bằng Chrome cảm ứng giả lập. So ảnh VF 3, nhân vật, phố, đường Hà Nội – Ninh Bình, Mã Pí Lèng, Hạ Long. Sửa địa hình che xe, bổ sung ghế GLB cho xe kính trong, điều chỉnh vật liệu và khớp chuyển động. Thử sáu xe qua cùng một ranh giới và cảnh riêng 60 người. So riêng ánh sáng giao lộ ngày đêm. Chưa đo giờ cao điểm toàn thành phố hoặc trên điện thoại thật.

## Đợt 32 · Đèo và di sản
- **132.1** Tạo đường đồng mức, cua tay áo và điểm tránh xe riêng cho Ô Quy Hồ, Khau Phạ, Pha Đin và Mã Pí Lèng. **132.2** Hẻm Tu Sản, Nho Quế, vực, mây, sương, lan can và điểm ngắm cảnh. **132.3** Thử hai chiều bằng xe nhỏ và xe tải, đường mòn và cứu hộ.
- **133.1** Tràng An, Bái Đính, Tam Cốc, hang xuyên núi và thuyền. **133.2** Dựng cầu và di sản theo tư liệu từng nơi, tách mức chi tiết. **133.3** Thử tiếp cận, va chạm, camera trong hang, ánh sáng và album đúng địa danh.

**24/12/2026 · Đã triển khai và thử cục bộ.** Chrome đạt 16 lượt mô phỏng qua bốn đèo, kiểm tra cảnh và chuyến thuyền Ninh Bình. Đường mòn, cứu hộ và va chạm có kiểm thử tự động. Xem [tiến độ và giới hạn kiểm tra](TIEN-DO.md). Địa hình và hành trình được thu gọn theo tỉ lệ game.

## Đợt 33 · Sông, biển và đảo
- **134.1** Nối mặt nước và cao độ giữa các ô. **134.2** Thêm bãi cát, đáy biển, sóng vỗ bờ và thủy triều. **134.3** Thử sát bờ, dưới cầu, qua ranh giới và ban đêm.
- **135.1** Mở đất đảo Cát Bà, Phú Quốc và Côn Đảo. Giữ nhãn Hoàng Sa, Trường Sa và trạng thái tuyến chính xác. **135.2** Nối bốn tuyến tàu với tọa độ bản đồ, lối đi từ bến và xe ở bến gốc. **135.3** Phục hồi vé, người, hành lý và tiến độ khi tải lại hoặc mất mạng. Thử khứ hồi từng tuyến.

**24/12/2026 · Đã triển khai và thử cục bộ.** Bốn tuyến tàu khứ hồi, đi bộ trên ba đảo, bản đồ và khôi phục trong trình duyệt. Đảo dùng mô hình thu nhỏ theo bến. Chưa có đồng bộ vé tàu giữa các thiết bị. Xem [tiến độ](TIEN-DO.md).

## Đợt 34 · Online
- **136.1** Xác minh migration 0126 và quyền theo chủ xe. **136.2** Kiểm tra dịch chuyển bất hợp lý, loại trừ cứu hộ và chuyển phương tiện hợp lệ. **136.3** Thử hai thiết bị, dữ liệu cũ, ghi trùng và xung đột phiên.
- **137.1** Đồng bộ xe tự do, người lái và ghế khi đổi vùng. **137.2** Bàn giao lái, mất mạng, đăng nhập lại. **137.3** Thử nhóm tài khoản thật xuyên tỉnh, đối soát ví, xe và hàng trước sau, dọn dữ liệu thử được phép.

**24/12/2026 · Đã triển khai, chờ xác minh 0128 trên máy chủ thật.** Đã xác nhận 0126 và thử hai tài khoản Supabase qua Bắc Ninh – Hà Nội. Đã thử giao lái, mất mạng và phục hồi ghế trên hai trang Chrome với SQL cục bộ. Còn thử trên hai thiết bị vật lý. Xem [tiến độ](TIEN-DO.md).

## Đợt 35 · Nghiệm thu phát hành
- **138.1** Đo bản production trong hành trình dài, theo dõi bộ nhớ và ô đã giải phóng. **138.2** Thử mưa, tuyết, đêm, khu đông và điện thoại thật khi có. **138.3** Ghi FPS, P95, RAM, GPU và thời gian chuyển vùng theo cấu hình, so với đợt 28.
- **139.1** Hồi quy từ hồ sơ mới tới việc làm, mua xe, du lịch và về nhà. **139.2** Thử khôi phục tài khoản, giao dịch dở và nâng cấp bản lưu. **139.3** Chốt danh sách lỗi, bằng chứng, migration, phương án quay lui và tiêu chí phát hành.

**24/12/2026 · Đang nghiệm thu.** Đã kiểm tra giải phóng ô và bộ nhớ, hồi quy hành trình, nâng cấp và khôi phục bản lưu khách. Còn đo FPS và GPU trên máy thật, thử điện thoại thật và áp dụng 0128. Xem [tiến độ](TIEN-DO.md) và [hồ sơ phát hành 14](docs/phat-hanh-14.md).
