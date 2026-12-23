// Approximate game anchors (longitude, latitude). Not a navigation chart.
const sites=[
 ['bn','Bắc Ninh',106.07103,21.17119,'town','Đền Đô|Làng tranh Đông Hồ|Chùa Dâu'],
 ['hn','Hà Nội',105.85,21.03,'town','Hồ Gươm|Cầu Thê Húc|Phố cổ|Văn Miếu|Hồ Tây|Cầu Long Biên|Cầu Nhật Tân'],
 ['nb','Ninh Bình',105.97,20.25,'karst','Tràng An|Bái Đính|Tam Cốc|Bích Động|Hang Múa|Hoa Lư'],
 ['hp','Hải Phòng',106.68,20.86,'port','Bến Bính'],
 ['hl','Hạ Long',107.07,20.96,'bay','Bãi Cháy|Cầu Bãi Cháy|Tuần Châu|Hòn Trống Mái|Hang Sửng Sốt|Ti Tốp'],
 ['cb','Cát Bà',107.05,20.8,'bay','Vịnh Lan Hạ|Kayak'],
 ['sp','Sa Pa',103.84,22.34,'trail','Fansipan|Cáp treo|Đường mòn Sa Pa'],
 ['oq','Ô Quy Hồ',103.77,22.36,'pass','Săn mây'],
 ['kp','Khau Phạ',104.27,21.74,'pass','Mù Cang Chải|Ruộng bậc thang'],
 ['pd','Pha Đin',103.51,21.57,'pass','Đỉnh đèo'],
 ['mp','Mã Pí Lèng',105.4,23.24,'pass','Hẻm Tu Sản|Sông Nho Quế'],
 ['vinh','Vinh',105.68,18.68,'town','Ga Vinh'],
 ['pn','Phong Nha',106.31,17.59,'karst','Sông Son|Động Phong Nha'],
 ['hue','Huế',107.58,16.47,'heritage','Đại Nội|Chùa Thiên Mụ|Sông Hương|Cầu Trường Tiền'],
 ['hv','Hải Vân',108.13,16.2,'pass','Hải Vân Quan'],
 ['dn','Đà Nẵng',108.2,16.06,'port','Cầu Rồng|Cầu sông Hàn|Cầu Thuận Phước|Cầu Vàng|Sơn Trà'],
 ['ha','Hội An',108.33,15.88,'lantern','Chùa Cầu|Sông Hoài|Phố đèn lồng|Mỹ Sơn'],
 ['qn','Quy Nhơn',109.21,13.77,'port','Bờ biển'],
 ['tn','Tây Nguyên',108.04,12.67,'forest','Đồi cà phê|Hồ Lắk|Thác Dray Nur'],
 ['dl','Đà Lạt',108.44,11.94,'forest','Hồ Xuân Hương|Ga Đà Lạt|Đồi thông'],
 ['sg','TP.HCM',106.7,10.78,'city','Bến Bạch Đằng|Chợ Bến Thành|Phố Nguyễn Huệ|Cầu Ba Son'],
 ['mt','Mỹ Tho',106.36,10.36,'delta','Cầu Rạch Miễu|Cầu Mỹ Thuận'],
 ['ct','Cần Thơ',105.78,10.03,'delta','Bến Ninh Kiều|Cái Răng|Cầu Cần Thơ|Miệt vườn'],
 ['ag','An Giang',105.12,10.58,'delta','Trà Sư'],
 ['cm','Đất Mũi',104.83,8.61,'delta','Rừng ngập mặn'],
 ['rg','Rạch Giá',105.08,10.01,'port','Bến tàu'],
 ['pq','Phú Quốc',103.99,10.23,'bay','Bãi biển'],
 ['cd','Côn Đảo',106.61,8.69,'bay','Bến Đầm']
];
export const places=Object.fromEntries(sites.map(([id,name,lon,lat,kind,items])=>[id,{id,name,lon,lat,kind,items:items.split('|'),x:(lon-101)*32,y:(24-lat)*33}]));
export const names={road:'Ô tô',rail:'Tàu hỏa',sea:'Tàu thủy',air:'Máy bay',walk:'Đi bộ',row:'Thuyền chèo',cable:'Cáp treo'};
export const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d').trim();
export function kilometres(a,b){
  const r=Math.PI/180;
  return 12742*Math.asin(Math.sqrt(Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2));
}
export const edges=[];
function chain(mode,ids){
 const list=ids.split(' ');
 for(let i=1;i<list.length;i++){
  const a=list[i-1],b=list[i];
  const km=Math.max(1,Math.round(kilometres(places[a],places[b])*(mode==='road'?1.24:1.08)));
  for(const [from,to] of [[a,b],[b,a]])edges.push({id:mode+'-'+from+'-'+to,mode,from,to,km});
 }
}
chain('road','hn nb vinh pn hue hv dn ha qn dl sg mt ct rg cm');
chain('road','hn hp hl');
chain('road','hn bn hp');
chain('road','bn hl');
chain('road','mp sp');
chain('road','nb hp');
chain('road','hn kp pd oq sp hn mp');
chain('road','kp sp');
chain('road','ct ag rg');
chain('road','ct cm');
chain('road','ha tn dl');
chain('road','tn sg');
chain('rail','hn nb vinh hue dn qn sg');
chain('sea','hl cb hp');
chain('sea','rg pq');
chain('sea','sg cd');
chain('air','hn dn sg pq');
chain('air','sg cd');
chain('air','hn dl');
export function path(from,to,mode='auto',closed=[]){
 if(!Object.hasOwn(places,from)||!Object.hasOwn(places,to))return null;
 const todo=new Set(Object.keys(places)),distance={[from]:0},prev={};
 while(todo.size){
  let at=null;
  for(const id of todo)if(distance[id]!=null&&(!at||distance[id]<distance[at]))at=id;
  if(!at)break;
  if(at===to){
   const legs=[];
   while(at!==from){legs.unshift(prev[at]);at=prev[at].from}
   return legs;
  }
  todo.delete(at);
  for(const e of edges){
   if(e.from!==at||!todo.has(e.to)||closed.includes(e.id)||(mode!=='auto'&&e.mode!==mode))continue;
   const cost=distance[at]+e.km+({road:0,air:750,rail:240,sea:10})[e.mode];
   if(cost<(distance[e.to]??Infinity)){distance[e.to]=cost;prev[e.to]=e}
  }
 }
 return null;
}
export function stop(site,item){
 const place=places[site];
 if(!place?.items?.includes(item))throw Error('Điểm tham quan không hợp lệ');
 const type=/^Cầu |Chùa Cầu/.test(item)?'bridge':/Tràng An|Tam Cốc|Phong Nha|Sông Son/.test(item)?'cave':
 /Thác/.test(item)?'falls':/Đền Đô|Chùa Dâu|Bái Đính|Thiên Mụ|Đại Nội|Văn Miếu|Hoa Lư|Mỹ Sơn/.test(item)?'heritage':
 /Fansipan|Hang Múa|Đường mòn|Săn mây|Đỉnh đèo|Mù Cang Chải|Ruộng bậc thang|Hẻm Tu Sản/.test(item)?'trail':place.kind;
 const mode=type==='cave'||/Kayak|Sông |Cái Răng|Trà Sư|Bến thuyền/.test(item)?'row':
 item==='Cáp treo'?'cable':/Hòn Trống Mái|Sửng Sốt|Ti Tốp|Lan Hạ/.test(item)?'sea':
 type==='bridge'&&!/Thê Húc|Cầu Vàng|Chùa Cầu|Long Biên/.test(item)?'road':'walk';
 return {from:site,to:site,mode,item,type,km:0,id:site+'-'+item};
}
export const lengthOf=leg=>leg.item?leg.mode==='walk'?75:170:Math.min(520,145+leg.km);
export const duration=leg=>Math.ceil(lengthOf(leg)/({road:16,rail:21,sea:9,air:28,walk:2.5,row:4,cable:5})[leg.mode]);
export const fare=leg=>leg.item?({row:150,sea:260,cable:300}[leg.mode]??0):Math.ceil(leg.km*({road:1,rail:2,air:5,sea:3})[leg.mode]);
export function itinerary(ids,mode='auto',closed=[]){
 if(ids.length<2)return null;
 const steps=[];
 for(let i=1;i<ids.length;i++){
  const route=path(ids[i-1],ids[i],mode,closed);
  if(!route)return null;
  steps.push(...route);
 }
 return steps.length?steps:null;
}
export function restore(value){
 if(!value||!Array.isArray(value.legs)||!value.legs.length||value.legs.length>120)return null;
 const {index,progress}=value;
 if(!Number.isInteger(index)||index<0||index>=value.legs.length||!(progress>=0&&progress<=1)||!Number.isFinite(progress))return null;
 const legs=[];
 for(const leg of value.legs){
  if(!leg||!Object.hasOwn(places,leg.from)||legs.length&&legs.at(-1).to!==leg.from)return null;
  const valid=leg.item?places[leg.from].items.includes(leg.item)&&stop(leg.from,leg.item):edges.find(e=>e.id===leg.id);
  if(!valid||valid.from!==leg.from||valid.to!==leg.to)return null;
  legs.push(valid);
 }
 const state={legs,index,progress};
 if(Number.isFinite(value.stamina))state.stamina=Math.max(0,Math.min(100,value.stamina));
 if(['clear','rain','fog'].includes(value.weather))state.weather=value.weather;
 if(typeof value.night==='boolean')state.night=value.night;
 if(['reserved','cancelled','used'].includes(value.room)&&(value.room!=='used'||progress===1))state.room=value.room;
 if(Number.isInteger(value.nights)&&value.nights>=0&&value.nights<=index)state.nights=value.nights;
 return state;
}

