import {Shirt,Radio as Receiver,Armchair,BookOpen,Utensils,Film as Reel,Gamepad2} from 'lucide-react';
import React,{useEffect,useRef,useState} from 'react';
import {Canvas} from '@react-three/fiber';
import {WalkerModel} from './dat-people.jsx';
import {Box} from './yard.jsx';
import {money} from './game/career.js';
import {layout,homes} from './game/homes.js';
import {alternative,catalog,departments,mallOrders,product} from './game/mall-retail.js';
import './mall-retail.css';

const address=id=>homes[id]?.label??'Phòng trọ';
const icons=[Shirt,Receiver,Armchair,BookOpen,Utensils,Reel,Gamepad2];
const policy=[
  'Thử miễn phí. Mặc sau khi mua sẽ tháo nhãn.',
  'Mở hộp để sử dụng. Hàng đã mở không đổi trả.',
  'Giao miễn phí tới nhà đang chọn. Có thể đổi trả trước khi lắp.',
  'Đọc thử miễn phí. Sách đã mở không đổi trả.',
  'Dùng ngay tại quầy. Thêm 10 phút thưởng 5% XP. Không đổi trả.',
  'Vé một suất chiếu, không đổi trả.',
  'Vé một lượt chơi, không đổi trả.'
];
const pages={
  bay:['Cả vịnh còn ngủ, chỉ có đèn trên chiếc thuyền câu chớp tắt.','Khi nắng chạm vào mái chợ, bà ngoại đặt vào tay tôi một vỏ sò. “Mang về cho biển ở nhà nhé.”','Chiều ấy tôi úp vỏ sò lên tai. Trong tiếng sóng, tôi nghe cả tiếng bà cười.'],
  street:['Mưa vừa dứt, đèn đường rơi thành từng vệt vàng dưới chân.','Tôi dắt xe qua con hẻm. Một chú mèo chạy theo cái bóng của bánh xe, đến cuối đường mới chịu dừng.','Hôm sau trời nắng. Chú mèo vẫn đợi ở đầu hẻm, bên vũng nước cuối cùng.']
};
function Fitting({item,look}){
  const [angle,turn]=useState(0);
  return <div className="retail-fitting">
    <div><Canvas dpr={[1,1.3]} camera={{position:[0,1,3.75],fov:36}} onCreated={({camera})=>camera.lookAt(0,.91,0)}>
      <hemisphereLight intensity={2}/><directionalLight position={[2,4,4]} intensity={2}/>
      <group rotation-y={Math.PI+angle}>
        <WalkerModel color={item.color} index={0} look={look} state={()=>null}/>
        <Box position={[0,-.05,0]} size={[1.45,.1,1.45]} color="#b6976a"/>
      </group>
    </Canvas></div>
    <label>Xoay người <input aria-label="Xoay người" type="range" min="-3.14" max="3.14" step=".05" value={angle} onChange={e=>turn(+e.target.value)}/></label>
  </div>;
}
function Timer(){
  const [start,run]=useState(null),[ms,tick]=useState(0);
  useEffect(()=>{
    if(start==null)return;
    const t=setInterval(()=>tick(performance.now()-start),80);
    return ()=>clearInterval(t);
  },[start]);
  return <p><b>{(ms/1000).toFixed(1)} giây </b><button onClick={()=>run(start==null?performance.now()-ms:null)}>{start==null?'Bắt đầu':'Tạm dừng'}</button>
    <button onClick={()=>{run(null);tick(0)}}>Đặt lại</button></p>;
}
function Radio(){
  const audio=useRef();
  useEffect(()=>()=>{audio.current?.close()},[]);
  function play(){
    const ctx=audio.current??=new AudioContext();
    ctx.resume();
    [392,494,587,659,587,494,440,392,330,392,494,440,392].forEach((hz,i)=>{
      const tone=ctx.createOscillator(),gain=ctx.createGain(),at=ctx.currentTime+i*.23;
      tone.frequency.value=hz;
      gain.gain.setValueAtTime(.06,at);
      gain.gain.exponentialRampToValueAtTime(.0001,at+.43);
      tone.connect(gain).connect(ctx.destination);tone.start(at);tone.stop(at+.45);
    });
  }
  return <button onClick={play}>Phát giai điệu phố biển</button>;
}
function Film(){
  const [ended,end]=useState(false);
  useEffect(()=>{const t=setTimeout(()=>end(true),12000);return ()=>clearTimeout(t)},[]);
  return <div className="retail-film">
    <svg viewBox="0 0 400 180" role="img" aria-label="Thuyền buồm trở về bến lúc hoàng hôn">
      <rect width="400" height="180" fill="#ffb97d"><animate attributeName="fill" to="#343466" dur="12s" fill="freeze"/></rect>
      <circle cx="270" cy="49" r="28" fill="#ffe49c"><animate attributeName="cy" to="132" dur="12s" fill="freeze"/></circle>
      <path d="M0 115L65 50L156 117L335 90L400 59V180H0Z" fill="#3d576c"/>
      <path d="M0 113H400V180H0Z" fill="#11677c"/>
      <path d="M248 118h46m-63 9h70m-40 9h23" stroke="#ffdb97" strokeWidth="3"/>
      <g><animateTransform attributeName="transform" type="translate" from="-80 0" to="290 0" dur="12s" fill="freeze"/>
        <g><animateTransform attributeName="transform" type="translate" values="0 0;0 4;0 0" dur="1.6s" repeatCount="7"/>
          <path d="M0 139h76l-15 13H12Z" fill="#873f34"/><path d="M35 135V71L2 135ZM39 135V81L69 135Z" fill="#fff4d5"/>
        </g>
      </g>
    </svg>
    <b>{ended?'Hết phim · Hẹn gặp lại':'Chuyến tàu hoàng hôn · 12 giây'}</b>
  </div>;
}
function Stars(){
  const [target,move]=useState(4),[score,add]=useState(0),[seconds,count]=useState(15);
  useEffect(()=>{
    if(!seconds)return;
    const t=setTimeout(()=>count(seconds-1),1000);
    return ()=>clearTimeout(t);
  },[seconds]);
  return <div><b>{seconds?seconds+' giây':'Hết lượt'} · {score} sao</b>
    <div className="retail-stars">{Array.from({length:9},(_,i)=><button key={i} disabled={!seconds||i!==target}
      onClick={()=>{add(score+1);move((target+1+Math.floor(Math.random()*8))%9)}}>{target===i?'★':'·'}</button>)}</div>
  </div>;
}
function UseItem({id}){
  const [page,next]=useState(0);
  if(pages[id])return <div><p>{pages[id][page]}</p><button onClick={()=>next((page+1)%3)}>Trang {page+1}/3 · Lật trang</button></div>;
  if(id==='radio')return <Radio/>;
  if(id==='timer')return <Timer/>;
  if(id==='film')return <Film/>;
  if(id==='play')return <Stars/>;
  return null;
}

