import {pathway,enterpriseReport} from './game/enterprise.js';
import React,{useEffect,useState} from 'react';
import {branches,logos,validName,fleetTotals,fleetLimit,hoursUsed} from './game/carrier.js';
import {Anchor,Compass,Plane,ArrowLeft,Clock,Flower2,Coffee,Utensils,Store,Wrench,Fuel,Truck} from 'lucide-react';
import {market,money} from './game/career.js';
import {canFound,scale,renters,rentQuote,fleetCareCost,routes,haulVehicle,haulRoutes,fleetSlot,hiringCost,transportQuote,companies,drivers,staff,capital,canAssign,hired,forecast,classNames,shiftMs} from './game/business.js';
import './business.css';

const icons={transport:Truck,flowers:Flower2,tea:Coffee,cafe:Utensils,shop:Store,garage:Wrench,fuel:Fuel,delivery:Truck};
const entries=Object.entries(companies).sort(([,a],[,b])=>a.xp-b.xp);
const displayTime=ms=>new Date(ms).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
function breakdown(row,costLabel='Chi phí vận hành'){
  return <dl className="biz-figures">
    <div><dt>Doanh thu</dt><dd>{money(row.gross)}</dd></div>
    <div><dt>{costLabel}</dt><dd>−{money(row.expenses)}</dd></div>
    {row.wage>0&&<><div><dt>Lương nhân viên</dt><dd>−{money(row.wage)}</dd></div>
      {row.travel>0&&<div><dt>Chi phí xe</dt><dd>−{money(row.travel)}</dd></div>}</>}
    <div><dt>Lãi ròng</dt><dd>+{money(row.net)}</dd></div>
  </dl>;
}
function Rentals({p,busy,act,now,leases}){
  const fleet=market(p).fleet;
  const options=fleet.filter(v=>canAssign(p,v.id));
  const [chosen,choose]=useState('');
  const [term,setTerm]=useState('2');
  const [note,setNote]=useState('');
  const vehicle=options.find(v=>v.id===chosen)??options[0];
  const quote=vehicle&&rentQuote(p,vehicle.id,term);
  const name=id=>fleet.find(v=>v.id===id)?.label??id;
  async function send(action,key){
    setNote('');
    const next=await act(action,key);
    if(next)setNote(action==='rent_out'?'Đã bàn giao xe cho '+renters[term].name+'.':
      'Đã nhận lại xe, hoàn cọc cho khách và cộng '+money(next.balance-p.balance)+' vào ví.');
  }
  return <section className="biz-main">
    <header><h2>Cho thuê xe</h2><span>{leases.length} hợp đồng</span></header>
    <p>Khách đặt cọc riêng. Khi hết hạn, nhận lại xe để hoàn cọc và thu lãi. Xe sẽ bị khóa đến khi bạn nhận lại.</p>
    {note&&<p role="status">{note}</p>}
    {leases.map(s=><article className="fleet-driver" key={s.vehicle}>
      <header><h3>{name(s.vehicle)}</h3><strong>{now>=s.due?'Chờ nhận xe':'Đang cho thuê'}</strong></header>
      <b>{renters[s.hours].name} · {s.hours} giờ</b>
      <small>Hẹn trả lúc {displayTime(s.due)} · Giờ Việt Nam</small>
      <progress max={s.hours*3600000} value={Math.max(0,Math.min(s.hours*3600000,s.hours*3600000+now-s.due))}/>
      <div className="biz-row">Cọc giữ hộ <b>{money(s.deposit)}</b></div>
      {breakdown(s,'Khấu hao')}
      <button disabled={busy||now<s.due} className="biz-action" onClick={()=>send('rent_return',s.vehicle+':'+s.id)}>
        {now<s.due?'Còn '+Math.ceil((s.due-now)/60000)+' phút':'Nhận lại xe và lãi '+money(s.net)}</button>
    </article>)}
    <h3>Hợp đồng mới</h3>
    {vehicle?<><div className="biz-team">
      <label>Xe dự phòng<select value={vehicle.id} disabled={busy} onChange={e=>choose(e.target.value)}>
        {options.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}
      </select></label>
      <label>Khách thuê<select value={term} disabled={busy} onChange={e=>setTerm(e.target.value)}>
        {Object.entries(renters).map(([hours,r])=><option key={hours} value={hours}>{r.name} · {hours} giờ · {r.trip}</option>)}
      </select></label>
    </div>
    <div className="biz-row">Cọc khách gửi <b>{money(quote.deposit)}</b></div>
    {breakdown(quote,'Khấu hao')}
    <small>Khấu hao 20% tiền thuê. Nếu xe đang rao bán, tin sẽ được gỡ khi cho thuê.</small>
    <button className="biz-action" disabled={busy} onClick={()=>{
      if(window.confirm('Cho '+renters[term].name+' thuê '+vehicle.label+' trong '+term+' giờ thực với lãi '+money(quote.net)+'?'))
        send('rent_out',vehicle.id+':'+term);
    }}>Cho thuê · {term} giờ</button></>:<p>Cần xe dự phòng còn năng lượng và sử dụng được. Xe khởi đầu, xe đang lái hoặc đang chạy ca không thể cho thuê.</p>}
    <h3>Sổ cho thuê</h3>
    {Object.entries(p.business??{}).filter(([key,s])=>key.startsWith('rental_')&&s.count).map(([key,s])=>
      <details key={key}><summary>{name(s.last.vehicle)} · {s.count} lượt · Lãi {money(s.gross-s.expenses)}</summary>
        <p>Gần nhất · {renters[s.last.hours].name} · {displayTime(s.last.due)} · Đã hoàn cọc {money(s.last.deposit)}</p>
        {breakdown(s.last,'Khấu hao')}
      </details>)}
    {!Object.entries(p.business??{}).some(([key,s])=>key.startsWith('rental_')&&s.count>0)&&<small>Chưa có hợp đồng đã tất toán.</small>}
  </section>;
}
function FleetDriver({id,p,now,act,busy}){
  const driver=drivers[id],job=p.business[fleetSlot(id)],shift=job?.shift;
  const [route,routeTo]=useState(haulRoutes(id)[0]);
  const [chosen,choose]=useState('');
  const fleet=market(p).fleet;
  const options=fleet.filter(v=>haulVehicle(id,route,v.id)&&canAssign(p,v.id));
  const vehicle=options.find(v=>v.id===chosen)??options[0];
  const name=id=>fleet.find(v=>v.id===id)?.label??id;
  const quote=shift??transportQuote(p,id,route);
  const plan=routes[shift?.route??route];
  const due=shift?.due<=now;
  const hours=hoursUsed(job,now);
  const capped=hours+plan.hours>fleetLimit;
  const cost=hiringCost(p,id);
  const elsewhere=!shift&&hired(p,id);
  const [note,setNote]=useState('');
  async function send(action,key){
    setNote('');
    const result=await act(action,key);
    if(result)setNote(action==='payout'?'Đã cộng '+money(result.balance-p.balance)+' vào ví.':
      action==='recruit'?'Đã tuyển '+driver.name+'.':'Đã giao xe cho '+driver.name+'.');
  }
  return <article className="fleet-driver">
    <header><div><small>{(shift?.route??route)==='port'?'Chỉ xe tải C1':classNames[driver.specialty]}</small><h3>{driver.name}</h3></div>
      <strong>{shift?due?'Chờ nhận lãi':'Đang chạy':elsewhere?'Bận tại cơ sở khác':job?'Sẵn sàng':'Ứng viên'}</strong></header>
    {note&&<p role="status">{note}</p>}
    {!job?<><p>Hoàn phí tuyển sau khoảng {Math.ceil(cost/Math.max(...haulRoutes(id).map(r=>transportQuote(p,id,r).net)))} ca lãi cao nhất ở bậc đầu, chưa tính vốn xe.</p><p>{haulRoutes(id).map(r=>routes[r].label).join(' · ')}<br/>{options.length?'Có '+options.length+' xe phù hợp':'Cần thêm xe dự phòng phù hợp để chạy ca'}</p>
      <button className="biz-action" disabled={busy||elsewhere||p.balance<cost} onClick={()=>{
        if(window.confirm('Tuyển '+driver.name+' với phí một lần '+money(cost)+'?'))send('recruit',id);
      }}>{p.balance<cost?'Thiếu '+money(cost-p.balance):'Tuyển · '+money(cost)}</button></>:<>
      <small>Đã giao {hours}/{fleetLimit} giờ hôm nay · Đặt lại lúc 0 giờ Việt Nam</small>
      <p>{job.count} ca hoàn tất · Bậc {quote.level+1}/6 · Lãi tích lũy {money(job.gross-job.expenses)}</p>
      {shift?<><b>{plan.label} · {name(shift.vehicle)}</b>
        <progress max={plan.hours*3600000} value={Math.max(0,Math.min(plan.hours*3600000,plan.hours*3600000+now-shift.due))}/>
        <small>Về lúc {displayTime(shift.due)} · Giờ Việt Nam</small></>:
        <div className="biz-team">
          <label>Tuyến<select value={route} disabled={busy||elsewhere} onChange={e=>routeTo(e.target.value)}>
            {haulRoutes(id).map(r=><option key={r} value={r}>{routes[r].label} · {routes[r].hours} giờ</option>)}
          </select></label>
          <label>Xe dự phòng<select value={vehicle?.id??''} disabled={!vehicle||busy||elsewhere} onChange={e=>choose(e.target.value)}>
            {!vehicle&&<option value="">Chưa có xe phù hợp</option>}
            {options.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}
          </select></label>
        </div>}
      {quote.branch&&<small>Doanh thu đã gồm {money(quote.bonus)} từ chi nhánh {branches[quote.branch].name}</small>}
      {breakdown(quote)}
      <p>Lãi mỗi giờ · {money(Math.floor(quote.net/plan.hours))}</p>
      {shift?<button className="biz-action" disabled={busy||!due} onClick={()=>send('payout',id+':'+shift.id)}>
        {due?'Nhận lãi · '+money(quote.net):'Còn '+Math.min(plan.hours*60,Math.ceil((shift.due-now)/60000))+' phút'}</button>:
        <button className="biz-action" disabled={busy||!vehicle||elsewhere||capped} onClick={()=>{
          if(window.confirm('Giao '+vehicle.label+' cho '+driver.name+' trong '+plan.hours+' giờ? Xe chỉ được trả sau khi nhận lãi.'))
            send('haul',[id,vehicle.id,route].join(':'));
        }}>{capped?'Không đủ giờ cho tuyến này':'Giao tuyến · '+plan.hours+' giờ'}</button>}
      {job.last&&<details><summary>Ca trước · {routes[job.last.route].label} · {name(job.last.vehicle)}</summary>{breakdown(job.last)}</details>}
    </>}
  </article>;
}
const brandIcons={truck:Truck,compass:Compass,anchor:Anchor,wings:Plane};
const logoNames={truck:'Xe tải',compass:'La bàn',anchor:'Mỏ neo',wings:'Máy bay'};
function FleetOffice({p,busy,act,totals}){
  const company=p.business.transport;
  const [name,setName]=useState(company.name??'');
  const [logo,setLogo]=useState(company.logo??'truck');
  const [note,notify]=useState('');
  const clean=name.normalize('NFC').trim().replace(/ +/g,' ');
  const valid=validName(clean);
  const mult=scale(p);
  return <div className="fleet-office">
    <details>
      <summary>Tên và logo công ty</summary>
      <form onSubmit={async e=>{
        e.preventDefault();
        if(!valid||busy)return;
        notify('');
        if(await act('brand',logo+':'+clean)){setName(clean);notify('Đã lưu tên và logo công ty.')}
      }}>
        <label>Tên công ty<input value={name} onChange={e=>{setName(e.target.value);notify('')}} placeholder="Vận tải Sao Việt" maxLength={28}/></label>
        <small>3–28 ký tự, bắt đầu bằng chữ hoặc số. Có thể dùng dấu chấm, gạch ngang và &amp;.</small>
        <div className="fleet-logos" role="group" aria-label="Logo công ty">
          {logos.map(key=>{
            const Icon=brandIcons[key];
            return <button type="button" key={key} disabled={busy} aria-label={logoNames[key]} aria-pressed={logo===key}
              onClick={()=>{setLogo(key);notify('')}}><Icon size={24}/></button>;
          })}
        </div>
        <button className="biz-action" disabled={busy||!valid||(company.name===clean&&company.logo===logo)}>Lưu tên và logo</button>
        {note&&<p role="status">{note}</p>}
      </form>
    </details>
    <details>
      <summary>Thu chi đội xe · {totals.count} ca đã nhận lãi</summary>
      {breakdown(totals,'Vận hành và chi phí cũ')}
      <div className="biz-row">Vốn, tuyển dụng và chi nhánh <b>{money(totals.investment)}</b></div>
      <div className="biz-row">Sau đầu tư <b>{money(totals.profit)}</b></div>
      <small>Lương và chi phí xe trước Bản 51 nằm trong chi phí cũ. Bảo dưỡng thủ công tính riêng trong ví.</small>
    </details>
    <details>
      <summary>Chi nhánh · {Object.keys(company.branches??{}).length}/3</summary>
      <p>Chi nhánh tăng doanh thu các ca mới trên tuyến tương ứng. Số ca mở khóa tính chung cả đội xe.</p>
      <div className="fleet-branches">
        {Object.entries(branches).map(([key,b])=>{
          const cost=b.cost*mult,owned=company.branches?.[key],missing=b.runs-totals.count;
          return <article key={key}>
            <b>{b.name}</b><small>{b.routes.map(r=>routes[r].label).join(' · ')}</small>
            <strong>+{money(b.bonus*mult)}/ca</strong>
            <small>{owned?'Đã đầu tư ':missing>0?'Còn '+missing+' ca · ':'Vốn '}{money(cost)}</small>
            <button className="biz-action" disabled={busy||!!owned||missing>0||p.balance<cost} onClick={()=>{
              if(window.confirm('Mở chi nhánh '+b.name+' với '+money(cost)+'?'))act('branch',key);
            }}>{owned?'Đang hoạt động':missing>0?'Cần '+b.runs+' ca':p.balance<cost?'Thiếu '+money(cost-p.balance):'Mở chi nhánh'}</button>
          </article>;
        })}
      </div>
    </details>
  </div>;
}
function CareerPath({p,kind}){
  const {roles,qualified,salary}=pathway(p,kind);
  const lead=roles[0];
  return <section className="biz-path">
    <b>{qualified?'Trưởng ca · '+lead.name:lead.name+' · '+lead.points+'/6 điểm'}</b>
    <progress max={6} value={Math.min(6,lead.points)} aria-label="Tay nghề mở cơ sở"/>
    <small>{roles.map(r=>r.name+' ('+r.points+')').join(' · ')}</small>
    {!p.business?.[kind]&&<p>{canFound(p,kind)?'Đã đủ điều kiện nghề. Chuẩn bị vốn để mở cơ sở.':
      'Đạt 6 điểm ở một nghề trên hoặc '+companies[kind].xp+' XP lái xe để mở cơ sở.'}</p>}
    <small>Lương cá nhân từ các nghề này · {money(salary)}</small>
  </section>;
}

