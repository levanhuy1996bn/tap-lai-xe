import React,{useState,useEffect} from 'react';
import {seaReport,freightCode,freightSteps,legSeconds,freightPay} from './game/sea-freight.js';
import {money} from './game/career.js';

const moves={lower:'Hạ móc',lock:'Khóa móc',raise:'Nâng móc',left:'← Sang trái',right:'Sang phải →',release:'Nhả móc'};
const tasks={unlock:'Tháo chốt rơ-moóc',lash:'Chằng hàng trên boong',moor:'Buộc dây cập bến',unlash:'Tháo dây chằng'};
const orders={'east-4':'Ra luồng · Đông · 4 kn','south-10':'Qua phao · Nam · 10 kn','east-2':'Áp bến · Đông · 2 kn'};

function Channel({step,f,report,berth}){
  const points=[[80,80],[260,80],[260,215],berth==='VN02'?[450,215]:[530,215]];
  const i=step-9;
  const [x,z]=points[i],end=points[Math.min(i+1,3)];
  return <>
    <path d="M0 0H145L94 42V140L0 190ZM640 300H425L521 263V167L640 130Z" fill="#7cc2a6"/>
    <path d="M80 80H260V215H530" fill="none" stroke="#bce7ed" strokeWidth="4" strokeDasharray="8 7"/>
    {report.storm&&<rect width="640" height="300" fill="#22324c" opacity=".65"/>}
    {report.shallow&&<ellipse cx="260" cy="148" rx="45" ry="24" fill="#eab569"/>}
    {report.traffic&&<path transform={`translate(${260+(report.elapsed-6000)*.04} 116)`} d="M-26 -9H18L33 0 18 9H-26Z" fill="#e85b50"/>}
    {points.map(([a,b])=><circle key={a+'-'+b} cx={a} cy={b} r="8" fill="#ffd27e"/>)}
    <g fill="white" fontSize="19"><text x="20" y="38">HM03</text><text x="300" y="145">Nam ↓</text><text x="350" y="195">Đông →</text><text x="518" y="285">{berth}</text></g>
    <g transform={`translate(${x+(end[0]-x)*f} ${z+(end[1]-z)*f}) rotate(${i===1?90:0})`}>
      <path fill="#e8f8f4" d="M-33 -14H18L39 0 18 14H-33Z"/><rect x="-16" y="-10" width="32" height="20" fill="#fa833e"/>
    </g>
  </>;
}
function Quay({step,code,berth}){
  const unloading=step>=13;
  const right=step>=6&&step<18;
  const high=[5,6,17,18].includes(step);
  const y=high?91:right?171:196;
  const hook=step<3||step>=8&&step<15||step===20?91:y;
  const x=right?406:112;
  return <>
    <rect width="640" height="240" fill={unloading?'#ffd5af':'#9edee5'}/>
    <circle cx="562" cy="54" r="35" fill="#fff2c3"/>
    <path fill="#3d6573" d="M0 236H290V300H0Z"/>
    <path fill="none" stroke="#cb7418" strokeWidth="14" d="M47 236V48H528M275 236V48M47 143L137 48M275 48L218 236"/>
    <path fill="#153e50" d="M304 211H626L596 262H328Z"/>
    <path fill="#fff8e8" d="M329 211V148H391V211Z"/><path stroke="#174253" strokeWidth="12" d="M338 163H382"/>
    <text x="403" y="242" fill="white" fontSize="19">HẢI MINH 08</text>
    <path fill="#185366" d="M61 224V191L79 176H105V224H251V214H99V224Z"/>
    {[82,206,234].map(cx=><circle key={cx} cx={cx} cy="225" r="11" fill="#142e3a"/>)}
    <g style={{transform:`translate(${x}px,${y}px)`,transition:'transform .45s'}}>
      <rect width="134" height="40" rx="3" fill="#ff994b" stroke="#843919" strokeWidth="2"/>
      <text x="67" y="25" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#492316">{code}</text>
    </g>
    <g style={{transform:`translateX(${x}px)`,transition:'transform .45s'}} stroke="#203d50">
      {[14,120].map(a=><line key={a} x1={a} y1="47" x2={a} y2={hook} strokeWidth="3" style={{transition:'y2 .45s'}}/>)}
      <rect y={hook-8} width="134" height="8" fill={[4,5,6,7,16,17,18,19].includes(step)?'#15915f':'#fff4a1'} style={{transition:'y .45s'}}/>
    </g>
    <text x="30" y="282" fill="white" fontSize="18">{unloading?'Xe nhận · '+berth:'Đầu kéo · HM03'}</text>
  </>;
}

