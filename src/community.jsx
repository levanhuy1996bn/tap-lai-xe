import {pollVisible,pollMs} from './game/poll.js';
import Friends from './friends.jsx';
import React,{useEffect,useState} from 'react';
import {supabase} from './account.jsx';
import {Flag,Mountain,CarFront} from 'lucide-react';
const clubs={sea:'Biển',forest:'Rừng',sun:'Nắng'};
const distance=m=>m.toLocaleString('vi-VN')+' m';
export default function Community(){
  const [board,setBoard]=useState(null);
  const [failed,setFailed]=useState(false);
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    let disposed=false;
    async function load(){
      if(!supabase){setFailed(true);return}
      try{
        const {data,error}=await supabase.rpc('vdo_board');
        if(!disposed){setFailed(!!error);if(data)setBoard(data)}
        return !error;
      }catch{if(!disposed)setFailed(true);return false}
    }
    const stop=pollVisible(load,pollMs.board);
    return ()=>{disposed=true;stop()};
  },[attempt]);
  return <main className="shell community">
    <header className="career-wallet">
      <div><small>Việt Nam Life　/　BẢN THỬ NGHIỆM</small>
        <h1>Hẹn nhau trên đường</h1>
        <p>Kết bạn bằng mã, gửi link phòng qua tin nhắn riêng rồi cùng đi phượt hoặc giao hàng nhóm.</p>
        <div className="convoy-buttons"><a className="button exam-primary" href="/doan-xe">Chơi cùng bạn</a><a className="button button-light" href="/kham-pha">Tự khám phá</a></div>
      </div>
    </header>
    <Friends/>
    <h2>Hoạt động cộng đồng</h2>
    <div className="job-grid">
      <article><Flag/><h3>{board?.weekend?'Thử thách cuối tuần':'Thử thách mỗi ngày'}</h3>
        <p>{board?'Chạy '+distance(board.goal)+' trong Đoàn xe để nhận huy hiệu hôm nay.':'Ngày thường chạy 1 km, cuối tuần chạy 3 km.'} Làm mới lúc 07:00 giờ Việt Nam.</p><a href="/doan-xe">Vào đoàn xe →</a></article>
      <article><Mountain/><h3>Chọn đội của bạn</h3><p>Đăng nhập và chọn Nắng, Biển hoặc Rừng trước khi vào phòng. Đội được giữ đến khi bạn xóa hồ sơ xếp hạng.</p><a href="/nghe-nghiep">Mở gara nghề nghiệp →</a></article>
      <article><CarFront/><h3>Góc khoe xe</h3><p>Tự nhập biển số giả lập, chọn góc máy và tải ảnh xe về để chia sẻ với bạn bè.</p><a href="/xem-xe">Tạo ảnh xe →</a></article>
    </div>
    <h2>Bảng xếp hạng {board && '· '+board.season.split('-').reverse().join('/')}</h2>
    {failed?<p role="alert">Chưa kết nối được bảng xếp hạng. <button className="button button-light" onClick={()=>retry(n=>n+1)}>Thử lại</button></p>
      :!board?<p>Đang tải…</p>:!board.leaders.length?<p className="card">Chưa có chuyến được ghi nhận trong tháng. Đăng nhập rồi chọn đội khi vào phòng để tham gia.</p>:
      <table><thead><tr><th>Top</th><th>Tài xế</th><th>Đội</th><th>Hôm nay</th><th>Cả tháng</th></tr></thead>
      <tbody>{board.leaders.map((p,i)=><tr key={p.alias}><td>{i+1}</td><td>{p.alias} {p.today>=board.goal?'🏅':''}<br/><small>{p.metres>=50000?'Tay lái đường dài':p.metres>=10000?'Nhà khám phá':'Tân binh'}</small></td><td>{clubs[p.club]}</td><td>{distance(p.today)}</td><td>{distance(p.metres)}</td></tr>)}</tbody></table>}
    <details><summary>Quyền riêng tư và báo cáo</summary>
      <p>Chỉ quãng đường do máy chủ tính trong phiên đăng nhập có chọn đội mới được ghi. Top 10 hiển thị biệt danh ngẫu nhiên, đội và quãng đường. Bạn có thể xóa hồ sơ xếp hạng trong bảng đoàn.</p>
      <p>Biển số lưu theo mẫu xe trên trình duyệt. Người cùng phòng thấy tên, biển và tin nhắn. Tránh dùng thông tin cá nhân. Mở danh sách đoàn để chặn hoặc báo cáo. Báo cáo lưu mã phòng, mã phiên của hai bên và thời gian. Tin nhắn đoàn lưu tối đa 20 dòng trong phòng.</p>
    </details>
  </main>;
}