function Report({p,select}){
  const {rows,total}=enterpriseReport(p);
  return <details className="biz-report">
    <summary>Sổ tổng hợp · 8 mô hình kinh doanh</summary>
    <small>Chỉ tính ca đã nhận tiền. Chi phí ca gồm lương NPC và đi lại. Cho thuê xe được theo dõi riêng.</small>
    <div className="biz-row">Doanh thu <b>{money(total.gross)}</b></div>
    <div className="biz-row">Chi phí ca <b>{money(total.costs)}</b></div>
    <div className="biz-row">Lãi hoạt động <b>{money(total.net)}</b></div>
    <div className="biz-row">Vốn, tuyển dụng và chi nhánh <b>{money(total.investment)}</b></div>
    <div className="biz-row">Sau đầu tư <b>{money(total.profit)}</b></div>
    <div className="biz-row">Lương cá nhân <b>{money(total.salary)}</b></div>
    <small>Lương được ghi riêng từ bản 66.9. Vốn và chi phí đã hạch toán sẽ không bị trừ lại.</small>
    <div className="biz-report-list">{rows.map(row=><button key={row.kind} onClick={()=>select(row.kind)}>
      <b>{companies[row.kind].name}</b>
      <small>Thu {money(row.gross)} · Chi {money(row.costs)}</small>
      <small>Lãi {money(row.net)} · Lương cá nhân {money(row.salary)}</small>
    </button>)}</div>
  </details>;
}

