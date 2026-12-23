import React,{useEffect,useState} from 'react';
import {money} from './game/career.js';
import {village} from './game/village.js';
import {crops} from './game/agriculture.js';
import {initialMill,mill,modes,fees,stations,steps,shifts,recipe,serial,manifest,clocked} from './game/factory.js';
import {gates,millPost,millPosts} from './game/mill-map.js';
import './mill.css';

function Ledger({b,refund}){
 const q=recipe(b.size,b.staff);
 return <article><b>{serial(b)} · {shifts[b.shift]}</b>
 <p>{b.size} kg lúa → {q.kg} kg gạo + {q.waste} kg cám<br/>
 {q.bags} túi 500 g · Điện {q.power} kWh</p>
 {manifest(b).map((src,j)=><div key={j}>P{j+1} · 2,5 kg ← {src}</div>)}
 <p>{b.route.map(i=>modes[i]).join(' → ')} → {b.quarantined?'Kho cách ly':b.mode===2?'Vịnh Ngọc':'Kệ Đồng Nam'}</p>
 <p>Nguyên liệu {money(400*b.size)}<br/>Điện {money(q.electricity)} · Bao bì {money(q.packaging)}<br/>Lương {money(q.wage)} · Cước {money(b.transport)}<br/>Bảo trì và xử lý {money(b.cost-400*b.size-q.processing-q.wage-b.transport-b.penalty)}<br/>Phạt {money(b.penalty)} · Thu ban đầu {money(q.revenue)}</p>
 <b>{b.profit<0?'Lỗ xưởng':'Lãi xưởng'} {money(Math.abs(b.profit))}</b>{b.staff===2&&<p>Tiền công đã nhận {money(q.wage)}</p>}
 {b.refund?<p role="status">Đã hoàn cho khách {money(b.refund.amount)} · {new Date(b.refund.at).toLocaleString('vi-VN')}</p>:refund(b)}</article>
}
export default function Mill({car,p,busy,act,directions,route}){
 const [now,tick]=useState(Date.now),[tab,go]=useState(0),[staff,hire]=useState(0),[shift,plan]=useState(0);
 const [unload,setUnload]=useState(false);
 const [weight,weigh]=useState(''),[slot,scan]=useState(''),[note,say]=useState('');
 useEffect(()=>{const h=setInterval(()=>tick(Date.now()),400);return ()=>clearInterval(h)},[]);
 const life=p.driver_life??{},s=life.factory??initialMill(),b=s.batch,q=b?.size&&recipe(b.size,b.staff);
 const [confirm,ask]=useState(null);
 const refund=a=>{
  const amount=recipe(a.size,a.staff).revenue;
  const short=a.staff!==2&&p.balance<amount;
  return confirm!==a.id?<button onClick={()=>ask(a.id)}>{a.quarantined?'Hoàn tiền cho khách':'Thu hồi và hoàn tiền'}</button>:<>
   <p>Hoàn {money(amount)} cho bên mua lô {serial(a)}. {a.staff===2?'Xưởng chi trả, giữ nguyên tiền công.':'Trừ từ ví chủ xưởng.'}</p>
   {short&&<p role="alert">Ví còn thiếu {money(amount-p.balance)}.</p>}
   <button disabled={!!(short||busy||p.active)} onClick={async()=>{
    say('');
    if(await act('factory','refund:'+a.id))ask(null);
    else say('Chưa hoàn tiền. Kiểm tra số dư và trạng thái lô.');
   }}>Xác nhận hoàn tiền</button>
   <button disabled={busy} onClick={()=>ask(null)}>Hủy</button>
  </>;
 };
 const remaining=t=>Math.max(0,Math.ceil((t-now)/1000));
 const site=route.mill,posts=millPosts(route),here=car.onFoot??car;
 const [field,changeMode]=useState(!!site?.field);
 const distance=point=>point?Math.round(Math.hypot(point.x-here.x,point.z-here.z)):Infinity;
 const post=millPost(b);
 const btn=(label,op,i=0,v=0,off=false)=>{
  const dest=posts[millPost(b,op,i)];
  if(field&&dest&&distance(dest[1])>16&&!off&&dest[1])return <button key={op+i+'-'+v} onClick={()=>directions(dest[1])}>↗ {dest[0]} · {label} ({distance(dest[1])} m)</button>;
  return <button key={op+i+'-'+v} disabled={!!(off||busy||p.active)} onClick={async()=>{
  say('');const next=await act('factory',[op,i,v].join(':'));
  if(!next)say('Kiểm tra số dư, phiếu cân và tiến độ ca.');
  else{weigh('');scan('')}
 }}>{label}</button>};
 const gps=(label,point)=>point&&<button onClick={()=>directions(point)}>↗ {label}</button>;
 const lots=b?.staff===2?[]:(life.village?.lots??[]).filter(l=>l.type===0&&l.stage===3&&l.order==null&&l.expires>now&&l.kg>=3);
 const supplier=(label,i,kg,ok)=><article key={i}><b>{label}</b> · {ok?'Đạt':'Không đạt'}<br/>
 {[3,6].filter(n=>n<=kg&&b.received+n<=b.size).map(n=>btn('Đặt '+n+' kg','buy',i,n))}</article>;
 const elapsed=b?.duration?clocked(b,now):0;
 const blocked=b?.fast&&!b.serviced&&elapsed>=b.duration/2;
 return <section className="mill79">
 <div className="head79"><strong>KCN Đồng Nam</strong><br/>{b?serial(b):'Chưa mở ca'} · {money(p.balance)}</div>
 {['Ca làm','Sổ lô','Chỉ đường','Điều hành'].map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>go(i)}>{name}</button>)}
 {p.active&&<p>Kết thúc chuyến trước khi vào ca.</p>}{note&&<p role="alert">{note}</p>}
 {tab===3?<><h3>{b?shifts[b.shift]+' · '+['Chủ xưởng','Chủ xưởng + Mai','Nhân viên'][b.staff]:'Chưa có ca'}</h3>
 <p>{b?.staff===2?'Nhân viên nhận lúa HTX, tối đa 6 kg, hưởng công khi ký.':'Chủ xưởng có thể nhập lúa nhà. Thuê Mai để nâng công suất lên 12 kg.'}</p>
 <p>Đã bàn giao {b?.handover||0} lần · Tồn {s.shelf} kg · Cách ly {s.held||0} kg</p>
 {Object.entries(posts).map(([key,[name,point]])=><article key={key}><b>{name}</b> · {key===post?steps[b.step]+' · '+serial(b):key==='hold'?(s.held||0)+' kg':'Chờ lệnh'}<br/>{gps(distance(point)+' m',point)}</article>)}
 </>:tab===2?<><p>Xe tải qua cân, chạy về đông, vòng trái ở cuối xưởng rồi trở về theo đường phía bắc. Lùi theo vạch vàng vào cửa kho. Lối xanh cho người đi bộ, đường ngoài phía đông dành cho cứu hộ.</p>
 {gps('Cổng nhà máy',mill.stop)}{gps('Khách',gates.visitor)}{gps('Nhân viên',gates.staff)}{gps('Cửa kho',gates.dock)}{gps('Ruộng Đồng Nam',village.stop)}{gps('Chợ nông sản',crops.rice.sites[1])}{gps('Ga liên vùng',route.railway?.[1]?.stop)}{gps('Bãi cảng',route.containerYard?.stop)}</>:tab===1?<><p>Trên kệ {s.shelf} kg · Cách ly {s.held||0} kg<br/>Đã hoàn khách {money(s.refunds||0)}<br/>{s.profit<0?'Lỗ chủ xưởng':'Lãi chủ xưởng'} {money(Math.abs(s.profit))} · Công đã nhận {money(s.wages||0)}</p>
 {b?.step===6&&<Ledger b={b} refund={refund}/>}{s.history.map(a=><Ledger key={a.id} b={a} refund={refund}/>)}</>:<>
 {site&&<p><label><input type="checkbox" checked={field} onChange={e=>{site.field=e.target.checked;changeMode(site.field)}}/> Làm tại hiện trường · trong vòng 16 m</label><br/>{field?'Nút ↗ dẫn đến trạm, mở lại điện thoại để thao tác.':'Điều hành từ xa'} {post&&gps(posts[post][0],posts[post][1])}</p>}
 {!b?<><h3>Lập ca sản xuất</h3>
 {['Tự vận hành','Thuê Mai · 500 ₫','Làm thuê · 1.000 ₫'].map((t,i)=><button key={t} aria-pressed={staff===i} onClick={()=>hire(i)}>{t}</button>)}
 {shifts.map((t,i)=><button key={t} aria-pressed={shift===i} onClick={()=>plan(i)}>{t}</button>)}
 <p>Công suất {staff===1?12:6} kg lúa/ca. {staff===2?'Xưởng trả chi phí và cấp lúa qua hợp tác xã. Nhận công khi ký giao hàng.':'Nhận lúa loại A đã đóng gói trong kho Đồng Nam hoặc đặt từ hợp tác xã.'}</p>
 {btn('Mở ca','start',staff,shift)}</>:<>
 <h3>{steps[b.step]} · {shifts[b.shift]}</h3>
 <progress max="6" value={b.step}/>
 {b.size&&b.step<6&&<p>Đã nhận {b.received}/{b.size} kg · Chi {money(b.cost)}<br/>{b.sources.map(a=>a.code+' · '+a.kg+' kg').join(' / ')}</p>}
 {b.step===0&&(!b.size?[6,12].map(n=>{
 const a=recipe(n,b.staff);return <article key={n}><b>{n} kg lúa → {a.kg} kg gạo + {a.waste} kg cám</b>
 <p>{a.bags} túi 500 g × 25 ₫ · {a.power} kWh × 50 ₫ · {a.seconds} giây<br/>Lúa 400 ₫/kg · Điện và bao bì {money(a.processing)}<br/>Vốn dự kiến {money(a.estimated)} · Thu {money(a.revenue)}</p>
 {btn('Nhận đơn '+n+' kg','order',n,0,n>(b.staff===1?12:6))}</article>
 }):b.load?<article><b>Phiếu cân {b.load.kg} kg</b>
 <p>{b.load.lot===999999999?'Lô ẩm · Không đạt':b.load.lot?'DN-'+b.load.lot+' · '+(lots.find(l=>l.id===b.load.lot)?.quality?'Loại A':'Không đạt hoặc đã hết hạn'):'Hợp tác xã · Loại A'}</p>
 <input type="number" aria-label="Số kg" placeholder="Nhập số kg" value={weight} onChange={e=>weigh(e.target.value)}/>
 {btn('Nhập kho','weigh',+weight,0,+weight!==b.load.kg||b.load.lot===999999999||b.load.lot&&!lots.find(l=>l.id===b.load.lot)?.quality)}{btn('Trả lô','reject')}</article>:<>
 <p>Đã trả {b.returns||0} lô. Lúa nhà chuyển nội bộ, không trừ ví lần hai.</p>
 {lots.map(l=>supplier('DN-'+l.id+' · '+l.kg+' kg',l.id,l.kg,l.quality))}
 {supplier('Hợp tác xã',0,6,true)}{supplier('Lô ẩm đối chứng',999999999,6,false)}</>)}
 {b.step===1&&<>
 {!b.duration?<><p>Chọn tốc độ. Mẻ nhanh cần bảo trì trước khi chạy để tránh quá nhiệt.</p>
 {btn('Nạp mẻ thường','load')}{btn('Nạp mẻ nhanh','load',1)}</>:<>
 <progress value={elapsed} max={b.duration}/><p>{Math.floor(elapsed/b.duration*100)}% · {b.fast?'Tăng tốc':'Tiêu chuẩn'} · {Math.ceil((b.duration-elapsed)/1000)} giây còn lại</p>
 {b.fault?b.repair?btn('Sửa máy 400 ₫ · '+remaining(b.repair)+' giây','fix',0,0,now<b.repair):btn('Lên lịch sửa','schedule'):
 b.run!=null?blocked?<><p role="alert">Quá nhiệt · Máy đã ngắt tải.</p>{btn('Dừng máy','stop')}</>:<>
 {btn('Bàn giao ca','handover')}{btn('Kết thúc mẻ','finish',0,0,elapsed<b.duration)}</>:<>
 {!b.serviced&&btn('Bảo trì trước ca 200 ₫','service')}{btn('Chạy máy','run')}</>}</>}
 </>}
 {b.step===2&&<><p>{q.kg} kg gạo · {q.waste} kg cám · {b.sample==='hold'?'Cách ly do lỗi chất lượng':b.sample?'Mẫu đạt chuẩn':'Chờ lấy mẫu'}</p>
 {!b.sample?btn('Lấy mẫu','sample'):b.sample==='hold'?btn('Xử lý lại 200 ₫','rework'):btn('Duyệt xuất kho','approve')}</>}
 {b.step===3&&<>
 <p>Mỗi pallet gồm 5 túi 500 g. Đưa từng kiện qua kệ A hoặc B trước khi chuyển ra cửa xuất.</p>
 <div className="lane79">{stations.map((name,i)=><div key={name} data-active={i===b.fork}>{i===b.fork?'▼ ':''}{name}<br/>{b.slots.map((n,j)=>n===i?'P'+(j+1)+' ':'')}</div>)}</div>
 {btn('← Lùi','drive',b.fork-1,0,!b.fork)}{btn('Tiến →','drive',b.fork+1,0,b.fork===3)}
 {b.hand<0?b.slots.map((n,j)=>n===b.fork&&n!==3&&btn('Nâng P'+(j+1),'lift',j)):<><p>Đang nâng P{b.hand+1} · {manifest(b)[b.hand]}</p>
 {b.fork>0&&<><label>Quét vị trí {['','A','B','X'][b.fork]} <input value={slot} aria-label="Mã vị trí" onChange={e=>scan(e.target.value.toUpperCase())}/></label>
 {btn('Hạ pallet','scan',b.fork,0,slot!==['','A','B','X'][b.fork]||b.fork===3&&!b.scanned?.includes(b.hand))}</>}</>}
 <p>Đã gom {b.slots.filter(n=>n===3).length}/{b.slots.length} kiện</p>
 {btn('Niêm phong','seal',0,0,b.slots.some(n=>n!==3))}{btn('Thu hồi về kiểm phẩm','recall',0,0,b.hand!==-1)}</>}
 {b.step===4&&(!b.slot?<><p>{b.route.length?'Điểm trung chuyển · Chọn chặng cuối':'Chặng đầu bằng xe tải'} · Khung bốc hàng 20 giây. Trễ phạt 300 ₫.</p>
 <label><input type="checkbox" checked={unload} onChange={e=>setUnload(e.target.checked)}/> Đặt giờ dỡ sau khi đến 15 giây</label>
 {modes.map((name,j)=>(!j||b.route.length>0)?<article key={j}><b>{name} · {money(fees[j])}</b><br/>{btn('Đặt '+name,'book',j,unload?2:0)}{btn('Sau 15 giây','book',j,unload?3:1)}</article>:null)}</>:<>
 <p>{modes[b.mode]} · {now>b.slot+20000?'Trễ 300 ₫':'Chờ '+remaining(b.slot)+' giây'}</p>
 {btn('Xuất phát','depart',0,0,now<b.slot)}{btn('Đổi lịch','change',0,0,now>=b.slot)}</>)}
 {b.step===5&&<>
 <p>{b.route.map(a=>modes[a]).join(' → ')} · Dỡ hàng sau {remaining(b.arrive)} giây · Ký trong {b.mode===2?300:30} giây để tránh phạt 300 ₫</p>
 {b.mode===2&&!b.signedSea&&<p>Đến Hải Minh, hoàn tất ca tàu hàng cho {serial(b)} rồi quay lại ký.</p>}
 {b.route.length===1&&btn('Chuyển phương tiện','transfer',0,0,now<b.arrive)}
 {btn(b.mode===2?'Ký tại cảng':'Ký nhận lên kệ','sign',0,0,now<b.arrive||b.mode===2&&!b.signedSea)}</>}
 {b.step===6&&<><Ledger b={b} refund={refund}/>{btn('Chốt ca','archive')}</>}
 </>}</>}
 </section>
}
