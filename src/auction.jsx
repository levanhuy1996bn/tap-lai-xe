import React,{useEffect,useState} from 'react';
import {Gavel} from 'lucide-react';
import {careerRpc} from './account.jsx';
import {market,money} from './game/career.js';
import {assigned} from './game/business.js';
import {auctionLabels,bidStatus,dealerPrice} from './game/auction.js';
import './auction.css';

export default function Auction({profile,online,busy,act}){
  const [open,setOpen]=useState(false);
  return <details className="car-market auction" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary><Gavel size={18}/>Đấu giá xe thanh lý</summary>
    {open&&(online?<Room p={profile} busy={busy} act={act}/>:
      <p>Đăng nhập để đấu giá với người chơi khác. Mỗi phiên kéo dài 10 phút. Xe thắng đấu giá có thể phục chế và bán lại.</p>)}
  </details>;
}

function Room({p,busy,act}){
  const [lot,setLot]=useState(null),[tick,setTick]=useState(Date.now);
  const [error,fail]=useState(false),[message,say]=useState(''),[token,reload]=useState(0);
  const {fleet,prices}=market(p);
  const name=id=>fleet.find(v=>v.id===id)?.label??id;
  useEffect(()=>{
    let stopped=false,timer;
    async function refresh(){
      if(stopped)return;
      let delay=10000;
      try{
        const data=await careerRpc({p_action:'auction_read'});
        if(stopped)return;
        if(!data?.round)throw Error();
        const stamp=Date.now();
        setLot({...data,offset:data.now-stamp});
        setTick(stamp);
        fail(false);
        delay=Math.min(delay,Math.max(1000,data.ends-data.now+250));
      }catch{if(!stopped)fail(true)}
      if(!stopped)timer=setTimeout(refresh,delay);
    }
    refresh();
    const ticker=setInterval(()=>setTick(Date.now()),1000);
    return ()=>{stopped=true;clearTimeout(timer);clearInterval(ticker)};
  },[p.revision,token]);
  async function send(action,key,question){
    if(question&&!window.confirm(question))return;
    say('');
    const next=await act(action,key);
    say(next?({auction_bid:'Đã đặt giá và giữ tiền trong ví.',auction_fix:'Đã phục chế xe.',
      auction_claim:next.balance>p.balance?'Đã hoàn tiền vì bạn đã có mẫu xe này.':'Đã chuyển xe vào gara.',
      read:'Đã cập nhật ví và phiên đấu giá.'})[action]:'Chưa xác nhận giao dịch. Hãy cập nhật ví và kiểm tra giá mới.');
    reload(n=>n+1);
  }
  const now=tick+(lot?.offset??0);
  const left=lot?Math.max(0,Math.ceil((lot.ends-now)/1000)):0;
  const status=lot&&bidStatus(p,lot,now);
  const locked=busy||error||!!p.active||lot?.revision!==p.revision;
  return <>
    <div className="market-bar"><b>Ví · {money(p.balance)}</b>
      <button disabled={busy} onClick={()=>send('read')}>Cập nhật ví</button></div>
    {message&&<p role="status">{message}</p>}
    {error?<p role="alert">Chưa tải được phiên. Kiểm tra kết nối và thử cập nhật ví.</p>:!lot?<p>Đang tải phiên…</p>:<>
      {lot.revision!==p.revision&&<p role="alert">Số dư đã thay đổi. Bấm Cập nhật ví để kiểm tra khoản hoàn hoặc giao dịch mới.</p>}
      {lot.pending&&<div className="market-post">
        <b>Đã thắng · {name(lot.pending.model)} · {money(lot.pending.amount)}</b>
        <button disabled={locked} onClick={()=>send('auction_claim',String(lot.pending.round))}>
          {p.owned.includes(lot.pending.model)?'Nhận lại tiền xe trùng':'Nhận xe vào gara'}</button>
      </div>}
      <div className="auction-head">
        <div><small>PHIÊN #{lot.round} · {lot.bids} lượt đặt</small><h3>{name(lot.model)}</h3></div>
        <time>{Math.floor(left/60)}:{String(left%60).padStart(2,'0')}</time>
      </div>
      <div className="auction-grid">
        <div className="market-post">
          <b>Kiểm tra trước khi mua</b>
          <label>Độ bền · {100-lot.damage}%<progress value={100-lot.damage} max="100"/></label>
          <label>Năng lượng · {lot.energy}%<progress value={lot.energy} max="100"/></label>
          <span>Giá mới · {money(lot.price)}</span>
          <span>Phục chế · {money(lot.repair)}</span>
          <span>Đại lý mua sau phục chế · {money(status.resale)}</span>
          <strong>{status.profit>=0?'Lãi':'Lỗ'} dự kiến · {money(Math.abs(status.profit))}</strong>
        </div>
        <div className="market-post">
          <b>{lot.bids?'Giá dẫn đầu · '+money(lot.next-lot.step):'Khởi điểm · '+money(lot.opening)}</b>
          <span>Bước giá · {money(lot.step)}</span>
          <small>Giữ toàn bộ số tiền khi đặt. Không thể rút giá. Nếu bị vượt, tiền tự hoàn vào ví. Hết phiên, quay lại đây nhận xe.</small>
          <button disabled={locked||!!status.reason} onClick={()=>send('auction_bid',lot.round+':'+lot.next,
            'Đặt '+money(lot.next)+' cho '+name(lot.model)+'? Tiền được giữ ngay khi đặt giá.'+(status.profit<0?' Bán lại sau phục chế có thể lỗ.':''))}>
            {status.reason||'Đặt giá · '+money(lot.next)}</button>
        </div>
      </div>
      {p.owned.map(id=>{
        const kit=p.garage?.[id],record=kit?.auction;
        if(!record)return null;
        return <div className="market-post" key={id}>
          <b>{name(id)} · Phiên #{record.round}</b>
          <span>Giá trúng {money(record.paid)} · {record.owners} đời chủ</span>
          <span>Độ bền {Math.round(100-kit.damage)}% · Giá đại lý {money(dealerPrice(prices[id],kit))}</span>
          {record.restored?<small>Đã phục chế · Có thể bán trong Bộ sưu tập hoặc đăng chợ.</small>:<>
            <small>Phục chế một lần để làm mới xe, nạp đầy và nâng giá đại lý từ 60% lên 76% giá mới. Gỡ tin rao và kết thúc ca trước khi làm.</small>
            <button disabled={locked||assigned(p,id)||p.balance<record.repair}
              onClick={()=>send('auction_fix',id,'Phục chế '+name(id)+' với '+money(record.repair)+'?')}>Phục chế · {money(record.repair)}</button>
          </>}
        </div>;
      })}
      <details><summary>Lịch sử xe · 15 giao dịch gần nhất</summary>
        {!lot.history.length&&<p>Chưa có giao dịch.</p>}
        {lot.history.map(row=><div className="auction-entry" key={row.revision}>
          <span>{row.action==='auction_claim'&&row.amount>0?'Hoàn tiền xe trùng':auctionLabels[row.action]} · {name(row.kind)}</span>
          <b>{money(row.amount)}</b></div>)}
      </details>
    </>}
  </>;
}
