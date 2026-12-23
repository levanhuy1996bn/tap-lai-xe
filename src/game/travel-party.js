export const phases={waiting:'Đang đón bạn',moving:'Đang di chuyển',paused:'Đã dừng · Chờ người lái',stop:'Đã đến điểm nối chuyến',done:'Đã về Bắc Thành'};
export function partyRoute(r){
  const last=r.island?3:1;
  const mode=r.leg===0||r.leg===last?r.mode:'boat';
  const cities=r.island?['Bắc Thành','Hải Minh','Vịnh Ngọc','Hải Minh','Bắc Thành']:['Bắc Thành','Hải Minh','Bắc Thành'];
  return {mode,from:cities[r.leg],to:cities[r.leg+1],last,back:r.leg===last||r.leg===2};
}
export function partySeat(r,n){
  const {mode}=partyRoute(r);
  if(!n)return 'Người lái';
  if(mode==='coach')return String((r.row_no-1)*2+n);
  if(mode==='air')return r.row_no+(n===1?'A':'B');
  return (r.row_no===1?'A':'B')+n;
}
export function partyProgress(r,now){
  const ms=r.phase==='moving'?Math.max(0,Math.min(6000,now-r.received))*r.pace/100:0;
  return Math.min(1,(r.elapsed+ms)/r.duration);
}
export function partyRegion(r,f){
  const {mode,from,to}=partyRoute(r);
  if(f<.35)return from;
  if(f>=.65)return to;
  return {coach:'Trạm Bến Gió',air:'Vùng chuyển tiếp',boat:'Ngoài khơi'}[mode];
}
