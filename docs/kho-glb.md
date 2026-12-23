# Kho GLB · Phase 96 · 23/12/2026

[Danh mục dùng trong game](../src/game/model-catalog.js) lưu đường dẫn và thông số. Bản dựng hiện có ghế Hồ Sen, Lan và HDRI Park Parking. Hai tài nguyên sau được gọi khi mở hành trình Việt Nam. Chế độ thử [Lan](http://localhost:5173/?sen95=lan) và [Michelle](http://localhost:5173/?sen95=both) cần người chơi đi bộ gần ghế x = −468, z = 241,15.

## Thứ tự chuyển đổi

Số vị trí gọi JSX trong src khi khảo sát giúp ước lượng mức dùng lại. Một vị trí có thể vẽ nhiều đối tượng. Khoảng cách ngoài hàng đầu là gợi ý cho lần chuyển đổi sau.

| Nhóm | Vị trí gọi | Cự ly ưu tiên | Cách dùng |
|---|---:|---|---|
| Người | WalkerModel × 43 | 0–7 m | Lan có ba mức lưới, dùng hai bộ xương độc lập trên đường mòn. Giữ va chạm và mô hình cũ khi tải lỗi |
| Xe | Exterior × 9 | 0–20 m | Ưu tiên xe đang lái, tách cửa, bánh và nội thất. Giữ hộp va chạm |
| Cây | Tree × 4 | 0–30 m | Giữ cụm cây dùng chung hình học, màu mùa và gió ở xa |
| Đồ đường phố | SenBench × 1 | 0–100 m | Ghế gốc của dự án, dài 1,8 m, dự phòng bằng hình khối |
| Công trình | Building × 1 | 0–50 m | Ưu tiên mặt tiền và cửa, giữ khối nền khi nhìn xa |

## Nguồn và quyền

- [MakeHuman hm08](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/3dobjs/base.obj) và [asian-female-young](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/targets/macrodetails/asian-female-young.target) của cộng đồng MakeHuman, Manuel Bastioni và các tác giả ghi trong đầu tệp. [Skins 01](https://static.makehumancommunity.org/assets/assetpacks/skins01.html), mẫu young_eurasian_female của OnlyTheGhosts. Cả ba ghi CC0, cho phép chỉnh sửa, phân phối và không bắt buộc ghi công. Chỉ dùng phần đầu và màu da mặt. Lan là nhân vật hư cấu. Áo dài, hoa mai, nón lá, tóc và các bộ phận còn lại dựng trong [mã Blender](../tools/sen-character.py).
- [Park Parking](https://polyhaven.com/a/park_parking) từ Poly Haven, CC0, bản HDR 1K dùng cho phản xạ ban ngày trong hành trình Việt Nam. [Michelle và Xbot](https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf) dùng làm mốc Phase 95, chưa duyệt phân phối lại.
- Đã đối chiếu [Kenney](https://kenney.nl/assets), [Universal Base Characters của Quaternius](https://quaternius.com/packs/universalbasecharacters.html) (CC0), [Poly Pizza](https://poly.pizza/) và [áo dài trên Sketchfab](https://sketchfab.com/tags/aodai). Không nhập mẫu từ bốn kho này. Chỉ nhận mẫu khi có URL, tác giả, quyền chỉnh sửa, phát hành và yêu cầu ghi công của chính mẫu đó. Không gửi dữ liệu lên dịch vụ tạo mô hình.

## Xuất lại

1. Tạo thư mục tạm có base.obj, asian-female-young.target và young_eurasian_female_diffuse.png đổi tên thành face.png từ các nguồn trên. Blender 4.3.2 chạy bằng lệnh dưới. Script khởi tạo cảnh trống trong phiên nền riêng.
2. Mỗi đơn vị bằng 1 m. Blender Z lên, nhìn về −Y. GLB Y lên, nhìn về +Z, xoay π quanh Y để khớp hướng −Z của game. Tâm người ở mặt đất giữa hai chân. Tâm ghế ở giữa chân ghế. Với xe, lấy gốc ở giữa trục sau chiếu xuống mặt đất, chốt bánh ở tâm trục, cửa tại bản lề và ghế tại mặt ngồi.
3. Dùng UV gốc lấy màu lên đỉnh lưới. Không cần tải ảnh da toàn thân hay bộ giải mã KTX2. Giữ sáu điểm xoay, mỗi điểm có ba con hậu tố _LOD0, _LOD1, _LOD2. Chọn Meshopt mức high với vị trí 14 bit. Chỉ đưa bản đã kiểm tra vào src/sen95/lan.glb.

```sh
blender -b -t 2 --python-exit-code 1 -P tools/sen-character.py -- "$SOURCE_DIR" "$SOURCE_DIR/raw.glb"
source "$HOME/.bash_profile"
cd "$SOURCE_DIR" || exit 1
npm install --ignore-scripts --no-save @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 @gltf-transform/functions@4.5.1 meshoptimizer@1.3.0
node --input-type=module <<'JS'
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {meshopt} from '@gltf-transform/functions'
import {MeshoptEncoder} from 'meshoptimizer'
await MeshoptEncoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder})
const doc=await io.read('raw.glb')
await doc.transform(meshopt({encoder:MeshoptEncoder,level:'high',quantizePosition:14}))
await io.write('meshopt.glb',doc)
JS
```

Lần đo dùng API meshopt và draco của @gltf-transform/functions 4.5.1, meshoptimizer 1.3.0 và draco3dgltf 1.5.9. Đo GLTFLoader.parseAsync trong Chrome trên dữ liệu có sẵn, bốn lần mỗi bản. Cột bộ đệm cộng byte của chỉ mục và thuộc tính hình học đã giải mã, không đo VRAM vật lý.

| Bản | Byte GLB | Giải mã lần đầu (ms) | Ba lần tiếp (ms) | Byte bộ đệm |
|---|---:|---:|---|---:|
| Gốc | 1.281.328 | 2,8 | 0,9 / 0,6 / 0,8 | 1.277.664 |
| Draco | 187.132 | 23,9 | 10,6 / 7,4 / 2,8 | 1.514.868 |
| Meshopt | 263.216 | 1,6 | 0,9 / 0,7 / 0,7 | 719.684 |

Meshopt giữ 29.186 / 9.819 / 6.545 tam giác ở ba mức. Chuyển ra ở 7 và 17 m, chuyển về ở 6 và 15 m để giảm nhấp nháy. Ba mức chung vật liệu và cùng một GLB. Chỉ dùng một mức tại mỗi thời điểm. Tải trong vùng 28 m, gỡ ngoài 32 m. Kiểm tra bằng [bài thử giải mã](../tests/sen-character.test.js), xem hình ở 4 / 10 / 22 m và đặt cạnh thước 2 m, cửa 2,1 m và sedan. Lan hiện dùng chuyển động từng phần. Xương, khớp gối, tà áo mềm và chia sẻ lưới giữa nhiều NPC thuộc bước sau.
