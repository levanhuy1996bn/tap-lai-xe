export const accounts=['Cá nhân','Hộ gia đình','Doanh nghiệp'];
export const assets=['Xe VF 3','Nhà mái ngói','Máy cày Đồng Nam'];
export const roles80=['Giao dịch viên','Tư vấn vay','Giám định viên'];
export const clients=['Ngọc Mai','Quốc Huy','Thu Lan'];
export const policies=['Xe','Nhà','Sức khỏe','Hàng vận chuyển'];
export const exclusions=['Không gồm cứu hộ, hao mòn đã có và lần sửa đã được giảm phí.','Chỉ sửa rò nước trong ca quản lý nhà cho thuê.','Chỉ hóa đơn điều trị đã trả tại Hòa An.','Chỉ phụ phí đổi sang đường bộ khi giao đơn hợp tác xã.'];
export const branch={x:402.21,z:-108,stop:{x:402.21,z:-102},id:'bank80',icon:'₫',label:'Ngân hàng An Bình',color:'#155774'};
export const period=60000;
export const freshBank=()=>({accounts:[0,0,0],receipts:[],cover:{},cases:[],decisions:[]});
export const labels80={in:'Nộp tiền',out:'Rút tiền',wire:'Chuyển khoản',save:'Mở tiết kiệm',sync:'Gửi định kỳ',close:'Tất toán tiết kiệm',loan:'Trả trước',pay:'Trả kỳ',settle:'Trả hết nợ',defer:'Giãn kỳ',policy:'Mua bảo hiểm',claim:'Nộp hồ sơ',review:'Kết quả bồi thường',shift:'Nhận ca',decide:'Lương nghiệp vụ'};
export function premium(i,t){
 const [fee,excess,limit]=[[1000,500,30000],[700,500,20000],[200,200,3000],[60,100,200]][i];
 return {fee:fee*(t+1),excess:t?0:excess,limit:limit*(t+1)};
}
export function credit(p,i,option){
 const price=[35000000,p.owned.includes('dat-city-bike')?5000000:85000,12000][i];
 const down=price*(option<2?20:40)/100,principal=price-down,terms=option%2?6:3;
 const debt=principal+Math.ceil(principal*terms/100);
 return {price,down,principal,terms,debt,total:down+debt,part:Math.ceil(debt/terms)};
}
export function savings(a,now){
 const mature=now>=a.end;
 const interest=mature?Math.floor(a.unit*(a.count*a.term-a.count*(a.count-1)/2)/100):0;
 return {interest,value:a.unit*a.count+interest,mature};
}
export function dueSavings(a,now){
 return a?.auto?Math.max(0,Math.min(a.term,1+Math.floor((now-a.start)/period))-a.count):0;
}
export function claimKind(action,key){
 if(action==='service'&&key==='repair'||action==='roadfix'||action==='tow')return 0;
 if(action==='property'&&/^[a-z]+:repair:[01]$/.test(key))return 1;
 if(action==='hospital'&&key==='pay')return 2;
 if(action==='village'&&/^ship:\d+:2$/.test(key))return 3;
 return -1;
}
// A policy takes its first eligible, paid invoice. Re-submission never creates a new invoice.
export function invoice(p,next,action,key){
 const i=claimKind(action,key),bank=next.driver_life?.bank,policy=bank?.cover[i];
 if(!policy||policy.bill||i!==3&&next.balance>=p.balance||i===0&&policy.asset!==p.vehicle)return next;
 const cost=i===3?300:p.balance-next.balance-(action==='tow'?30000:action==='roadfix'?10000:0);
 if(cost<=0)return next;
 const edit=structuredClone(bank);
 edit.cover[i].bill={rev:next.revision,amount:cost,key:key??action};
 return {...next,driver_life:{...next.driver_life,bank:edit}};
}
export function bankAction(p,key,id,now,car){
 const bad=()=>{throw Error('Invalid bank action')};
 if(!id||!/^([a-z]+):[0-9]:[0-9]{1,9}:[0-9]$/.test(key))bad();
 const [op,x,y,z]=key.split(':'),i=+x,n=+y,v=+z;
 const life={...p.driver_life},b=structuredClone(life.bank??freshBank()),a=b.accounts,t=b.save,d=b.loan,c=b.cover[i];
 if(b.receipts.some(r=>r.id===id))bad();
 now=Math.max(Math.floor(now),b.last||0);
 let delta=0,value=0,owned=p.owned,homes=p.homes;
 if(['in','out','wire'].includes(op)&&i<3&&n>0){
  if(op==='wire'){
   value=n;
   if(v>=3||v===i||a[i]<n)bad();
   a[i]-=n;a[v]+=n;
  }else{
   delta=op==='in'?-n:n;if(a[i]<delta)bad();a[i]-=delta;
  }
 }else if(op==='save'&&!t&&i<3&&n>=100&&a[0]>=n&&v<6){
  value=n;const term=[1,2,4][v%3];a[0]-=n;b.save={goal:i,unit:n,term,start:now,end:now+period*term,count:1,auto:v>=3};
 }else if(op==='sync'&&dueSavings(t,now)){
  const count=Math.min(dueSavings(t,now),Math.floor(a[0]/t.unit));
  if(!count||now>=t.end)bad();
  value=t.unit*count;a[0]-=value;t.count+=count;
 }else if(op==='close'&&t){
  value=savings(t,now).value;a[0]+=value;delete b.save;
 }else if(op==='loan'&&!d&&!p.active&&i<3&&v<=3){
  const q=credit(p,i,v);
  if(i===0){
   if(owned.includes('vf3')||p.xp<(owned.includes('dat-city-bike')?1400:50))bad();
   owned=[...owned,'vf3'];
  }else if(i===1){
   if(homes.includes('tile')||p.estate?.properties?.tile?.deal||p.estate?.transfers?.tile?.units?.some(u=>u?.due>Date.now()))bad();
   homes=[...homes,'tile'];
  }else{if(b.tractor)bad();b.tractor=true}
  delta=-q.down;b.loan={...q,asset:i,left:q.debt,due:now+period};
 }else if(op==='defer'&&d&&!d.deferred&&p.balance<Math.min(d.left,d.part)){
  d.deferred=true;d.due=Math.max(now,d.due)+period;
 }else if((op==='pay'||op==='settle')&&d){
  delta=-Math.min(d.left,op==='pay'?d.part:d.left);d.left+=delta;d.due+=period;
  if(!d.left)delete b.loan;
 }else if(op==='policy'&&i<4&&!c&&v<=1){
  if(i===0&&(!p.vehicle||['dat-city-bike','dat-road-bike'].includes(p.vehicle)||p.garage?.[p.vehicle]?.damage>0||car?.damage>0||p.road?.insured?.[p.vehicle]))bad();
  if(i===2&&life.hospital?.visit)bad();
  const q=premium(i,v);delta=-q.fee;b.cover[i]={...q,asset:i===0?p.vehicle:null};
 }else if(op==='claim'&&c?.bill&&c.review==null){
  c.document=n;c.review=now+5000;delete c.reason;
 }else if(op==='review'&&c?.review!=null&&now>=c.review){
  delete c.review;
  if(c.document!==c.bill.rev)c.reason='missing';
  else{
   delta=Math.min(c.limit,Math.max(0,c.bill.amount-c.excess));
   b.cases=[{type:i,bill:c.bill,paid:delta},...b.cases].slice(0,10);delete b.cover[i];
  }
 }else if(op==='shift'&&i<3&&!b.shift&&!p.active&&!life.work?.shift){
  b.shift={role:i,ready:now+10000,caseNo:(b.serial||0)+1};b.serial=b.shift.caseNo;
 }else if(op==='decide'&&b.shift?.role===i&&n===b.shift.caseNo&&v<=1&&now>=b.shift.ready&&!p.active){
  delta=v===n%2?500:0;
  b.decisions=[{...b.shift,decision:v,pay:delta},...b.decisions].slice(0,10);delete b.shift;
 }else bad();
 if(p.balance+delta<0)throw Error('Insufficient funds');
 b.last=now;
 b.receipts=[{id,rev:p.revision+1,op,i,v,value:Math.abs(delta)||value,delta,at:now},...b.receipts].slice(0,40);
 life.bank=b;
 return {...p,owned,homes,balance:p.balance+delta,revision:p.revision+1,driver_life:life};
}
