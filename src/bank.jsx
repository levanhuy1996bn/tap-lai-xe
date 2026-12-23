import React,{useEffect,useState} from 'react';
import {money} from './game/career.js';
import {bankNow} from './game/bank-clock.js';
import {freshBank,accounts,roles80,clients,assets,branch,policies,premium,exclusions,credit,savings,dueSavings,labels80,period} from './game/bank.js';
import './bank.css';

const tabs=['Tài khoản','Tiết kiệm','Vay vốn','Bảo hiểm','Ca làm','Sổ tiền'];
function Select({name,options,value,set}){
 return <label>{name} <select aria-label={name} value={value} onChange={e=>set(+e.target.value)}>
 {options.map((t,i)=><option key={i} value={i}>{t}</option>)}</select></label>
}
function seconds(end,now){return Math.max(0,Math.ceil((end-now)/1000))}
export function Reminder({p,online}){
 const [,tick]=useState(0),d=p.driver_life?.bank?.loan;
 useEffect(()=>{if(d){const t=setInterval(()=>tick(v=>v+1),1000);return ()=>clearInterval(t)}},[d]);
 if(!d)return null;
 const sec=seconds(d.due,bankNow(p,online));
 return sec<=15?<p role="status">Ngân hàng · {assets[d.asset]} · {sec?'Còn '+sec+' giây':'Đến hạn'} · {money(Math.min(d.part,d.left))}</p>:null;
}
export default function Bank({p,act,busy,online,directions,vehicle,status,verify}){
 const [tab,go]=useState(0),[now,tick]=useState(()=>bankNow(p,online)),[ask,confirm]=useState(),[notice,say]=useState('');
 const [from,select]=useState(0),[to,dest]=useState(1),[amount,input]=useState('1000');
 const [goal,target]=useState(0),[term,choose]=useState(0),[auto,repeat]=useState(false);
 const [asset,pick]=useState(0),[policy,show]=useState(0),[doc,attach]=useState('');
 const b=p.driver_life?.bank??freshBank(),a=b.accounts,d=b.loan,t=b.save,c=b.cover[policy],w=b.shift,n=Number(amount);
 const valid=/^[1-9]\d{0,8}$/.test(amount),due=d&&Math.min(d.left,d.part),fund=t&&savings(t,now);
 const foot=vehicle.onFoot,near=foot&&Math.hypot(foot.x-branch.x,foot.z-branch.z)<5;
 useEffect(()=>{const timer=setInterval(()=>tick(bankNow(p,online)),400);return ()=>clearInterval(timer)},[p,online]);
 async function send(key){
  confirm(null);say('');
  const next=await act('bank',key);
  if(next){say('Đã ghi biên lai #'+next.revision);attach('');tick(bankNow(next,online))}
  else say(navigator.onLine?'Chưa thực hiện. Kiểm tra hạn, điều kiện và số dư.':'Mất mạng. Kiểm tra biên lai trước khi thử lại.');
 }
 const btn=(title,op,i=0,value=0,v=0,off=false,detail)=>{
  const key=[op,i,value,v].join(':');
  return <button key={key} disabled={!!(busy||off)} onClick={()=>detail?confirm({key,detail,rev:p.revision}):send(key)}>{title}</button>
 };
 const valueBox=<label>Số tiền ₫ <input aria-label="Số tiền" inputMode="numeric" value={amount} maxLength={9} onChange={e=>{input(e.target.value);confirm(null)}}/></label>;
 const pending=dueSavings(t,now),schedule=t&&now<t.end&&pending&&a[0]>=t.unit;
 const attempted=React.useRef('');
 useEffect(()=>{
  const key=p.revision+'-'+pending;
  if(schedule&&!busy&&!ask&&attempted.current!==key&&(!online||navigator.onLine)){
   attempted.current=key;send('sync:0:0:0');
  }
 },[schedule,busy,p.revision,pending,ask]);
 const clock=online?'Đồng hồ máy chủ chạy cả khi thoát game.':'Hồ sơ khách chỉ tính thời gian mở game. Đổi giờ máy không đổi kỳ hạn.';
 const ledger=p.transactions??p.history?.map(h=>({amount:h.reward}))??[],income=ledger.reduce((sum,r)=>sum+Math.max(0,r.amount),0),expense=ledger.reduce((sum,r)=>sum-Math.min(0,r.amount),0);
 return <section className="bank80">
 <strong>{near?(foot.x>403?'ATM':'Quầy'):'Trực tuyến'} · An Bình</strong>
 <div>{tabs.map((s,i)=><button key={s} aria-pressed={tab===i} onClick={()=>{go(i);confirm(null);say('')}}>{s}</button>)}</div>
 {online&&<><button disabled={busy} onClick={verify}>Đối chiếu máy chủ</button>{status&&<p>{status}</p>}</>}
 {notice&&<p role="status">{notice}</p>}
 {d&&<p className="due80">{assets[d.asset]} · {money(due)} · {now>=d.due?'Đến hạn':'Còn '+seconds(d.due,now)+' giây'}{p.balance<due&&' · Thiếu '+money(due-p.balance)}</p>}
 {ask?<article><b>Xác nhận giao dịch</b><p>{ask.detail}</p>
 <button disabled={busy||ask.rev!==p.revision} onClick={()=>send(ask.key)}>Xác nhận</button><button onClick={()=>confirm(null)}>Hủy</button></article>:<>
 {tab===0&&<>
 {accounts.map((s,i)=><button className="account80" key={s} aria-pressed={i===from} onClick={()=>{select(i);if(i===to)dest(from)}}>{s} · {money(a[i])}</button>)}
 {valueBox}
 {btn('Nộp từ ví','in',from,n,0,!valid||p.balance<n,'Ví → '+accounts[from]+' · '+money(n))}
 {btn('Rút về ví','out',from,n,0,!valid||a[from]<n,accounts[from]+' → Ví · '+money(n))}
 <Select name="Người nhận" options={accounts} value={to} set={dest}/>
 {btn('Chuyển tiền','wire',from,n,to,!valid||from===to||a[from]<n,accounts[from]+' → '+accounts[to]+' · '+money(n))}
 <p>Ba tài khoản riêng của hồ sơ. Quỹ sinh hoạt và cọc giữ hộ vẫn quản lý riêng.</p>
 <button onClick={()=>directions(branch.stop)}>↗ Quầy và ATM An Bình</button>
 </>}
 {tab===1&&<>
 <p>{clock} Một kỳ dài 60 giây. Lãi đơn 1% mỗi kỳ đủ. Rút sớm nhận lại gốc.</p>
 {!t?<><Select name="Mục tiêu" options={assets} value={goal} set={target}/>
 {valueBox}<Select name="Kỳ hạn" options={['1 kỳ','2 kỳ','4 kỳ']} value={term} set={choose}/>
 <label><input type="checkbox" checked={auto} onChange={e=>repeat(e.target.checked)}/> Gửi thêm mỗi kỳ từ Cá nhân</label>
 <p>Cá nhân {money(a[0])} · Tối thiểu 100 ₫</p>
 {valid&&<p>Dự nhận {money(savings({unit:n,count:auto?[1,2,4][term]:1,term:[1,2,4][term],end:0},now).value)} nếu gửi đủ.</p>}
 {btn('Mở tiết kiệm','save',goal,n,term+(auto?3:0),!valid||n<100||a[0]<n,'Mỗi lần '+money(n)+' · '+[1,2,4][term]*60+' giây. Gửi định kỳ khi mở Ngân hàng, không truy thu sau đáo hạn.')}</>:<>
 <article><b>{assets[t.goal]} · {seconds(t.end,now)} giây</b>
 <p>Gốc {money(t.unit*t.count)} · Lãi {money(fund.interest)}<br/>Đã gửi {t.count} lần · {t.auto?'Định kỳ':'Một lần'}</p>
 {pending>0&&now<t.end&&<p>Chờ gửi {pending} kỳ · Cần {money(t.unit*pending)} trong Cá nhân.</p>}
 {btn(fund.mature?'Nhận gốc và lãi':'Tất toán sớm','close',0,0,0,false,'Chuyển '+money(fund.value)+' về tài khoản Cá nhân.')}</article></>}
 </>}
 {tab===2&&<>
 <p>{clock} Trả từ ví mỗi 60 giây. Không tự trừ, không phạt trễ, không lãi chồng. Trả sớm giữ nguyên tổng tiền.</p>
 {!d?<><Select name="Tài sản" options={assets} value={asset} set={pick}/>
 <p>Ngân hàng giao tài sản trực tiếp. Lãi cố định 1% vốn vay mỗi kỳ. {asset===0?'Xe về gara, yêu cầu '+(p.owned.includes('dat-city-bike')?1400:50)+' XP.':asset===2?'Miễn phí thuê máy cày tại Đồng Nam, vẫn trả xăng và phí trả máy.':'Nhà được thêm vào hồ sơ.'}</p>
 {[0,1,2,3].map(i=>{
  const q=credit(p,asset,i),owned=[p.owned.includes('vf3'),p.homes.includes('tile'),b.tractor][asset];
  return <article key={i}><b>{i<2?20:40}% · {q.terms} kỳ</b><p>Giá {money(q.price)} · Trả trước {money(q.down)}<br/>Mỗi kỳ tối đa {money(q.part)} · Tổng {money(q.total)}</p>
  {btn('Chọn gói '+(i+1),'loan',asset,0,i,owned||p.active||p.balance<q.down||!asset&&p.xp<(p.owned.includes('dat-city-bike')?1400:50),assets[asset]+' · Trả ngay '+money(q.down)+', còn '+money(q.debt)+' trong '+q.terms+' kỳ. '+clock)}</article>})}</>:<>
 <p>Còn nợ {money(d.left)} · {Math.ceil(d.left/d.part)} kỳ</p>
 {Array.from({length:Math.ceil(d.left/d.part)},(_,j)=><div key={j}>+{seconds(d.due+j*period,now)} giây · {money(Math.min(d.part,d.left-j*d.part))}</div>)}
 {btn('Trả một kỳ','pay',0,0,0,p.balance<due,'Trả '+money(due))}
 {btn('Trả hết','settle',0,0,0,p.balance<d.left,'Trả '+money(d.left))}
 {btn('Xin giãn một kỳ','defer',0,0,0,d.deferred||p.balance>=due)}</>}
 </>}
 {tab===3&&<>
 <Select name="Bảo hiểm" options={policies} value={policy} set={i=>{show(i);attach('')}}/>
 {policy===0&&!c&&<p>Chọn xe cơ giới nguyên vẹn, chưa mua bảo hiểm cứu hộ.</p>}
 <p>{exclusions[policy]} Mỗi gói bảo vệ một sự kiện phát sinh sau khi mua.</p>
 {!c?[0,1].map(j=>{const q=premium(policy,j);return <article key={j}><b>{j?'Mở rộng':'Cơ bản'} · {money(q.fee)}</b><p>Tự trả {money(q.excess)} · Tối đa {money(q.limit)}</p>
 {btn('Mua '+(j?'mở rộng':'cơ bản'),'policy',policy,0,j,p.balance<q.fee,policies[policy]+' · '+money(q.fee)+' · '+exclusions[policy])}</article>}):<article>
 <b>Đang bảo vệ {c.asset??policies[policy]}</b><p>Tự trả {money(c.excess)} · Trần {money(c.limit)}</p>
 {!c.bill?<p>Chưa có hóa đơn đủ điều kiện.</p>:<>
 <p>Hóa đơn #{c.bill.rev} · {money(c.bill.amount)}</p>
 {c.review!=null?btn('Xem kết quả · '+seconds(c.review,now)+' giây','review',policy,0,0,now<c.review):<>
 {c.reason&&<p role="alert">Từ chối do thiếu hoặc sai số hóa đơn. Đính kèm đúng chứng từ để xét lại.</p>}
 <button onClick={()=>attach(String(c.bill.rev))}>Đính kèm hóa đơn</button>
 <label>Số hóa đơn <input value={doc} maxLength={9} onChange={e=>attach(e.target.value.replace(/\D/g,''))}/></label>
 {btn(c.reason?'Bổ sung chứng từ':'Yêu cầu bồi thường','claim',policy,+doc)}</>}</>}
 </article>}
 {b.cases.map(a=><p key={a.bill.rev}>{policies[a.type]} #{a.bill.rev} · {a.paid?'Đã nhận '+money(a.paid):'Không vượt mức tự trả'}</p>)}
 </>}
 {tab===4&&<>
 <p>Mỗi ca chỉ mở hồ sơ NPC được giao. Không tự xét hồ sơ của mình. Quyết định đúng nhận 500 ₫.</p>
 {!w?roles80.map((r,j)=>btn(r,'shift',j,0,0,p.active||lifeBusy(p))):<article>
 <b>{roles80[w.role]} · {clients[w.role]} #{w.caseNo}</b>
 <p>{[['Sai tên người nhận','Tên và số tài khoản khớp'],['Thiếu tiền trả trước','Đủ vốn và dư thu nhập'],['Hóa đơn trùng','Hóa đơn hợp lệ, đúng gói']][w.role][w.caseNo%2]} · {seconds(w.ready,now)} giây</p>
 {[0,1].map(j=>btn(j?'Chấp thuận':'Từ chối', 'decide',w.role,w.caseNo,j,now<w.ready))}</article>}
 {b.decisions.map(r=><p key={r.caseNo}>{clients[r.role]} #{r.caseNo} · {r.decision?'Chấp thuận':'Từ chối'} · {money(r.pay)}</p>)}
 </>}
 {tab===5&&<>
 <p>{ledger.length} giao dịch ví gần nhất · Vào {money(income)} · Ra {money(expense)} · Ròng {money(income-expense)}</p>
 {t&&<p>Tiết kiệm đáo hạn sau {seconds(t.end,now)} giây{t.auto&&t.count<t.term&&now<t.end&&' · Lần gửi kế tiếp '+money(t.unit)+' sau '+seconds(t.start+t.count*period,now)+' giây'+(a[0]<t.unit?' · Thiếu tiền Cá nhân':'')}</p>}
 <p>Tài khoản {money(a.reduce((x,y)=>x+y,0))} · Tiết kiệm {money(fund?.value??0)} · Nợ {money(d?.left??0)}</p>
 {b.receipts.map(r=><article key={r.id}><b>#{r.rev} · {labels80[r.op]}</b><br/>{['in','out','wire'].includes(r.op)&&accounts[r.i]}{r.op==='wire'&&' → '+accounts[r.v]} {money(r.value)}<br/>Ví {money(r.delta)}</article>)}
 </>}
 </>}</section>
}
function lifeBusy(p){return p.driver_life?.work?.shift}
