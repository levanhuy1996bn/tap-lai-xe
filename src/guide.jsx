import React from 'react';
import {ArrowRight,BookOpen,Keyboard,Smartphone} from 'lucide-react';
import {lessons} from './game/first-drive.js';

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
    <section className="guide-links"><h2>Chơi tiếp ở đâu?</h2>
      {links.map(([url,name,Icon],i)=><a key={url} href={'#'+url}><Icon/><strong>{name}</strong><span>{tips[i]}</span></a>)}
    </section>
  </main>
}
