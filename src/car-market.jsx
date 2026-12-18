import React,{useEffect,useState} from 'react';
import {Store} from 'lucide-react';
import {careerRpc} from './account.jsx';
import {market,money} from './game/career.js';
import {assigned} from './game/business.js';
import './car-market.css';

export default function CarMarket({profile,online,busy,act}){
  const [open,setOpen]=useState(false);
  return <details className="car-market" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary><Store size={18}/> Chợ xe người chơi</summary>
    {open&&(online?<Exchange profile={profile} busy={busy} act={act}/>:
      <p>Đăng nhập để đăng bán ô tô dự phòng hoặc mua xe từ người chơi khác.</p>)}
  </details>;
}
function Exchange({profile:p,busy,act}){
  const [ads,setAds]=useState([]),[loading,load]=useState(true),[message,say]=useState('');
  const [model,choose]=useState(''),[percent,price]=useState(80),[refresh,reload]=useState(0);
  const [sort,setSort]=useState('recent'),[affordable,filter]=useState(false);
  const shown=ads.filter(a=>!affordable||a.mine||(!a.expired&&!p.owned.includes(a.model)&&p.xp>=a.xp&&p.balance>=a.price));
  if(sort==='price')shown.sort((a,b)=>a.price-b.price);
  if(sort==='condition')shown.sort((a,b)=>a.damage-b.damage);
  const {fleet,prices}=market(p);
  useEffect(()=>{
    let ignore=false;
    load(true);
    careerRpc({p_action:'market_read'}).then(rows=>{
      if(!Array.isArray(rows))throw Error();
      if(!ignore)setAds(rows);
    }).catch(()=>{if(!ignore){setAds([]);say('Chưa tải được tin. Kiểm tra kết nối hoặc thử lại sau.')}})
      .finally(()=>{if(!ignore)load(false)});
    return ()=>{ignore=true};
  },[refresh,p.revision]);
  const spare=fleet.filter(v=>!v.special&&!v.id.startsWith('dat-')&&p.owned.includes(v.id)&&prices[v.id]>0&&
    v.id!==p.vehicle&&!assigned(p,v.id)&&!ads.some(a=>a.mine&&a.model===v.id));
  const vehicle=spare.find(v=>v.id===model)??spare[0];
  const total=vehicle&&prices[vehicle.id]*percent/100;
  const locked=loading||busy||!!p.active;
  async function send(action,key,question){
    if(question&&!window.confirm(question))return;
    say('');
    const next=await act(action,key);
    say(!next?'Chưa xác nhận được giao dịch. Làm mới để kiểm tra.':({
      market_post:'Đã đăng tin.',market_cancel:'Đã gỡ tin.',market_buy:'Đã chuyển xe vào gara.',read:'Đã cập nhật ví và danh sách.'
    })[action]);
    reload(n=>n+1);
  }
  return <div>
    <div className="market-bar"><b>{money(p.balance)}</b>
      <button disabled={busy||loading} onClick={()=>send('read')}>{loading?'Đang tải…':'Làm mới'}</button></div>
    {message&&<p role="status">{message}</p>}
    {p.active?<p>Hoàn thành chuyến trước khi giao dịch.</p>:vehicle?<div className="market-post">
      <label>Ô tô dự phòng<select value={vehicle.id} onChange={e=>choose(e.target.value)}>
        {spare.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}</select></label>
      <label>Giá rao · {percent}% giá mới<input type="range" min="65" max="95" value={percent} onChange={e=>price(Number(e.target.value))}/></label>
      <button disabled={locked} onClick={()=>send('market_post',vehicle.id+':'+percent,
        'Rao '+vehicle.label+' với giá '+money(total)+'? Người chơi khác có thể mua ngay.')}>Đăng bán · {money(total)}</button>
    </div>:!loading&&<p>Không có ô tô dự phòng để đăng bán.</p>}
    <small>Tin có hạn 7 ngày, tạm ẩn khi chủ xe làm nhiệm vụ. Lái xe, bán lại cho đại lý hoặc giao xe chạy ca sẽ gỡ tin. Nâng cấp và màu sơn đi theo xe. Biển số thuộc về chủ cũ.</small>
    <div className="market-post">
      <label>Sắp xếp<select value={sort} onChange={e=>setSort(e.target.value)}>
        <option value="recent">Mới nhất</option><option value="price">Giá thấp trước</option>
        <option value="condition">Độ bền cao trước</option>
      </select></label>
      <button aria-pressed={affordable} onClick={()=>filter(!affordable)}>{affordable?'Hiện tất cả':'Vừa túi tiền và đủ XP'}</button>
    </div>
    <h3>Tin rao · {shown.length}{ads.length===100?' mới nhất':''}</h3>
    {!loading&&!ads.length&&<p>Chưa có tin rao trong thị trường của bạn.</p>}
    {!loading&&!!ads.length&&!shown.length&&<p>Chưa có tin phù hợp.</p>}
    <div className="market-grid">{shown.map(ad=>{
      const v=fleet.find(item=>item.id===ad.model);
      if(!v)return null;
      const reason=ad.mine?'':p.owned.includes(ad.model)?'Đã sở hữu':p.xp<ad.xp?'Cần '+ad.xp+' XP':p.balance<ad.price?'Thiếu tiền':'';
      return <div className="market-car" key={ad.id}>
        <b>{ad.expired?'Đã hết hạn · ':ad.mine?'Tin của bạn · ':''}{v.label}</b>
        <small>Độ bền {Math.round(100-ad.damage)}% · Năng lượng {Math.round(ad.energy)}%</small>
        <strong>{money(ad.price)}</strong>
        {prices[ad.model]>ad.price&&<small>Thấp hơn xe mới {money(prices[ad.model]-ad.price)}</small>}
        <button disabled={locked||!!reason} onClick={()=>send(ad.mine?'market_cancel':'market_buy',ad.id,
          ad.mine?'Gỡ tin '+v.label+'?':'Mua '+v.label+' với giá '+money(ad.price)+'?')}>{ad.mine?'Gỡ tin':reason||'Mua xe'}</button>
      </div>;
    })}</div>
  </div>;
}
