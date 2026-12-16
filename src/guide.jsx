import {BetaButton} from './beta.jsx';
import React from 'react';
import {ArrowRight,BookOpen,Keyboard,Smartphone} from 'lucide-react';
import {lessons} from './game/first-drive.js';

const activities=[
  ['Điện thoại','nghe-nghiep','Trong Nghề nghiệp, nhấn T hoặc chạm biểu tượng điện thoại. Chọn Danh bạ để nhắn bạn bè, Thời tiết để xem điều kiện lái hoặc Cứu hộ để tìm xưởng và về gara. Mũi tên quay lại màn trước. Thời hạn giao hàng vẫn chạy khi mở điện thoại.'],
  ['Chụp ảnh điện ảnh','kham-pha','Trong Khám phá hoặc Đoàn xe, mở Cài đặt → Camera → Chụp ảnh điện ảnh. Trong Nghề nghiệp, mở điện thoại → Máy ảnh. Kéo ảnh để xoay, chỉnh độ cao, khoảng cách và xóa phông. Giờ và thời tiết chỉ đổi trong ảnh. Bấm Lưu ảnh JPG để tải về máy.'],
  ['Đi theo đoàn','doan-xe','Cùng vào phòng, mở bảng đoàn và dừng xe trong 120 m quanh trưởng đoàn. Ít nhất hai tài xế, gồm trưởng đoàn, chọn Sẵn sàng. Trưởng đoàn chọn phượt hoặc giao nhóm. Mỗi chặng, mọi tài xế tham gia phải cùng dừng cách đích dưới 12 m.'],
  ['Chơi thể thao','kham-pha','Chọn Đô thị khi tạo chuyến. Mở bản đồ bằng M hoặc chạm bản đồ nhỏ, tìm mục Thể thao. Dừng xe, xuống xe và đi bộ vào sân. Nhấn F hoặc chạm nút chơi khi đến gần. Canh vạch trắng vào vùng xanh trong 5 lượt.'],
  ['Đổi trang phục','kham-pha','Khi đi bộ, mở Tủ đồ. Chọn ô trống, phối đồ và lưu bộ trên máy. Chọn Mặc thử để xem lại, rồi Mặc và lưu trên máy để sử dụng.'],
  ['Phối màu xe','gara','Chọn ô tô đang sở hữu khi không có chuyến. Mở Phối thử 3D để xem màu sơn, mâm và tem. Lưu riêng từng phần bạn thích. Một số mẫu xe chỉ đổi được màu sơn.'],
  ['Tích tiền mua xe','nghe-nghiep','Chọn mục tiêu trên Bảng việc rồi so sánh cước/km và XP. Số chuyến dự kiến dựa trên tối đa 10 chuyến gần nhất, chưa trừ chi phí. Chọn Đặt mục tiêu trong gara để đổi xe muốn mua.']
];

function ActivityGuide(){
  const [index,choose]=React.useState(0);
  const [,path,text]=activities[index];
  return <section className="guide-activities" aria-label="Sổ tay hoạt động">
    <h2>Sổ tay hoạt động <small>v{__GAME_VERSION__}</small></h2>
    <div>{activities.map(([name],i)=><button key={name} aria-pressed={i===index} onClick={()=>choose(i)}>{name}</button>)}</div>
    <p aria-live="polite">{text}</p>
    <a href={'#'+path}>Mở {{'doan-xe':'Đoàn xe','kham-pha':'Khám phá',gara:'Gara','nghe-nghiep':'Nghề nghiệp'}[path]} <ArrowRight size={16}/></a>
  </section>;
}

export default function Guide({links}){
  const tips=['Nhận việc, hoàn thành chuyến và tích tiền mua xe.','Chọn xe, thời tiết và vùng muốn đến.','Tìm bạn cùng đường hoặc tạo phòng riêng.','Ôn lý thuyết, tập sa hình và luyện kỹ năng.','Xem xe, nâng cấp và bảo dưỡng.','Tìm bạn, trò chuyện và xem các hoạt động.'];
  return <main className="shell guide">
    <section className="guide-intro">
      <span><BookOpen size={18}/> HƯỚNG DẪN LÁI XE</span>
      <h1>Chuyến đi đầu tiên</h1>
      <p>Tập khởi hành và dừng xe số tự động. Bạn có thể thử lại bất cứ lúc nào mà vẫn giữ nguyên vị trí Khám phá đã lưu.</p>
      <a href="#kham-pha/huong-dan">Bắt đầu tập lái <ArrowRight size={19}/></a>
    </section>
    <section className="guide-steps">
      <h2>Sáu bước lên đường</h2>
      <div><b>Thao tác</b><b><Keyboard size={17}/> Bàn phím</b><b><Smartphone size={17}/> Cảm ứng</b></div>
      {lessons.map(([title,key,touch],i)=><div key={title}><strong>{i+1}. {title}</strong><span>{key}</span><span>{touch}</span></div>)}
    </section>
    <ActivityGuide/>
    <section className="guide-delivery">
      <h2>Giao hàng tận tay</h2>
      <ol>
        <li><strong>Nhận hàng</strong> Dừng ở điểm lấy hàng và chọn “Nhận hàng”.</li>
        <li><strong>Đỗ bên phải</strong> Theo mũi tên vào vòng đỗ, đúng chiều xe. Nếu người nhận ở bên kia đường, hãy tìm chỗ quay đầu.</li>
        <li><strong>Xuống xe</strong> Nhấn Enter hoặc chạm “Xuống xe”. Đi theo chỉ dẫn đến cách người nhận tối đa 3 m.</li>
        <li><strong>Bàn giao</strong> Chọn “Bàn giao tận tay”. Chờ biên nhận, rồi quay về xe và nhấn Enter hoặc chạm “Lên xe”.</li>
      </ol>
      <p>Trên điện thoại, vuốt thanh thao tác khi đi bộ để xem thêm nút. Nếu máy nóng, mở Cài đặt và bật Tiết kiệm pin.</p>
    </section>
    <BetaButton/>
    <section className="guide-links"><h2>Chơi tiếp ở đâu?</h2>
      {links.map(([url,name,Icon],i)=><a key={url} href={'#'+url}><Icon/><strong>{name}</strong><span>{tips[i]}</span></a>)}
    </section>
  </main>
}