export default function Retail({p,act,busy,look,close,name,closed}){
  const dialog=useRef();
  const [dept,select]=useState(0),[preview,show]=useState(null),[notice,tell]=useState('');
  const [playing,start]=useState(null);
  const orders=mallOrders(p);
  useEffect(()=>{
    const d=dialog.current;
    d.showModal();
    return ()=>d.close();
  },[]);
  async function send(op,item){
    const {id,dept}=item;
    const next=await act('mall',op+':'+id);
    if(!next){tell('Chưa xác nhận giao dịch. Kiểm tra ví, vị trí và kết nối.');return}
    const delta=next.balance-p.balance;
    const info=op==='swap'?'Đã đổi sang '+alternative(item).name:op==='refund'?'Đã trả hàng':
      op==='install'?'Đã lắp tại '+address(orders[id].home):
      op==='buy'?(dept===2?'Đã giao tới '+address(next.home):dept===4?'Đã dùng bữa':'Đã mua '+item.name):
      dept===0?(next.driver_life.mall.wear?'Đang mặc '+item.name:'Đã mặc lại áo cũ'):'Đã mở '+item.name;
    tell(info+(delta?' · '+(delta>0?'+':'−')+money(Math.abs(delta)):''));
    if(op==='use')show(id);
    if(op==='use'&&dept>=5)start(id);
    if(op==='refund'||op==='swap')show(null);
  }
  return <dialog ref={dialog} className="retail" aria-label="Mua sắm và giải trí" onCancel={e=>{e.preventDefault();close()}}>
    <header><b>{name} · {money(p.balance)}</b><button onClick={close}>Rời khu mua sắm</button></header>
    {playing?<section><UseItem id={playing}/><button onClick={()=>{start(null);show(null);tell('Đã dùng vé.')}}>Kết thúc suất</button></section>:closed?<p>Đã đóng cửa · Hẹn gặp lại lúc 9h. Bạn có thể rời khu mua sắm và nhận xe ở B1.</p>:<>
    <nav>{departments.map((label,i)=><button key={label} aria-pressed={dept===i} onClick={()=>{select(i);show(null);tell('')}}>{label}</button>)}</nav>
    <p>{policy[dept]} {dept<4&&'Đổi hoặc trả khi còn nguyên.'} {dept===2&&'Địa chỉ · '+address(p.home)}</p>
    {notice&&<p role="status">{notice}</p>}
    <section>{catalog.filter(i=>i.dept===dept).map(item=>{
      const Icon=icons[dept];
      const {id,price,name}=item,order=orders[id],alt=alternative(item);
      const installed=dept===2&&layout(p,p.home)[id]!=null;
      const used=order?.state==='used',wear=p.driver_life?.mall?.wear===id;
      const diff=alt?alt.price-price:0;
      return <article key={id}>
        <b className="retail-product"><Icon size={26} color={item.color??'#16645c'} aria-hidden="true"/>{name} · {money(price)}</b>
        {order&&<small>{order.home?'Đã giao tới '+address(order.home):used?'Đã mở':'Đã mua'}{wear?' · Đang mặc':''}</small>}
        {dept===0&&<button onClick={()=>show(preview===id?null:id)}>{preview===id?'Đóng gương':'Thử '+name}</button>}
        {dept===3&&!used&&<details><summary>Đọc thử</summary>{pages[id][0]}</details>}
        {preview===id&&dept===0&&<Fitting item={item} look={look}/>}
        {preview===id&&used&&<UseItem id={id}/>}
        {!order?(installed?<small>Đã có tại nhà</small>:<button disabled={busy||p.balance<price} onClick={()=>send('buy',item)}>
          {p.balance<price?'Chưa đủ tiền':dept===2?'Mua và giao về nhà':dept===4?'Dùng ngay':'Mua'} · {name}</button>):
        <button disabled={busy||!!(order.home&&(p.estate?.leases?.[order.home]||layout(p,order.home)[id]!=null))} onClick={()=>{
          if(used&&dept!==0)show(id);else send(dept===2?'install':'use',item);
        }}>{[wear?'Thay về áo cũ':'Mặc áo','Sử dụng','Lắp tại nhà','Đọc sách','','Xem phim','Bắt đầu chơi'][dept]} · {name}</button>}
        {alt&&order?.state==='sealed'&&<>
          {!orders[alt.id]&&<button disabled={busy||p.balance<diff||!!(order.home&&layout(p,order.home)[alt.id]!=null)} onClick={()=>send('swap',item)}>
            Đổi sang {alt.name} · {diff>0?'Bù ':'Hoàn '}{money(Math.abs(diff))}</button>}
          <button onClick={()=>send('refund',item)} disabled={busy}>Trả hàng · Hoàn {money(price)}</button>
        </>}
      </article>;
    })}</section></>}
  </dialog>;
}