function Transport({p,busy,act,now}){
  const open=p.business?.transport,cost=capital(p,'transport');
  const team=Object.keys(drivers).filter(id=>p.business?.[fleetSlot(id)]);
  const shifts=team.map(id=>p.business[fleetSlot(id)].shift).filter(Boolean);
  const total=field=>shifts.reduce((sum,s)=>sum+s[field],0);
  const service=market(p).fleet.filter(v=>fleetCareCost(p,v.id)>0);
  const totals=open&&fleetTotals(p.business);
  const Logo=brandIcons[open?.logo]??Truck;
  return <section className="biz-main">
    <header><div><small>ĐIỀU HÀNH ĐỘI XE</small><h2 className="fleet-name">{open?.name??companies.transport.name}</h2></div><Logo size={32}/></header>
    <CareerPath p={p} kind="transport"/>
    <p>Tối đa 4 tài xế, mỗi người chạy một ca tại một thời điểm. Giới hạn 12 giờ giao tuyến mỗi ngày theo giờ Việt Nam. Ca vẫn chạy khi thoát game và không tự lặp.</p>
    {!open?<><div className="biz-row">Vốn thành lập <b>{money(cost)}</b></div>
      <p>Chi phí tuyển riêng từ {money(hiringCost(p,'an'))}. Chuẩn bị xe dự phòng trước khi phân công.</p>
      <h3>Ví dụ · Tuyến nội thành 2 giờ</h3>{breakdown(transportQuote(p,'an','local'))}
      <button className="biz-action" disabled={busy||!canFound(p,'transport')||p.balance<cost} onClick={()=>{
        if(window.confirm('Mở công ty vận tải với '+money(cost)+'?'))act('invest','transport');
      }}>{!canFound(p,'transport')?'Chưa đủ tay nghề hoặc XP':p.balance<cost?'Thiếu '+money(cost-p.balance):'Thành lập · '+money(cost)}</button></>:<>
      <div className="biz-row"><b>{team.length}/4 tài xế</b><span>Sau đầu tư · {money(totals.profit)}</span></div>
      <FleetOffice {...{p,busy,act,totals}}/>
      {shifts.length>0&&<details open><summary>Dự toán {shifts.length} ca đang giao</summary>
        {breakdown(Object.fromEntries(['gross','expenses','wage','travel','net'].map(k=>[k,total(k)])))}</details>}
      {service.length>0&&<details><summary>Bảo dưỡng xe dự phòng · {service.length} xe</summary>
        {service.map(v=>{
          const cost=fleetCareCost(p,v.id);
          return <button key={v.id} className="biz-action" disabled={busy||p.balance<cost}
            onClick={()=>{if(window.confirm('Sửa và nạp đầy '+v.label+' với '+money(cost)+'?'))act('fleetcare',v.id)}}>
            {v.label} · {money(cost)}</button>;
        })}</details>}
      <p>Xe cần còn năng lượng và hoạt động được. Xe khởi đầu, xe đang chọn và xe chạy ca khác được giữ lại. Mỗi 3 ca tăng một bậc, tối đa 6 bậc.</p>
      {Object.keys(drivers).map(id=><FleetDriver key={id} {...{id,p,busy,act,now}}/>)}
    </>}
  </section>;
}

