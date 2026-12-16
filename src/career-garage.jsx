import {purchasePlan,jobList} from './game/work-plan.js';
import {assigned} from './game/business.js';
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

import {condition,saveCondition,services} from './game/maintenance.js';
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
export default function Garage({selection,profile,busy,act,careKey,online}){
  const [view,setView]=useState('front');
  const capture=useRef();
  const {fleet,prices,unlockXP,base}=market(profile);
  const model=fleet.find(v=>v.id===profile.vehicle);
  const [local,set]=useState(()=>online?null:condition(careKey));
  const state=online?{dirt:0,tyres:0,pads:0,...profile.care?.[profile.vehicle]}:local;
  const [preview,tryFinish]=useState(null);
  const changes=finishChanges(model,profile,preview);
  const car=useMemo(()=>{
    const value=tuned(model,profile);
    if(preview){
      value.paint=preview.paint;
      if(!model.transitId)Object.assign(value,{rim:rims[preview.rim],stripe:preview.stripe});
    }
    if(state.dirt&&value.paint)value.paint='#'+new Color(value.paint).lerp(new Color('#987758'),state.dirt*.0046).getHexString();
    return value;
  },[model,profile,state.dirt,preview]);
  const kit=equipment(profile);
  const locked=busy||!!profile.active;
  const electric=model.motor==='electric';
  const refill=serviceCost(profile,'energy');
  const level=levelInfo(profile.xp).level;
  const plan=purchasePlan(profile,selection.goal);
  const best=!profile.active&&jobList(profile,'fare',true)[0];
  const stranded=kit.energy<=0||kit.damage>=100;
  return <section className="career-garage">
    <h2>Gara cá nhân <small>{profile.owned.length}/{fleet.length} xe</small>
      <strong aria-live="polite">{money(profile.balance)}</strong>
    </h2>
    {profile.active && <p>Hoàn thành hoặc hủy chuyến để đổi xe, chỉnh ngoại hình và nâng cấp.</p>}
    {careerBike(profile)?<div className="career-start">
      <div><small>XE ĐANG LÁI</small><h2>{model.label}</h2>
      {model.motor?<><p>{electric?'Pin':'Xăng'} · {Math.floor(kit.energy*10)/10}% · {electric?'Giao hàng':'Giao hàng và chở khách'}</p>
      <button className="button exam-primary" disabled={busy||!refill||refill>profile.balance} onClick={()=>act('service','energy')}>
        {refill?(electric?'Sạc đầy':'Đổ đầy')+' · '+money(refill):'Đã đầy'}</button>
      {stranded&&<button className="button button-light" disabled={busy} onClick={()=>act('rescue')}>Cứu hộ miễn phí · 10%</button>}</>:<p>{model.id===base?'Giao báo hoặc bánh mì để tích tiền đổi xe.':'Mở đơn giao theo lô. Cước tăng theo quãng đường từ điểm nhận đến nơi giao.'}</p>}</div>
      <a href="#nghe-nghiep">Bảng việc →</a>
    </div>:<><div className="garage-show">
      <div className="garage-model">
        <Canvas dpr={[1,1.5]} frameloop="demand" camera={{near:.035,far:255}}
          fallback={<p>Cần WebGL 2 để xem xe.</p>}>
          <GalleryScene garage capture={capture} vehicle={car} view={view} previewGear="P"/>
        </Canvas>
        <div>{Object.entries({front:'Đầu xe',side:'Thân xe',rear:'Đuôi xe'}).map(([id,name])=>
          <button key={id} aria-pressed={view===id} onClick={()=>setView(id)}>{name}</button>)}</div>
      </div>
      <div className="garage-workshop">
        <small>XE ĐANG LÁI</small>
        <h3>{model.label}</h3>
        <div className="garage-finish">
          <label>Phối thử 3D<select value={preview?.label??''} disabled={locked}
            onChange={e=>{tryFinish(liveries.find(v=>v.label===e.target.value)??null);setView('side')}}>
            <option value="">Xe hiện tại</option>
            {liveries.map(v=><option key={v.label}>{v.label}</option>)}
          </select></label>
        </div>
        {preview?<div className="finish-preview">
          <span style={{background:preview.paint}}/>
          <strong>{colors[preview.paint]}{!model.transitId&&' · Mâm '+finishes.rim[preview.rim]+' · '+finishes.stripe[preview.stripe]}</strong>
          <small role="status">{changes.length?'Chọn từng phần để lưu vào xe':'Đã khớp bản phối'}</small>
          <div>{changes.map(k=><button className="button exam-primary" key={k} disabled={locked}
            onClick={()=>act(k,preview[k])}>Lưu {{paint:'sơn',rim:'mâm',stripe:'tem'}[k]}</button>)}
          <button className="button button-light" onClick={()=>tryFinish(null)}>Xem xe hiện tại</button></div>
        </div>:<div className="garage-finish">
          <label>Sơn xe<select disabled={locked} value={profile.paints?.[model.id]??model.paint}
            onChange={e=>act('paint',e.target.value)}>
            {Object.entries({[model.paint]:'Nguyên bản',...colors}).map(([key,label])=>
              <option key={key} value={key}>{key===model.paint?'Nguyên bản':label}</option>)}
          </select></label>
          {!model.transitId&&Object.entries(finishes).map(([part,values])=><label key={part}>{part==='rim'?'Mâm xe':'Tem xe'}
            <select disabled={locked} value={kit[part]} onChange={e=>act(part,e.target.value)}>
              {Object.entries(values).map(([key,label])=><option key={key} value={key}>{label}</option>)}
            </select></label>)}
        </div>}
        <PlateEditor id={profile.vehicle}/>
        <Workshop online={online} act={act} state={state} set={set} careKey={careKey} busy={busy}/>
        {['energy','repair'].map(key=>{
          const price=serviceCost(profile,key);
          const amount=key==='repair'?100-kit.damage:kit.energy;
          const title=key==='repair'?'Sửa xe':electric?'Sạc pin':'Đổ xăng';
          return <div key={key} className="garage-service">
            <div>{key==='repair'?'Độ bền':electric?'Pin':'Xăng'} · {Math.floor(amount)}%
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
    <h3>Bộ sưu tập</h3>
    <p>Bán xe nhận lại 60% giá mua. Chi phí nâng cấp không được hoàn lại.</p>
    <div className="job-grid garage-parts">{fleet.map(({id,label})=>{
      const working=assigned(profile,id);
      const own=profile.owned.includes(id), selected=profile.vehicle===id;
      const xp=unlockXP[id], waiting=profile.xp<xp;
      const goal=id===plan.target?.id;
      return <article key={id} className={goal?'goal-vehicle':''}>{goal&&<small>MỤC TIÊU MUA XE</small>}<h3>{label}</h3><p>{own?'Đã sở hữu':money(prices[id])}</p>
        {Object.values(jobs).some(j=>j.vehicle===id)&&<p>Tự động · {Object.values(jobs).filter(j=>j.vehicle===id).map(j=>j.title).join(' · ')}</p>}
        {goal&&plan.missing>0&&best&&<p>{best.title} · Cần khoảng {Math.ceil(plan.missing/best.reward)} chuyến nếu giữ mức cước {money(best.reward)}, chưa trừ chi phí.</p>}
        {goal&&selection.temporary&&<small>Chỉ giữ mục tiêu trong phiên này.</small>}
        <div><button className="button button-light" disabled={locked||working||selected||(!own && (waiting||prices[id]>profile.balance))}
          onClick={()=>act(own?'select':'buy',id)}>{working?'Đang chạy ca':selected?'Đang lái':own?'Chọn xe':waiting?
            xp<100?'Mở ở '+xp+' XP':'Mở ở cấp '+(1+xp/100):prices[id]>profile.balance?'Thiếu '+money(prices[id]-profile.balance):'Mua xe'}</button>
        {!own&&!goal&&<button className="button button-light" onClick={()=>selection.choose(id)}>Đặt mục tiêu</button>}
        {own && prices[id]>0 && <button className="button button-light" disabled={locked||working}
          onClick={()=>{if(confirm('Bán '+label+' với giá '+money(prices[id]*.6)+'? Các nâng cấp và tùy chỉnh sẽ mất.'+(selected?' Bạn sẽ chuyển sang '+fleet[0].label+'.':'')))act('sell',id)}}>Bán · {money(prices[id]*.6)}</button>}</div>
      </article>;
    })}</div>
  </section>;
}
