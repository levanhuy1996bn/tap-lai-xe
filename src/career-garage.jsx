import {tankLabel} from './game/fuel.js';
import {specialistFor} from './game/special-career.js';
import {dealerPrice} from './game/auction.js';
import GarageTools from './garage-tools.jsx';
import {packages,buildFor,configure,options,settingsFor,supports,readBuilds,saveBuilds,quote} from './game/builds.js';
import {purchasePlan,jobList} from './game/work-plan.js';
import {assigned,rentalSlot} from './game/business.js';
import React,{useMemo,useRef,useState} from 'react';
import {Canvas} from '@react-three/fiber';
import {Gauge,Disc3,Settings2,CircleStop} from 'lucide-react';
import {GalleryScene} from './fleet-gallery.jsx';
import PlateEditor from './plate-editor.jsx';
import {market,careerBike,jobs,money,levelInfo} from './game/career.js';
import {liveries,finishChanges,rims,equipment,tuned,parts,upgradeOffer,serviceCost} from './game/garage.js';

const icons={engine:Gauge,brakes:CircleStop,tyres:Disc3,springs:Settings2};
const colors={'#ad353f':'Đỏ rượu','#246b84':'Xanh biển','#f2eee7':'Trắng ngà','#171b22':'Đen','#ed9137':'Cam nắng'};
const finishes={rim:{stock:'Nguyên bản',bronze:'Đồng',black:'Đen',silver:'Bạc'},stripe:{stock:'Không tem',gold:'Vàng',ice:'Xanh băng'}};

