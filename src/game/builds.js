import {parts,equipment,rims,styles} from './garage.js';

export const options={
  wing:['Cánh gió',['Gốc','Đồng màu thân xe','Đen nhám']],
  skirts:['Ốp hông',['Gốc','Đồng màu thân xe','Than chì']],
  trim:['Nội thất',['Gốc','Da nâu','Kem','Đỏ rượu']],
  spokes:['Kiểu mâm',['Gốc','6 chấu','10 chấu']],
  stance:['Gầm xe',['Gốc','Hạ 3 cm','Nâng 3 cm']],
  light:['Đèn nội thất',['Tắt','Lam','Hổ phách','Tím']],
  shift:['Hộp số',['Tiêu chuẩn','Sang sớm','Thể thao']],
  suspension:['Hệ thống treo',['Tiêu chuẩn','Êm dịu','Chắc chắn']]
};
export function supports(model,key){
  if(key==='shift')return model.motor!=='electric'&&model.transmission!=='manual';
  if(['wing','skirts','trim','spokes','stance'].includes(key))return !model.transitId&&!model.commercial&&model.licence!=='C1';
  return true;
}
export function settingsFor(model,data){
  return Object.fromEntries(Object.entries(options).map(([key,[,values]])=>{
    const i=data?.[key];
    return [key,supports(model,key)&&Number.isInteger(i)&&i>=0&&i<values.length?i:0];
  }));
}
export function configure(vehicle,data){
  const mode=settingsFor(vehicle,data);
  return {...vehicle,spokes:[0,6,10][mode.spokes],rideHeight:[0,-.03,.03][mode.stance],
    wing:[null,vehicle.paint,'#20252a'][mode.wing],
    skirts:[null,vehicle.paint,'#34383e'][mode.skirts],
    cabinTrim:[null,'#a0613e','#ead5af','#8d3039'][mode.trim],
    cabinLight:[null,'#36d3ff','#ffab44','#be88ff'][mode.light],
    shiftOffset:[0,-.8,1.6][mode.shift],springRate:[1,.84,1.18][mode.suspension]};
}
export function buildFor(model,p,data){
  const kit=equipment(p,model.id);
  const build={...settingsFor(model,data),
    paint:typeof data?.paint==='string'&&/^#[a-f0-9]{6}$/.test(data.paint)?data.paint:p.paints?.[model.id]??model.paint,
    rim:typeof data?.rim==='string'&&Object.hasOwn(rims,data.rim)?data.rim:kit.rim,
    stripe:styles.includes(data?.stripe)?data.stripe:kit.stripe};
  for(const k of Object.keys(parts)){
    const wanted=data?.[k];
    build[k]=Math.max(kit[k]??0,Number.isInteger(wanted)&&wanted<=3?wanted:0);
  }
  return build;
}
export function quote(p,build){
  const kit=equipment(p);
  let price=0;
  for(const [k,part] of Object.entries(parts)){
    for(let n=(kit[k]??0)+1;n<=build[k];n++)price+=part.price*n;
  }
  return {price,accel:8*build.engine,grip:5*build.tyres,brake:6*build.brakes,sway:12*build.springs};
}
export function readBuilds(key,model,p){
  let data;
  try{data=JSON.parse(localStorage.getItem('vdo:builds:1:'+key))}catch{}
  return {active:settingsFor(model,data?.active),slots:Array.from({length:3},(_,i)=>{
    const value=data?.slots?.[i];
    return value&&typeof value==='object'?buildFor(model,p,value):null;
  })};
}
export function saveBuilds(key,data){
  localStorage.setItem('vdo:builds:1:'+key,JSON.stringify(data));
}

// Suggestions are previews only. Purchased parts always set the minimum tier.
export const packages=[
  {label:'Đường phố',paint:'#174840',rim:'silver',stripe:'ice',skirts:1,trim:2,spokes:2,shift:1,suspension:1,tyres:1,brakes:1},
  {label:'Thể thao',paint:'#b33035',rim:'black',stripe:'gold',wing:2,skirts:2,stance:1,light:2,shift:2,suspension:2,engine:2,tyres:2,brakes:2,springs:1},
  {label:'Đường dài',paint:'#304965',rim:'bronze',stripe:'stock',stance:2,trim:1,light:1,suspension:1,tyres:2,brakes:2,springs:2}
];
