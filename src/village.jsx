import React,{useState,useEffect} from 'react';
import {money} from './game/career.js';
import {calendar,seasons} from './game/climate.js';
import {landings,departures} from './game/river-piers.js';
import {crops} from './game/agriculture.js';
import {initialVillage,village,products,machines,grade,payout,seeds,seasonal,durations,outlets,tours,capacity} from './game/village.js';
import './village.css';

const tabs=['Làng','Ruộng','Vật nuôi','Kho','Đón khách'];
export default function Village({p,act,busy,directions,weather,hour,seasonOverride}){
 const [tab,go]=useState(0),[now,tick]=useState(Date.now),[field,choose]=useState(0),[seed,pick]=useState(0);
 const [guests,party]=useState(1),[notice,note]=useState('');
 useEffect(()=>{const timer=setInterval(()=>tick(Date.now()),500);return ()=>clearInterval(timer)},[]);
 const s=p.driver_life?.village??initialVillage(),season=seasonOverride??calendar(now).season;
 const m=s.machine,f=s.fields[field],r=s.receipt,t=s.visit,g=f?.start&&grade(f,now);
 const rain=weather==='rain',closed=rain||departures(landings[1],hour).next==null||hour<6;
 const seconds=time=>Math.max(0,Math.ceil((time-now)/1000));
 const button=(label,op,i=0,v=0,off=false)=><button key={op+i+'-'+v} disabled={!!(p.active||busy||off)} onClick={async()=>{
  note('');const next=await act('village',[op,i,v].join(':'));
  if(!next)note('Chưa thực hiện được. Kiểm tra số dư, lịch và trạng thái chuyến.');
 }}>{label}</button>;
 const gps=(label,point)=><button onClick={()=>directions(point)}>↗ {label}</button>;
 return <section className="v78">
 <div className="banner78"><b>Đồng Nam · Mùa {seasons[season]}</b><br/>{rain?'Đang mưa':'Trời khô'} · {closed?'Tạm ngừng đường thủy':'Đường thủy mở'}<br/>Ví {money(p.balance)}</div>
 {tabs.map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>{go(i);note('')}}>{name}</button>)}
 {p.active&&<p>Hoàn thành chuyến trước khi làm việc.</p>}
 {notice&&<p role="alert">{notice}</p>}
 {tab===0&&<>
 <h3>Đường về làng</h3>
 <p>Từ trục ruộng lúa – vườn cam, rẽ vào sân đình. Xe tải quay đầu tại sân, đi bộ qua cầu tới hai thửa phía đông.</p>
 {gps('Sân đình và kho',village.stop)}{gps('Chợ nông sản',crops.rice.sites[1])}{gps('Bến đò Hồ Sen',landings[1].stop)}
 <article><b>Sổ thu chi</b><p>Thu {money(s.income)} · Chi {money(s.cost)}<br/>Còn lại {money(s.income-s.cost)} · Kho {s.lots.length}/8 lô</p>
 {r&&<p>Phiếu #{r.id} · {r.kg} kg<br/>Tổng bán {money(r.total)} · Hộ Mai 8 kg A {money(r.neighbors*2/3)} · Hộ Bình 5 kg B {money(r.neighbors/3)} · Bạn nhận {money(r.net)}</p>}</article>
 <p>Nhận một thửa miễn phí hoặc thuê đất để chia hai thửa. Qua mục Ruộng để bắt đầu.</p></>}
 {m&&<article><b>{machines[m.type]} · Thửa {m.field+1} · Xăng {m.fuel}/3</b><br/>
 {!m.fuel&&button('Đổ xăng 150 ₫','fuel')}{button('Trả máy '+money(100+50*(3-m.fuel)),'release')}</article>}
 {tab===1&&<>
 {!s.fields.length&&button('Nhận ruộng miễn phí','land')}
 {!s.rented&&(!f||!f.start&&!f.rows)&&button('Thuê đất 1.500 ₫','land',1)}
 {s.rented&&s.fields.length===1&&button('Chia thửa','divide')}
 {s.fields.map((_,i)=><button key={i} aria-pressed={field===i} onClick={()=>choose(i)}>Thửa {i+1}</button>)}
 {f&&<article>
 <b>{f.start?products[f.seed]+' · '+(now<f.due?'Còn '+seconds(f.due)+' giây':'Đến kỳ gặt'):f.rows===7?'Đất đã sẵn sàng':'Làm đất'}</b>
 {(!f.start&&f.rows!==7||now>=f.due)&&<>
 <p>Độ phủ {Math.round([1,2,4].filter(bit=>bit&f.rows).length*100/3)}% · Mỗi luống tốn một vạch xăng.</p>
 {!m?button(!f.start&&p.driver_life?.bank?.tractor?'Dùng máy cày nhà':'Thuê '+machines[+!!f.start]+' 300 ₫','hire',field,+!!f.start):m.field===field&&m.type===+!!f.start?
 [0,1,2].map(j=>button('Luống '+(j+1)+(f.rows&(1<<j)?' ✓':''),'row',field,j,!m.fuel||f.rows&(1<<j)||f.start&&s.lots.length>=8)):<p>Trả máy đang dùng trước khi đổi.</p>}</>}
 {!f.start&&<>
 <p>Giống theo mùa · Đúng vụ thêm 3 kg</p>
 {seeds.map((price,j)=><button key={j} aria-pressed={seed===j} onClick={()=>pick(j)}>{products[j]} {seasonal(j,season)?'✓':''} · {money(price)}</button>)}
 <p>Gieo ngay, chăm sau 20 giây, thu sau {durations[seed]/1000} giây. Dự toán giống, cày, gặt và đóng gói {money(seeds[seed]+1200)}.</p>
 {button('Gieo '+products[seed],'sow',field,seed+(rain?3:0),f.rows!==7)}</>}
 {g&&<><p>Ẩm {g.moisture}% · {f.rain?'Mưa kéo dài':'Khô'} · {g.pest?'Có sâu':'Chưa có sâu'}<br/>Dự thu {g.kg} kg · Ẩm ngoài 30–80% hoặc sâu làm giảm 3 kg mỗi yếu tố. Sau 60 giây vắng mặt, thiệt hại dừng tăng.</p>
 {now<f.due&&<>{button('Tưới 50 ₫','care',field)}{button('Thoát nước 50 ₫','care',field,1)}
 {rain&&!f.rain&&button('Đón nước mưa','care',field,2)}{button('Phòng sâu 100 ₫','care',field,3,f.treated)}</>}</>}
 </article>}</>}
 {tab===2&&['Chuồng gà','Đồng cỏ bò sữa','Ao cá'].map((name,i)=>{
 const pen=s.pens[i];return <article key={name}><b>{name}</b><p>Ca {["chị Mai","anh Bình","chú Tư"][i]} · {30*(i+1)} giây · {products[i+3]} {pen&&'· Còn '+seconds(pen.due)+' giây'}</p>
 {!pen?button('Mở 1.000 ₫','open',i):<>{button('Cho ăn 200 ₫','feed',i,0,pen.fed)}{button('Vệ sinh','clean',i,0,pen.clean)}
 {button('Thu '+products[i+3],'gather',i,0,!pen.fed||!pen.clean||now<pen.due||s.lots.length>=8)}</>}</article>})}
 {tab===3&&<>
 <p>Kho {s.lots.length}/8 · Đơn hợp tác xã ghép 8 kg loại A và 5 kg loại B của hai hộ. Chờ 15 giây rồi thuê xe kéo giao hàng.</p>
 {s.lots.map(l=><article key={l.id}><b>#{l.id} · {products[l.type]} {l.stage>0&&(l.quality?'A':'B')} {l.stage>=2&&l.kg+' kg'}</b>
 <p>{l.cold?'Kho lạnh':'Kho thường'} · {seconds(l.expires)} giây</p>
 {now>=l.expires?button('Hủy lô quá hạn','discard',l.id):l.stage<3?button(['Phân loại','Cân','Đóng gói 100 ₫'][l.stage],['sort','weigh','pack'][l.stage],l.id):<>
 {!l.cold&&button('Kho lạnh +4 phút · 200 ₫','cold',l.id)}
 {l.order==null?<>{button('Bán ngay '+money(payout(l).own),'sell',l.id)}
 {[1,3,5].includes(l.type)&&button('Chuyển kho nghề bán nông sản','stock',l.id)}
 {outlets.map((name,j)=>button(name+' · '+money(payout(l,j).own),'order',l.id,j))}</>:<>
 <p>{outlets[l.order]} · {seconds(l.ready)} giây · Phần bạn {money(payout(l,l.order).own)}</p>
 {!m?button('Thuê Xe kéo 300 ₫','hire',0,2):m.type!==2?<p>Trả máy để thuê xe kéo.</p>:<>
 {button(closed?'Phà tạm ngừng':'Giao qua phà','ship',l.id,+closed,closed||now<l.ready||!m.fuel)}
 {button('Đi đường bộ −300 ₫','ship',l.id,2,now<l.ready||!m.fuel)}</>}</>}</>}</article>)}</>}
 {tab===4&&<>
 <p>Mỗi đoàn chiếm một ca 20 giây. Nhận khách thăm vườn trong vòng 30 giây quanh kỳ thu hoạch. Đò nghỉ khi mưa hoặc ngoài giờ chạy.</p>
 {!t?<><label>Số khách <select value={guests} onChange={e=>party(+e.target.value)}>{[1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label>
 {tours.map((name,i)=>button(name+' · '+capacity[i]+' chỗ','book',i,guests,guests>capacity[i]||i===2&&closed||i===1&&!(s.harvest>now-30000||s.fields.some(a=>Math.abs(a.due-now-20000)<=30000))))}</>:<article>
 <b>{tours[t.type]} · {t.count} khách · Trống {capacity[t.type]-t.count}</b><p>Còn {seconds(t.due)} giây</p>
 {button('Ghép thêm một khách','join',0,0,now>=t.due||t.count>=capacity[t.type]||t.type===2&&closed)}
 {button('Hoàn tất đón khách','host',0,+(t.type===2&&closed),now<t.due||t.type===2&&closed)}
 {button('Hủy lịch','cancel')}</article>}{gps('Bến đò',landings[1].stop)}</>}
 </section>
}
