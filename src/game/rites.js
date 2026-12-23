// Short Christmas selections, paraphrased from Is 9, Ps 96 and Lk 2.
export const readings=[
  {start:24,title:'Bài đọc · Is 9',line:'Đoàn dân bước đi trong bóng tối đã thấy một ánh sáng huy hoàng.'},
  {start:31,title:'Đáp ca · Tv 96',line:'Hát lên mừng Chúa một bài ca mới. Toàn thể địa cầu, hãy hát mừng Chúa!'},
  {start:38,title:'Tin Mừng · Lc 2',line:'Hôm nay, trong thành Đa-vít, Đấng Cứu Độ đã sinh ra cho anh em.'}
];
export const homilyStart=45;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const windowed=(time,a,b)=>ease((time-a)/.95)*ease((b-time)/.95);
const pi=Math.PI;

// Waypoints are local to the nave. Use the service clock, so entering midway
// or resuming a suspended tab never requires replaying the procession.
function walk(t,points){
  const i=points.findIndex(p=>p[0]>t);
  const [start,x,z,angle]=points[i<0?points.length-1:Math.max(0,i-1)];
  const [end,u,v,to]=i>0?points[i]:[start+1,x,z,angle];
  const f=clamp((t-start)/(end-start)),turn=Math.atan2(Math.sin(to-angle),Math.cos(to-angle));
  const speed=Math.hypot(u-x,v-z)/(end-start);
  const stride=Math.sin(t*7.3)*Math.min(1,speed)*windowed(t,start-.65,end+.65);
  const depth=z+(v-z)*f;
  return {x:x+(u-x)*f,z:depth,y:.075+.408*ease((-depth-17.46)/.74),
    yaw:angle+turn*ease(f),stride};
}
export function ceremony(t,duration,end){
  const left=duration-t;
  const ambo=[2.78,-18.19,pi-.18],altar=[0,-20.48,pi];
  const priest=walk(t,[
    [0,0,2,0],[15,0,-16.98,0],[17,0,-16.98,-pi/2],
    [18.4,1.62,-17.1,0],[19.6,1.62,-18.19,pi],[34,1.62,-18.19,pi],
    [35,1.62,-18.19,-pi/2],[36.5,...ambo],[end,...ambo],
    [end+.6,2.78,-18.19,0],[end+2.6,2.22,-20.48,pi/2],[end+5,...altar],
    [duration-86,...altar],[duration-84,2.22,-20.48,pi],
    [duration-81.7,2.2,-17.02,pi/2],[duration-80,0,-16.99,pi],
    [duration-12,0,-16.99,pi],[duration,0,1.8,pi]
  ]);
  const reader=walk(t,[[0,3.43,-18.19,pi],[20,3.43,-18.19,pi],[22,...ambo],
    [34,...ambo],[36,3.43,-18.19,pi]]);
  const servers=[-1,1].map(s=>walk(t,[
    [0,s*.39,.15,0],[13.6,s*.39,-17,0],[15,s*.39,-17,-s*pi/2],
    [16,s*1.12,-16.49,pi],[end,s*1.12,-16.49,pi],
    [end+2,s*1.54,-18.16,0],[duration-102,s*1.54,-18.16,0],
    [duration-100,s*1.12,-16.49,0],[duration-15,s*1.12,-16.49,0],
    [duration-13.6,s*.39,-16.4,pi],[duration,s*.39,3.6,pi]
  ]));
  return {priest,reader,servers,bow:windowed(t,15,17),host:windowed(left,94,99),
    chalice:windowed(left,87,92),offer:windowed(t,end+1,duration-100),
    blessing:windowed(left,13,16),response:t>=34&&t<38};
}

// Local coordinates face -Z. The right hand starts on the positive X side.
const crossPath=[[0,0],[0,1],[0,0],[-1,.36],[1,.36],[0,0]];
function crossAt(progress){
  const u=clamp(progress)*5,i=Math.min(4,Math.floor(u)),f=ease(u-i);
  const [x,y]=crossPath[i],[nx,ny]=crossPath[i+1];
  return {amount:ease(u)*ease(5-u),across:x+(nx-x)*f,high:y+(ny-y)*f};
}

export function congregationRite(t,left){
  if(t>=19.8&&t<23.8)return {label:'Làm dấu Thánh Giá',cross:crossAt((t-19.8)/4)};
  if(left<=83.5&&left>80){
    const u=83.5-left;
    return {label:'Chúc bình an',turn:windowed(u,0,3.5),bow:windowed(u,.68,2.82)};
  }
  if(left<=16&&left>13)return {label:'Phép lành cuối lễ',cross:crossAt((16-left)/3),blessing:true};
  return null;
}
