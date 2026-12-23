import React,{useState} from 'react';
import {crew,roles,voyages} from './game/captain.js';
import {vessels} from './game/harbor-helm.js';
import {money} from './game/career.js';

export default function CaptainDesk({life,send,leave,busy,error}){
  const [team,assign]=useState('012');
  const s=life.captain,v=voyages[s?.kind],result=life.captainResult;
  return <>
    <header><strong>Điều độ · Hải Minh</strong>
      {!s&&<button onClick={leave}>Về cảng</button>}
    </header>
    <section className="captain-desk">
      {error&&<p role="alert">{error}</p>}
      {!s?<>{result&&<div role="status">
        <b>{voyages[result.kind].name} · {result.score}/100 · +{money(result.pay)}</b>
        <p>Êm {result.comfort} · An toàn {result.safety} · Đúng giờ {result.punctual} · {result.seconds} giây</p>
      </div>}
      {life.ticket?<p>Hủy vé xe về đô thị trước khi nhận tuyến.</p>:<>
        <b>Chọn tuyến · HM01 → HM02</b>
        <p>Tiền công theo độ êm, an toàn và đúng giờ. Đồng hồ chạy từ khi rời bến, kể cả khi tạm dừng.</p>
        {Object.entries(voyages).map(([kind,r])=><button key={kind} disabled={busy} onClick={()=>send(kind)}>
          {r.name} · {vessels[kind].name}<br/>{r.guests} khách · {r.seconds} s · Tối đa {money(r.pay)}
        </button>)}
      </>}</>:<>
        <b>{v.name} · {vessels[s.kind].name}</b>
        {s.stage==='crew'?<>
          <p>Phân công mỗi thủy thủ một nhiệm vụ.</p>
          {roles.map((role,i)=><label key={role}>{role}
            <select value={team[i]} onChange={e=>assign(team.slice(0,i)+e.target.value+team.slice(i+1))}>
              {crew.map((name,j)=><option value={j} key={name}>{name}</option>)}
            </select>
          </label>)}
          <button disabled={busy||new Set(team).size!==3} onClick={()=>send('crew:'+team)}>Xác nhận thủy thủ</button>
        </>:<>
          <p>{roles.map((role,i)=>crew[s.roster[i]]+' '+role).join(' · ')}</p>
          <b>Đã đón {s.aboard}/{v.guests} khách</b>
          {s.stage==='boarding'?<button disabled={busy} onClick={()=>send('board')}>Kiểm vé, phát áo phao · Đón {v.guests/2} khách</button>:
            <><p>Qua {v.points.length} điểm dẫn theo thứ tự. Neo ở ô vàng HM02, sau đó trả khách.</p>
              <button disabled={busy} onClick={()=>send('cast')}>Rời bến HM01</button></>}
        </>}
        <button disabled={busy} onClick={()=>send('abort')}>Hủy nhận tuyến</button>
      </>}
    </section>
  </>;
}
