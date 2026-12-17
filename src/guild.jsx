import React,{useEffect,useState} from 'react';
import {Truck} from 'lucide-react';
import {supabase} from './account.jsx';
import './guild.css';

const cars={vf3:['VF 3',1],xforce:['Xforce',3],'bmw-330i':['BMW 330i',5]};
const messages={
  'Insufficient credits':'Quỹ hội chưa đủ điểm.',
  'Invalid vehicle':'Xe không hợp lệ hoặc đã được mở.',
  'Invalid name':'Biệt danh cần 2–24 ký tự, tên hội cần 3–32 ký tự.',
  'Invalid code':'Mã mời không đúng hoặc đã đổi.',
  'Guild full':'Hội đã đủ 12 tài xế.',
  'Already a member':'Bạn đã có hội. Hãy làm mới.',
  'Captain only':'Chỉ hội trưởng được thao tác.'
};
export async function guildRequest(op,arg=null,nick=null){
  const {data,error}=await supabase.rpc('vdo_guild',{op,arg,nick});
  if(error)throw error;
  return data;
}
export default function Guild({user,name,join,busy,borrow,selected}){
  const [open,toggle]=useState(false);
  return <details className="guild" onToggle={e=>toggle(e.currentTarget.open)}>
    <summary><Truck size={20}/> Bang hội vận tải</summary>
    {open&&(user?<Roster borrow={borrow} selected={selected} key={user.id} name={name} join={join} busy={busy}/>:
      <p>Đăng nhập để lập hội, tham gia bằng mã mời và giao hàng cùng đồng đội.</p>)}
  </details>;
}
function Roster({name,join,busy,borrow,selected}){
  const [data,set]=useState(null),[loading,wait]=useState(false),[notice,say]=useState('');
  const [nick,rename]=useState(name),[value,edit]=useState(''),[creating,mode]=useState(false);
  async function send(op,arg){
    wait(true);say('');
    try{
      const next=await guildRequest(op,arg,nick.trim());
      set(next);
      if(op!=='read')edit('');
    }catch(e){say(messages[e.message]??'Chưa cập nhật được hội. Kiểm tra kết nối và làm mới.')}
    finally{wait(false)}
  }
  useEffect(()=>{send('read')},[]);
  const locked=busy||loading;
  return <fieldset disabled={locked}>
    <div className="guild-line"><strong>{data?.title??'Tìm đồng đội'}</strong>
      <button onClick={()=>send('read')}>{loading?'Đang tải…':'Làm mới'}</button></div>
    {notice&&<p role="alert">{notice}</p>}
    {data&&(data.members?<>
      <div className="guild-week">
        <b>{data.trips>=3?'Đã đạt mục tiêu tuần':'Giao hàng nhóm · Tuần này'}</b>
        <progress aria-label="Chuyến chung trong tuần" max="3" value={Math.min(data.trips,3)}/>
        <span>{Math.min(data.trips,3)}/3 chuyến · Tổng cộng {data.lifetime} chuyến</span>
      </div>
      <p>Ít nhất 2 thành viên cùng hoàn thành một chuyến có thưởng. Tạo phòng riêng, mở bảng đoàn và chọn “Mời bang hội”. Mỗi phòng tối đa 4 người.</p>
      {data.code&&<div className="guild-line"><b>Mã mời · {data.code}</b>
        <button onClick={()=>{if(confirm('Vô hiệu hóa mã cũ và tạo mã mới?'))send('rotate')}}>Đổi mã</button></div>}
      {data.fleet&&<>
        <h3>Gara chung · Quỹ hội {data.credits} điểm</h3>
        <p>Mỗi chuyến có thưởng với ít nhất hai người cùng hội cộng 1 điểm. Chuyến thứ ba trong tuần cộng thêm 2 điểm. Xe màu xanh ngọc, tem vàng dùng trong đoàn, không chuyển vào tài sản cá nhân.</p>
        {Object.entries(cars).map(([id,[label,price]])=><div className="guild-line" key={id}>
          <strong>{label}</strong>
          {data.fleet.includes(id)?<button aria-pressed={selected===id} onClick={()=>borrow(id)}>
            {selected===id?'Đang chọn':'Mượn xe'}</button>:<button disabled={!data.captain||data.credits<price}
            onClick={()=>{if(confirm('Dùng '+price+' điểm hội mở '+label+' cho mọi thành viên?'))send('unlock',id)}}>Mở · {price} điểm</button>}
        </div>)}
        <h3>Top hội giao hàng tuần này</h3>
        {!data.board?.length&&<span>Chưa có chuyến chung trong tuần.</span>}
        {data.board?.map((g,i)=><div key={i} className="guild-line"><strong>{i+1}. {g.title}{g.mine?' · Hội mình':''}</strong>{g.trips} chuyến</div>)}
      </>}
      {data.members.some(m=>m.deliveries!=null)&&<>
        <div className="guild-week">
          <b>{data.trips>=6?'Đã hoàn thành sự kiện tuần':'Sự kiện tuần · Chung sức giao hàng'}</b>
          <progress aria-label="Chuyến giao hàng sự kiện" max="6" value={Math.min(data.trips,6)}/>
          <span>{Math.min(data.trips,6)}/6 chuyến · Chuyến thứ sáu cộng thêm 3 điểm quỹ hội</span>
        </div>
        <h3>Xếp hạng tài xế giao hàng trong hội</h3>
        <p>Tính chuyến chung có thưởng từ khi cập nhật. Tuần mới bắt đầu thứ Hai theo giờ Việt Nam.</p>
        {[...data.members].sort((a,b)=>b.deliveries-a.deliveries).map(m=>
          <div key={m.badge} className="guild-line"><b>
            {m.deliveries>0?'#'+(1+data.members.filter(v=>v.deliveries>m.deliveries).length)+' · ':''}{m.name}{m.me?' (bạn)':''}
          </b>{m.deliveries} chuyến</div>)}
      </>}
      <h3>Thành viên · {data.members.length}/12</h3>
      {data.members.map(m=><div key={m.badge} className="guild-line">
        <span>{m.name}{m.me?' (bạn)':''}{m.captain?' · Hội trưởng':''}</span>
        {!m.me&&m.room&&<button className="gold" onClick={()=>join('link',m)}>Vào phòng</button>}
        {data.captain&&!m.me&&<button onClick={()=>{if(confirm('Mời '+m.name+' rời hội và đổi mã mời?'))send('kick',m.badge)}}>Mời rời hội</button>}
      </div>)}
      <button onClick={()=>{if(confirm(data.members.length===1?'Rời và giải tán hội?':data.captain?'Rời hội và chuyển quyền cho thành viên lâu năm nhất?':'Rời bang hội?'))send('leave')}}>Rời hội</button>
    </>:<>
      <div className="guild-tabs">{[false,true].map(c=><button key={String(c)} aria-pressed={creating===c} onClick={()=>{mode(c);edit('');say('')}}>{c?'Lập hội':'Nhập mã mời'}</button>)}</div>
      <label>Biệt danh trong hội<input maxLength={24} value={nick} onChange={e=>rename(e.target.value)}/></label>
      <label>{creating?'Tên bang hội':'Mã mời của hội trưởng'}<input maxLength={creating?32:12} value={value} onChange={e=>edit(e.target.value)}/></label>
      <button className="gold" disabled={nick.trim().length<2||value.trim().length<(creating?3:12)}
        onClick={()=>send(creating?'create':'join',value.trim())}>{creating?'Tạo bang hội':'Tham gia hội'}</button>
    </>)}
  </fieldset>;
}