function Operation({p,kind,busy,act,now}){
  const company=companies[kind],shop=p.business?.[kind],shift=shop?.shift;
  const [driver,chooseDriver]=useState('');
  const [vehicle,chooseVehicle]=useState('');
  const options=market(p).fleet.filter(v=>canAssign(p,v.id));
  const vehicleName=id=>market(p).fleet.find(v=>v.id===id)?.label??id;
  const required=kind==='delivery';
  const employee=Object.hasOwn(staff,driver);
  const team=(!employee&&!!driver)||required;
  const ready=employee?!hired(p,driver):!team||driver&&vehicle&&!hired(p,driver)&&canAssign(p,vehicle);
  const quote=shift??(ready?forecast(p,kind,driver||null,vehicle||null):null);
  const cost=capital(p,kind);
  const due=shift?.due<=now;
  const [note,notify]=useState('');
  async function execute(action,key){
    notify('');
    const result=await act(action,key);
    if(!result)return;
    if(action==='settle'){
      notify('Đã cộng '+money(result.balance-p.balance)+' vào ví.'+(staff[shift.driver]?' Nhân viên đã sẵn sàng.':shift.driver?' Xe và tài xế đã sẵn sàng cho ca mới.':''));
      chooseDriver('');chooseVehicle('');
    }
  }
  return <section className="biz-main">
    <header><div><small>{company.service}</small><h2>{company.name}</h2></div>
      <span><Clock size={16}/>Ca 4 giờ thực</span></header>
    {note&&<p role="status">{note}</p>}
    <CareerPath p={p} kind={kind}/>
    {!shop?<><p>{required?'Cần thuê tài xế và phân một xe dự phòng cho mỗi ca.':'Tự vận hành, thuê nhân viên tại chỗ hoặc giao thêm hàng bằng xe dự phòng.'}</p>
      <div className="biz-row"><span>Vốn mở cơ sở</span><b>{money(cost)}</b></div>

      <h3>{required?'Ví dụ với Minh An và xe điện':'Dự kiến mỗi ca tự vận hành'}</h3>
      {breakdown(required?forecast(p,kind,'an','dat-ebike'):forecast(p,kind))}
      <button className="biz-action" disabled={busy||p.balance<cost||!canFound(p,kind)}
        onClick={()=>{if(window.confirm('Mở '+company.name+' với '+money(cost)+'? Vốn đầu tư sẽ trừ ngay vào ví.'))execute('invest',kind)}}>
        {!canFound(p,kind)?'Chưa đủ tay nghề hoặc XP':p.balance<cost?'Còn thiếu '+money(cost-p.balance):'Mở cơ sở · '+money(cost)}</button>
    </>:<>
      {shift?<><h3>{due?'Đã hết ca':'Đang hoạt động'}</h3>
        <progress max={shiftMs} value={Math.min(shiftMs,Math.max(0,shiftMs+now-shift.due))}/>
        <p>{staff[shift.driver]?.name??(shift.driver?drivers[shift.driver].name+' · '+vehicleName(shift.vehicle):'Tự vận hành')}<br/>Kết ca lúc {displayTime(shift.due)} (giờ Việt Nam)</p>
      </>:<>
        <h3>Phân công ca mới</h3>
        <div className="biz-team">
          <label>Nhân sự<select aria-label="Nhân sự" disabled={busy} value={driver} onChange={e=>{chooseDriver(e.target.value);chooseVehicle('')}}>
            <option value="">{required?'Chọn tài xế':'Tự vận hành'}</option>
            {!required&&<optgroup label="Nhân viên tại chỗ">{Object.entries(staff).map(([id,s])=>
              <option key={id} value={id} disabled={hired(p,id)}>{s.name} · {hired(p,id)?'Đang làm việc':s.role}</option>)}</optgroup>}
            {Object.entries(drivers).filter(([,d])=>!d.carrierOnly).map(([id,d])=><option key={id} value={id} disabled={hired(p,id)}>
              {d.name} · {hired(p,id)?'Đang chạy ca':classNames[d.specialty]}</option>)}
          </select></label>
          {team&&<label>Xe dự phòng<select aria-label="Xe dự phòng" value={vehicle} disabled={busy||!driver} onChange={e=>chooseVehicle(e.target.value)}>
            <option value="">Chọn xe</option>
            {options.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}
          </select></label>}
        </div>
        {employee&&<p>{staff[driver].specialty.includes(kind)?'Đúng chuyên môn · Doanh thu cao hơn.':'Làm trái chuyên môn.'} Không cần xe dự phòng. Nhân viên nhận lương khi đối soát.</p>}
        {team&&<p>{!options.length?'Cần xe dự phòng còn năng lượng và chưa hỏng. Xe ban đầu, xe đang lái và xe đang chạy ca không thể phân công.':'Chọn đúng loại xe sở trường để tăng doanh thu. Xe và tài xế được giữ đến khi đối soát.'}</p>}
      </>}
      {quote&&<><h3>{due?'Đối soát ca':'Dự kiến mỗi ca'}</h3>{breakdown(quote)}</>}
      {shift?<button className="biz-action" disabled={busy||!due} onClick={()=>execute('settle',kind+':'+shift.id)}>
        {due?'Nhận lãi · '+money(shift.net):'Còn '+Math.min(240,Math.ceil((shift.due-now)/60000))+' phút'}</button>:
        <button className="biz-action" disabled={busy||!ready} onClick={()=>execute('dispatch',team?[kind,driver,vehicle].join(':'):employee?kind+':'+driver:kind)}>
          {employee?'Thuê nhân viên và bắt đầu ca':team?'Thuê tài xế và bắt đầu ca':'Bắt đầu ca'}</button>}
      <p>Chi phí được trừ từ doanh thu khi nhận lãi. Ca không tự lặp lại.</p>
      <details><summary>Sổ thu chi · {shop.count} ca đã nhận</summary>
        <div className="biz-row">Tổng doanh thu <b>{money(shop.gross)}</b></div>
        <div className="biz-row">Tổng chi phí ca <b>{money(shop.expenses)}</b></div>
        <div className="biz-row">Vốn ban đầu <b>{money(shop.cost)}</b></div>
        <div className="biz-row">Sau khi trừ vốn <b>{money(shop.gross-shop.expenses-shop.cost)}</b></div>
        {shop.last&&<><h3>Ca gần nhất · {displayTime(shop.last.due)}</h3>{breakdown(shop.last)}</>}
      </details>
    </>}
  </section>;
}
export default function Business({p,busy,act,error,close,retry,initialKind}){
  const [now,tick]=useState(Date.now);
  useEffect(()=>{const id=setInterval(()=>tick(Date.now()),1000);return ()=>clearInterval(id)},[]);
  const routesInUse=Object.keys(drivers).map(id=>p.business?.[fleetSlot(id)]?.shift).filter(Boolean);
  const pending=routesInUse.filter(s=>s.due<=now).length;
  const leases=Object.entries(p.business??{}).filter(([key,s])=>key.startsWith('rental_')&&s.shift)
    .map(([,s])=>s.shift).sort((a,b)=>a.due-b.due);
  const due=leases.filter(s=>s.due<=now).length;
  const [kind,select]=useState(()=>initialKind?initialKind:due?'rentals':pending?'transport':entries.find(([k])=>p.business?.[k]?.shift?.due<=Date.now())?.[0]??Object.keys(p.business??{}).find(k=>companies[k])??'cafe');
  useEffect(()=>{
    const nav=document.querySelector('.biz nav');
    const selected=nav?.querySelector('[aria-pressed="true"]');
    if(selected&&nav.scrollWidth>nav.clientWidth){
      nav.scrollLeft=selected.offsetLeft-nav.offsetLeft-(nav.clientWidth-selected.offsetWidth)/2;
    }
  },[kind]);
  const owned=Object.values(p.business??{});
  const total=owned.reduce((sum,b)=>sum+(b.gross??0)-(b.expenses??0),0);
  return <main className="shell biz">
    <button className="biz-back" disabled={busy} onClick={close}><ArrowLeft size={17}/> Quay lại</button>
    <div className="biz-banner"><h1>Kinh doanh</h1>
      <div><small>Ví · {p.xp} XP</small><strong>{money(p.balance)}</strong></div>
      <div><small>Lãi đã nhận</small><strong>{money(total)}</strong></div>
    </div>
    {error&&<p role="alert">{error} {retry}</p>}
    <Report p={p} select={select}/>
    <details className="staff-list"><summary>Nhân sự · {Object.keys({...staff,...drivers}).filter(id=>hired(p,id)).length}/7 đang làm việc</summary>
      {Object.entries({...staff,...drivers}).map(([id,person])=>{
        const active=p.business?.[fleetSlot(id)]?.shift?['transport',companies.transport]:entries.find(([k])=>p.business?.[k]?.shift?.driver===id);
        return <div key={id}><span>{person.name}<small>{person.role??'Tài xế'} · {person.role?person.specialty.map(k=>companies[k].name).join(', '):classNames[person.specialty]}</small></span>
          {active?<button onClick={()=>select(active[0])}>{active[1].name} ↗</button>:<strong>Rảnh</strong>}</div>;
      })}
    </details>
    <div className="biz-grid"><nav aria-label="Cơ sở kinh doanh">
      <button aria-pressed={kind==='rentals'} disabled={busy} onClick={()=>select('rentals')}><Clock/>
        <span>Cho thuê xe<small>{due?due+' xe chờ nhận':leases.length?leases.length+' xe đang thuê':'Giao xe dự phòng'}</small></span>
      </button>
      {entries.map(([id,c])=>{
      const Icon=icons[id],shop=p.business?.[id],shift=shop?.shift;
      return <button key={id} aria-pressed={kind===id} disabled={busy} onClick={()=>select(id)}><Icon/>
        <span>{c.name}<small>{id==='transport'&&shop?(pending?pending+' ca chờ nhận':routesInUse.length+' xe đang chạy'):shift?shift.due<=now?'Chờ nhận lãi':'Đang chạy ca':shop?'Sẵn sàng':(pathway(p,id).qualified?'Trưởng ca · ':'')+money(capital(p,id))}</small></span></button>;
    })}</nav>
    {kind==='rentals'?<Rentals {...{p,busy,act,now,leases}}/>:kind==='transport'?<Transport {...{p,busy,act,now}}/>:<Operation key={kind} p={p} kind={kind} busy={busy} act={act} now={now}/>}
    </div>
  </main>;
}
