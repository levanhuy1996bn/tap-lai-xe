import {BetaButton} from './beta.jsx';
import React from 'react';
import {ArrowRight,BookOpen,Keyboard,Smartphone} from 'lucide-react';
import {lessons} from './game/first-drive.js';

import {findActivities} from './game/guide-data.js';

function ActivityGuide(){
  const [query,search]=React.useState('');
  const activities=findActivities(query);
  const [index,choose]=React.useState(0);
  const [,path,text]=activities[index]??[];
  return <section className="guide-activities" aria-label="Sổ tay hoạt động">
    <h2>Sổ tay hoạt động <small>v{__GAME_VERSION__}</small></h2>
    <label className="guide-search">Tìm hoạt động
      <input type="search" value={query} placeholder="Ví dụ: cứu thương, bóng đá, mời bạn"
        onChange={e=>{search(e.target.value);choose(0)}}/>
    </label>
    {activities.length===0?<p role="status">Không tìm thấy hoạt động. Thử từ khóa khác hoặc xóa tìm kiếm.</p>:<>
    <div>{activities.map(([name],i)=><button key={name} aria-pressed={i===index} onClick={()=>choose(i)}>{name}</button>)}</div>
    <p aria-live="polite">{text}</p>
    <a href={'/'+path}>Mở {{'doan-xe':'Chơi cùng bạn bè','kham-pha':'Khám phá',gara:'Gara','nghe-nghiep':'Nghề nghiệp'}[path]} <ArrowRight size={16}/></a>
    <p><a href={'/so-tay/'+path+'.html'}>Đọc sổ tay theo chủ đề</a></p></>}
  </section>;
}

export default function Guide({links}){
  const tips={
    'nghe-nghiep':'Nhận việc, hoàn thành chuyến và tích tiền mua xe.',
    'kham-pha':'Đi một mình, gặp tài xế theo vùng hoặc tạo phòng riêng.',
    'truong-lai':'Ôn lý thuyết và tập sa hình.',
    'gara':'Xem xe, nâng cấp và bảo dưỡng.',
    'cong-dong':'Tìm bạn, trò chuyện và xem các hoạt động.',
  };
  return <main className="shell guide">
    <section className="guide-intro">
      <span><BookOpen size={18}/> HƯỚNG DẪN LÁI XE</span>
      <h1>Chuyến đi đầu tiên</h1>
      <p>Tập khởi hành và dừng xe số tự động. Bạn có thể thử lại bất cứ lúc nào mà vẫn giữ nguyên vị trí Khám phá đã lưu.</p>
      <a href="/kham-pha/huong-dan">Bắt đầu tập lái <ArrowRight size={19}/></a>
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
      {links.map(([url,name,Icon])=><a key={url} href={'/'+url}><Icon/><strong>{name}</strong><span>{tips[url]}</span></a>)}
    </section>
  </main>
}