export default function SeaFreight({profile,act,busy,error,close}){
  const life=profile.driver_life,t=life.seaFreight,r=life.freightReceipt;
  const s=t?.step??0,op=freightSteps[s],seconds=legSeconds[s-1]??0;
  const [now,tick]=useState(Date.now),[hint,tell]=useState('');
  const [dir,steer]=useState('east'),[speed,throttle]=useState(0);
  useEffect(()=>{
    if(!seconds)return;
    const timer=setInterval(()=>tick(Date.now()),100);
    return ()=>clearInterval(timer);
  },[seconds,s]);
  const report=t?seaReport(t,now):null;
  const berth=t?.diverted?'VN02':'VN01';
  const left=Math.max(0,seconds*1000-(report?.elapsed??0));
  const atSea=s>=10&&s<=12;
  const blocked=t?.grounded||report?.storm;
  const code=t?freightCode(t.id):life.freightQueue?.length?freightCode(life.freightQueue[0]):'Xe NPC';
  const role=moves[op]?'Vận hành cẩu':tasks[op]?'Thủy thủ':orders[op]?'Thuyền trưởng':'Điều độ cảng';
  async function send(key){
    const next=await act('sea_freight',key);
    tell(next?'':'Chưa lưu được thao tác. Hãy thử lại.');
    tick(Date.now());
    if(next)throttle(0);
  }
  function operate(key){
    if(key!==op)return tell(moves[op]?'Chưa an toàn. Cần '+moves[op].toLowerCase()+' trước.':'Kiểm tra lại hướng và tốc độ theo lệnh luồng.');
    send(key);
  }
  return <main className="hm-city hm-port freight">
    <header><strong>Hải Minh → Vịnh Ngọc</strong>{t?<b>{code}</b>:<button onClick={close} disabled={busy}>Về cảng</button>}</header>
    <svg viewBox="0 0 640 300" aria-label="Sơ đồ vận chuyển container">
      {s>=9&&s<=12?<Channel report={report} berth={berth} step={left?s-1:s} f={left?1-left/(seconds*1000):0}/>:<Quay berth={berth} step={s} code={code}/>}
    </svg>
    <section>
      {!t?<>{r&&<p>Biên nhận {r.berth??'VN01'} · {freightCode(r.id)} · Đã trả {money(r.paid)}</p>}
        {life.freightReturn&&<p>Đã về HM03 · {freightCode(life.freightReturn.id)} · {({storm:'Hủy do bão',grounded:'Cứu hộ mắc cạn',rescue:'Dừng chuyến'})[life.freightReturn.reason]} · Không tính công</p>}
        <b>HM03 · {code} · 18 tấn</b>
        <p>Điều độ, làm thủy thủ, vận hành cẩu và chỉ huy tàu. Ca lưu sau mỗi bước và kết thúc khi giao hàng. Chọn ca thường hoặc tình huống mô phỏng.</p>
        <button disabled={busy} onClick={()=>send('start')}>Nhận ca · {money(freightPay)}</button>
        <nav>{Object.entries({tide:'Triều thấp',hazard:'Hàng nguy hiểm',storm:'Bão ngoài khơi'}).map(([mode,label])=>
          <button key={mode} disabled={busy} onClick={()=>send('start:'+mode)}>{label}</button>)}</nav>
      </>:<>
        <b>{left?'Thuyền trưởng':role} · {s+1}/{freightSteps.length}</b>
        <progress value={s} max={freightSteps.length}/>
        <p>{s<6?'Xe tải HM03':s<9?'Boong tàu HM03':s<13?'Luồng Hải Minh → Vịnh Ngọc':s<18?'Boong tàu '+berth:'Xe nhận '+berth} · 18 tấn {t.mode==='hazard'?'⚠ Hàng nguy hiểm · ':''} · {t.truck?'Hợp đồng kho – cảng':'Xe NPC'}</p>
        {atSea&&<p>{report.storm?'Bão · Đóng luồng':t.mode==='storm'?'Cảnh báo bão':'Trời quang'} · Sâu {report.depth.toFixed(1)} m · Mớn 6 m · {berth}</p>}
        {t.paused!=null?<button disabled={busy} onClick={()=>send('resume')}>Tiếp tục hành trình đã lưu</button>:<>
        {atSea&&<nav>
          {!blocked&&<button disabled={busy} onClick={()=>send('save')}>Lưu và tạm dừng</button>}
          <button disabled={busy} onClick={()=>send('return')}>{report.storm?'Hủy do bão':t.grounded?'Gọi cứu hộ':'Dừng chuyến'} · Về HM03 không lương</button>
        </nav>}
        {blocked?<b role="alert">{t.grounded?'Tàu mắc cạn · Chờ cứu hộ':'Không được đi tiếp do bão'}</b>:
        s===1&&t.mode==='hazard'&&!t.checked?<button disabled={busy} onClick={()=>send('inspect')}>Kiểm tra nhãn nguy hiểm và xác nhận khoang cách ly</button>:
        left>0?<b>{orders[freightSteps[s-1]]} · {Math.ceil(left/1000)} giây</b>:
          report.traffic?<b>Nhường tàu cắt ngang · {Math.ceil((10000-report.elapsed)/1000)} giây</b>:
          moves[op]?<><p>Cẩu 24 tấn · {s<9?'Xe → boong':'Boong → xe'} · Nâng cao trước khi dịch ngang.</p>
            <nav>{Object.entries(moves).map(([k,v])=><button disabled={busy} key={k} onClick={()=>operate(k)}>{v}</button>)}</nav></>:
          tasks[op]?<button disabled={busy} onClick={()=>send(op)}>{tasks[op]}</button>:
          orders[op]?<>{report.shallow&&<><p role="alert">Nước cạn · Chạy thẳng sẽ mắc cạn. Chờ triều lên hoặc đổi bến.</p>
            <button disabled={busy} onClick={()=>send('divert')}>Chuyển luồng sâu · VN02</button></>}
            <p>Lệnh luồng · {orders[op]}</p>
            <nav>{['east','south'].map(d=><button key={d} aria-pressed={dir===d} onClick={()=>steer(d)}>{d==='east'?'Đông':'Nam'}</button>)}
            {[2,4,10].map(n=><button key={n} aria-pressed={speed===n} onClick={()=>throttle(n)}>{n} kn</button>)}</nav>
            <button disabled={busy||!speed} onClick={()=>operate(dir+'-'+speed)}>Chạy chặng</button></>:
          <><p>Đối chiếu mã niêm phong trên container với phiếu hàng.</p>
            {[code,code.slice(0,-1)+(code.endsWith('0')?'1':'0')].sort().map(c=>
              <button disabled={busy} key={c} onClick={()=>c===code?send(op+':'+t.id):tell('Sai mã niêm phong. Kiểm tra lại phiếu.')}>{s?'Ký nhận':'Xếp bến HM03'} · {c}</button>)}</>}
        </>}
      </>}
      {(hint||error)&&<p role="status">{hint||error}</p>}
    </section>
  </main>;
}
