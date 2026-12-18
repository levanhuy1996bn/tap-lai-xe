export const dispatch={
  ambulance:{unit:'Cấp cứu',call:'Có người cần chuyển viện',vehicle:'Xe con',accept:'Nhận ca cấp cứu'},
  fire:{unit:'Cứu hỏa',call:'Cháy tại khu tập kết hàng',vehicle:'Tải C1',accept:'Nhận ca cứu hỏa'}
};
export function responseReview(active,seconds,damage,now=Date.now()){
  if(!dispatch[active.kind]||!Number.isFinite(active.since))return null;
  const elapsed=Math.max(0,now-active.since);
  const safe=!active.damaged&&damage<=active.damage;
  const timely=elapsed<=seconds*1000;
  return {safe,timely,elapsed:Math.ceil(elapsed/1000),seconds,grade:!safe?'Cần cải thiện an toàn':timely?'Hoàn thành tốt':'An toàn · Quá giờ'};
}

const ease=t=>{const v=Math.max(0,Math.min(1,t));return v*v*(3-2*v)};
export function stretcherFrame(t,pickup){
  const u=pickup?t:1-t;
  const lift=ease(u/.24),roll=ease((u-.28)/.54);
  return {
    door:ease(u/.2)*(1-ease((u-.83)/.17)),
    lift,roll,legs:1-ease((u-.46)/.22),
    height:.37+.47*lift,
    offset:2.42-3.47*roll
  };
}