export const tours=[
 ['Di sản miền Bắc',[
   ...path('hn','nb','road'),stop('nb','Tràng An'),stop('nb','Bái Đính'),
   ...path('nb','hl','road'),...path('hl','cb','sea'),stop('cb','Kayak')
 ]],
 ['Chinh phục Fansipan',[
   ...itinerary(['hn','kp','pd','oq','sp'],'road'),stop('sp','Cáp treo'),stop('sp','Fansipan')
 ]],
 ['Từ phố ra đảo',[
   ...path('hn','hue','rail'),stop('hue','Đại Nội'),...path('hue','dn','road'),
   ...path('dn','sg','air'),...path('sg','cd','sea')
 ]]
];

// Local trip estimates only. Derive all amounts from known legs on every load.
export const roomRate=320;
export function roomChange(trip,action){
 const room=trip.room;
 const allowed=action==='book'?!room||room==='cancelled':
   action==='cancel'?room==='reserved':action==='stay'&&room==='reserved'&&trip.progress===1;
 if(!allowed)return trip;
 return {...trip,room:{book:'reserved',cancel:'cancelled',stay:'used'}[action],
   ...(action==='stay'?{night:false,stamina:100}:{})};
}
export function bill(trip){
 const legs=trip.legs.slice(0,trip.index+1);
 const transport=legs.reduce((sum,leg)=>sum+fare(leg),0);
 const rooms=(trip.nights??0)+(trip.room?1:0);
 const refund=trip.room==='cancelled'?roomRate:0;
 return {transport,rooms,refund,total:transport+rooms*roomRate-refund};
}