import {condition,saveCondition,services,logService} from './game/maintenance.js';
import {Color} from 'three';
function Workshop({careKey,busy,state,set,online,act}){
  const [note,notify]=useState('');
  async function service(key){
    if(online){
      const next=await act('care',key);
      notify(next?services[key]+' xong':'Chưa xác nhận được bảo dưỡng.');
      return;
    }
    const next={...state,[key]:0};
    if(!saveCondition(careKey,next))return notify('Không lưu được. Kiểm tra quyền lưu trên máy.');
    logService(careKey,'care',key);
    set(next);
    notify(services[key]+' xong');
  }
  return <section className="vehicle-care">
    <strong>Chăm sóc xe</strong><small>Miễn phí · {online?'Lưu trên máy chủ':'Lưu trên máy'}</small>
    {Object.entries(services).map(([key,label],i)=><div key={key}>
      <label>{['Bụi bẩn','Mòn lốp','Mòn má phanh'][i]} · {Math.ceil(state[key])}%
        <meter min="0" max="100" low="40" high="75" optimum="0" value={state[key]}/>
      </label>
      <button className="button button-light" disabled={busy||!state[key]} onClick={()=>service(key)}>{label}</button>
    </div>)}
    <small role="status">{note||'Lốp mòn giảm độ bám. Má phanh mòn tăng quãng đường phanh.'}</small>
  </section>;
}
export default function Garage({jobsPanel,dealer,onTrial,selection,profile,busy,act,careKey,online}){
  const [view,setView]=useState('front');
  const capture=useRef();
  React.useEffect(()=>{
    const id=location.hash.slice(1);
    if(specialistFor(id))document.getElementById(id)?.scrollIntoView({block:'center'});
  },[]);
  const {fleet,prices,unlockXP,base}=market(profile);
  const model=fleet.find(v=>v.id===profile.vehicle);
  const [local,set]=useState(()=>online?null:condition(careKey));
  const state=online?{dirt:0,tyres:0,pads:0,...profile.care?.[profile.vehicle]}:local;
  const [clean,showClean]=useState(false);
  const [preview,tryFinish]=useState(null);
  const [book,setBook]=useState(()=>readBuilds(careKey,model,profile));
  const [slot,selectSlot]=useState(0);
  const [message,say]=useState('');
  const active=buildFor(model,profile,book.active);
  const draft=buildFor(model,profile,preview??active);
  const estimate=quote(profile,draft);
  function store(next,text){
    try{saveBuilds(careKey,next);setBook(next);say(text)}
    catch{say('Không thể lưu trên trình duyệt này.')}
  }
  function change(key,value){
    tryFinish({...draft,[key]:value});
    say('');
    setView(key==='light'||key==='trim'?'cabin':key==='wing'?'rear':'side');
  }
  const changes=finishChanges(model,profile,preview);
  const car=useMemo(()=>{
    const value=tuned(model,profile);
    value.registeredPlate=online?profile.plates?.[model.id]?.[0]??'':'';
    if(preview){
      value.paint=preview.paint;
      if(!model.transitId)Object.assign(value,{rim:rims[preview.rim],stripe:preview.stripe});
    }
    if(!clean&&state.dirt&&value.paint)value.paint='#'+new Color(value.paint).lerp(new Color('#987758'),state.dirt*.0046).getHexString();
    return configure(value,preview??book.active);
  },[model,profile,clean,state.dirt,preview,book.active]);
  const kit=equipment(profile);
  const locked=busy||!!profile.active;
  const electric=model.motor==='electric';
  const refill=serviceCost(profile,'energy');
  const level=levelInfo(profile.xp).level;
  const plan=purchasePlan(profile,selection.goal);
  const best=!profile.active&&jobList(profile,'fare',true)[0];
  const stranded=kit.energy<=0||kit.damage>=100;
  return <section className="career-garage">
    {!dealer&&<>
    <h2>Xe của tôi <small>{profile.owned.length}/{fleet.length} xe</small>
      <strong aria-live="polite">{money(profile.balance)}</strong>
    </h2>
    <GarageTools {...{profile,careKey,online,busy,onTrial}} condition={local}/>
    {profile.active && <p>Hoàn thành hoặc hủy chuyến để đổi xe, chỉnh ngoại hình và nâng cấp.</p>}
    {careerBike(profile)?<div className="career-start">
      <div><small>XE ĐANG LÁI</small><h2>{model.label}</h2>
      {model.motor?<><p>{electric?'Pin':'Xăng'} · {electric?Math.floor(kit.energy*10)/10+'%':tankLabel(profile.vehicle,kit.energy)} · {electric?'Giao hàng':'Giao hàng và chở khách'}</p>
      <button className="button exam-primary" disabled={busy||!refill||refill>profile.balance} onClick={()=>act('service','energy')}>
        {refill?(electric?'Sạc đầy':'Đổ đầy')+' · '+money(refill):'Đã đầy'}</button>
      {stranded&&<button className="button button-light" disabled={busy} onClick={()=>act('rescue')}>Cứu hộ miễn phí · 10%</button>}</>:<p>{model.id===base?'Giao báo hoặc bánh mì để tích tiền đổi xe.':'Mở đơn giao theo lô. Cước tăng theo quãng đường từ điểm nhận đến nơi giao.'}</p>}</div>
      <button onClick={jobsPanel}>Bảng việc →</button>
    </div>:<><div className="garage-show">
      <div className="garage-model">
        <Canvas dpr={[1,2]} frameloop="demand" camera={{near:.035,far:255}}
          fallback={<p>Cần WebGL 2 để xem xe.</p>}>
          <GalleryScene garage capture={capture} vehicle={car} view={view} previewGear="P"/>
        </Canvas>
        <div>{Object.entries({front:'Đầu xe',side:'Thân xe',rear:'Đuôi xe',cabin:'Nội thất'}).map(([id,name])=>
          <button key={id} aria-pressed={view===id} onClick={()=>setView(id)}>{name}</button>)}</div>
      </div>
      <div className="garage-workshop">
        <small>XE ĐANG LÁI</small>
        <h3>{model.label}</h3>
        <fieldset className="build-editor" disabled={locked}>
          <legend>Phối thử 3D</legend>
          <div className="garage-finish">
            {packages.map(pack=><button key={pack.label} className="button button-light" onClick={()=>{
              const next=buildFor(model,profile,pack);
              tryFinish(next);setView('side');
              say(pack.label+' · Dự toán phụ tùng '+money(quote(profile,next).price)+' · Chưa mua hoặc lưu thay đổi.');
            }}>{pack.label}</button>)}
            {state.dirt>0&&<button className="button button-light" aria-pressed={clean} onClick={()=>showClean(!clean)}>
              {clean?'Xem lại bụi hiện tại':'Xem thử sau rửa'}</button>}
          </div>
          <div className="garage-finish">
            <label>Mẫu có sẵn<select aria-label="Phối thử 3D" value={preview?.label??''}
              onChange={e=>{const item=liveries.find(v=>v.label===e.target.value);tryFinish(item?{...active,...item}:null);say('');setView('side')}}>
              <option value="">{preview?'Tùy chỉnh':'Xe hiện tại'}</option>
              {liveries.map(v=><option key={v.label}>{v.label}</option>)}
            </select></label>
            <label>Sơn xe<input type="color" value={draft.paint} onChange={e=>change('paint',e.target.value)}/></label>
          </div>
          <div className="paint-palette">{Object.entries({[model.paint]:'Nguyên bản',...colors,'#236451':'Xanh ngọc','#755287':'Tím khói'}).map(([key,label])=>
            <button key={key} title={label} aria-label={label} aria-pressed={draft.paint===key} style={{background:key}} onClick={()=>change('paint',key)}/>)}</div>
          <div className="garage-finish">
            {!model.transitId&&Object.entries(finishes).map(([part,values])=><label key={part}>{part==='rim'?'Màu mâm':'Tem xe'}
              <select value={draft[part]} onChange={e=>change(part,e.target.value)}>
                {Object.entries(values).map(([key,label])=><option key={key} value={key}>{label}</option>)}
              </select></label>)}
            {Object.entries(options).filter(([k])=>supports(model,k)).map(([k,[label,values]])=><label key={k}>{label}
              <select value={draft[k]} onChange={e=>change(k,Number(e.target.value))}>
                {values.map((v,i)=><option value={i} key={v}>{v}</option>)}
              </select></label>)}
          </div>
          <details><summary>Dự toán nâng cấp · {money(estimate.price)}</summary>
            <div className="garage-finish">{Object.entries(parts).map(([k,part])=><label key={k}>{part.label}
              <select value={draft[k]} onChange={e=>change(k,Number(e.target.value))}>
                {[0,1,2,3].map(n=><option key={n} disabled={n<(kit[k]??0)} value={n}>Bậc {n}</option>)}
              </select></label>)}</div>
            <p>Chỉ tính phần còn thiếu. Mua từng bậc ở mục Nâng cấp hiệu suất bên dưới.</p>
          </details>
          <div className="build-prices">
            {[['Hiện tại',active],['Đang thử',draft],...book.slots.map((v,i)=>['Bản '+(i+1),v])].map(([label,v])=>{
              if(!v)return null;
              const plan=buildFor(model,profile,v);
              const q=quote(profile,plan);
              return <div key={label}><b><i style={{background:v.paint}}/>{label}</b><span>{money(q.price)}</span>
                <span>{[supports(model,'shift')&&options.shift[1][plan.shift], 'Treo '+options.suspension[1][plan.suspension].toLowerCase(),supports(model,'stance')&&'Gầm '+options.stance[1][plan.stance].toLowerCase()].filter(Boolean).join(' · ')}</span>
                <span>Ga +{q.accel}% · Bám +{q.grip}% · Phanh +{q.brake}% · Lắc −{q.sway}%</span></div>
            })}
          </div>
          <div className="build-actions">
            {book.slots.map((v,i)=><button key={i} aria-pressed={slot===i} onClick={()=>{selectSlot(i);say('');tryFinish(v?buildFor(model,profile,v):null);setView('side')}}>
              Bản {i+1}{v?'':' · Trống'}</button>)}
          </div>
          <div className="build-actions">
            <button onClick={()=>store({...book,slots:book.slots.map((v,i)=>i===slot?draft:v)},'Đã lưu bản '+(slot+1))}>{book.slots[slot]?'Ghi đè':'Lưu'} bản {slot+1}</button>
            <button onClick={()=>{tryFinish(null);say('')}}>Xe hiện tại</button>
          </div>
          <div className="build-actions apply-build">
            {changes.map(k=><button key={k} onClick={()=>act(k,draft[k])}>Lưu {{paint:'sơn',rim:'mâm',stripe:'tem'}[k]}</button>)}
            {Object.keys(options).some(k=>draft[k]!==active[k])&&<button onClick={()=>store({...book,active:settingsFor(model,draft)},'Đã áp dụng cấu hình lái và ngoại hình trên máy này.')}>Áp dụng cấu hình</button>}
          </div>
          <small role="status">{message||'Bản phối và cấu hình lưu trên máy theo từng xe. Lưu sơn, màu mâm và tem riêng vào hồ sơ. Phối thử miễn phí.'}</small>
        </fieldset>
        <PlateEditor id={profile.vehicle} profile={profile} online={online} act={act} locked={locked}/>
        <Workshop online={online} act={act} state={state} set={set} careKey={careKey} busy={busy}/>
        {['energy','repair'].map(key=>{
          const price=serviceCost(profile,key);
          const amount=key==='repair'?100-kit.damage:kit.energy;
          const title=key==='repair'?'Sửa xe':electric?'Sạc pin':'Đổ xăng';
          return <div key={key} className="garage-service">
            <div>{key==='repair'?'Độ bền':electric?'Pin':'Xăng'} · {key==='energy'&&!electric?tankLabel(profile.vehicle,amount):Math.floor(amount)+'%'}
              <progress max={100} value={amount}/></div>
            <button className="button button-light" disabled={busy||!price||price>profile.balance}
              onClick={()=>act('service',key)}>{price?title+' · '+money(price):key==='repair'?'Xe nguyên vẹn':'Đã đầy'}</button>
          </div>;
        })}
        {stranded && <button className="button exam-primary" disabled={busy} onClick={()=>act('rescue')}>
          Cứu hộ miễn phí · Khôi phục tối thiểu để chạy tiếp</button>}
      </div>
    </div>
    <h3>Nâng cấp hiệu suất</h3>
    <p>Mỗi bộ phận có 3 bậc, mở ở cấp 1, 3 và 5. Hiệu ứng cộng dồn theo bậc trong Nghề nghiệp.</p>
    <div className="job-grid garage-parts">{Object.entries(parts).map(([key,part])=>{
      const Icon=icons[key];
      const next=upgradeOffer(profile,key);
      const text=next.stage>3?'Đã tối đa':next.level>level?'Mở ở cấp '+next.level:
        next.price>profile.balance?'Thiếu '+money(next.price-profile.balance):'Nâng cấp · '+money(next.price);
      return <article key={key}>
        <Icon size={22}/><h3>{part.label}</h3>
        <p>Bậc {next.stage-1}/3 · {part.effect} mỗi bậc</p>
        <button aria-label={part.label+' · '+text} className="button exam-primary" disabled={locked||next.stage>3||next.level>level||next.price>profile.balance}
          onClick={()=>act('upgrade',key)}>{text}</button>
      </article>;
    })}</div>
    </>}
    </>}
    <h3>{dealer?'Chọn xe tại đại lý':'Bộ sưu tập'}</h3>
    <p>Đại lý trả 60% giá mới, hoặc 76% cho xe đấu giá đã phục chế. Chi phí nâng cấp không được hoàn lại.</p>
    <div className="job-grid garage-parts">{fleet.filter(v=>dealer!==profile.owned.includes(v.id)).map(({id,label})=>{
      const working=assigned(profile,id);
      const own=profile.owned.includes(id), selected=profile.vehicle===id;
      const xp=unlockXP[id], waiting=profile.xp<xp;
      const goal=id===plan.target?.id;
      return <article id={id} key={id} className={goal||location.hash==="#"+id?'goal-vehicle':''}>{goal&&<small>MỤC TIÊU MUA XE</small>}<h3>{label}</h3><p>{own?'Đã sở hữu':money(prices[id])}</p>
        {specialistFor(id)&&<p>{xp} XP · {specialistFor(id).jobs.map(k=>jobs[k].title).join(' · ')}</p>}
        {Object.values(jobs).some(j=>j.vehicle===id)&&<p>Tự động · {Object.values(jobs).filter(j=>j.vehicle===id).map(j=>j.title).join(' · ')}</p>}
        {goal&&plan.missing>0&&best&&<p>{best.title} · Cần khoảng {Math.ceil(plan.missing/best.quoted)} chuyến nếu giữ mức cước {money(best.quoted)}, chưa trừ chi phí.</p>}
        {goal&&selection.temporary&&<small>Chỉ giữ mục tiêu trong phiên này.</small>}
        <div><button className="button button-light" disabled={locked||working||selected||(!own && (waiting||prices[id]>profile.balance))}
          onClick={()=>{act(own?'select':'buy',id)}}>{profile.business?.[rentalSlot(id)]?.shift?'Đang cho thuê':working?'Đang chạy ca':selected?'Đang lái':own?'Chọn xe':waiting?
            xp<100?'Mở ở '+xp+' XP':'Mở ở cấp '+(1+xp/100):prices[id]>profile.balance?'Thiếu '+money(prices[id]-profile.balance):'Mua xe'}</button>
        {!own&&!goal&&<button className="button button-light" onClick={()=>selection.choose(id)}>Đặt mục tiêu</button>}
        {own && prices[id]>0 && <button className="button button-light" disabled={locked||working}
          onClick={()=>{if(confirm('Bán '+label+' với giá '+money(dealerPrice(prices[id],profile.garage?.[id]))+'? Các nâng cấp và tùy chỉnh sẽ mất.'+(selected?' Bạn sẽ chuyển sang '+fleet[0].label+'.':'')))act('sell',id)}}>Bán · {money(dealerPrice(prices[id],profile.garage?.[id]))}</button>}</div>
      </article>;
    })}</div>
  </section>;
}
