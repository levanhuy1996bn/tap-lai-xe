// Only use room snapshots for readiness. Peer poses can be interpolated or stale.
export function rally(team){
  const drivers=team.members.filter(m=>!m.riding);
  const leader=drivers.find(m=>m.id===team.host);
  const ready=drivers.filter(m=>m.ready);
  const participants=team.trip?drivers.filter(m=>team.trip.ids.includes(m.id)):drivers;
  const arrived=participants.filter(m=>m.arrived&&!m.away).length;
  const missing=ready.find(m=>m.away);
  const distant=leader&&ready.find(m=>Math.hypot(m.x-leader.x,m.z-leader.z)>120);
  let hint='';
  if(!leader)hint='Trưởng đoàn cần về xe của mình.';
  else if(!leader.ready)hint='Chờ trưởng đoàn sẵn sàng.';
  else if(missing)hint='Chờ tài xế kết nối lại.';
  else if(ready.length<2)hint='Cần thêm một tài xế sẵn sàng.';
  else if(distant)hint='Xe đã sẵn sàng cần về trong 120 m quanh trưởng đoàn.';
  const share=team.rewards&&ready.every(m=>m.account)?[0,0,277200,240000,220000][ready.length]??0:0;
  return {hint,share,arrived,count:drivers.length,ready:ready.length};
}

export function rallyDistance(member,team){
  if(member.away||member.riding)return '';
  const point=team.goal??team.members.find(m=>m.id===team.host);
  if(!point||point===member)return '';
  const d=Math.hypot(member.x-point.x,member.z-point.z);
  if(!Number.isFinite(d))return '';
  if(team.goal&&d<12)return member.arrived?'Trong vòng':'Dừng xe trong vòng';
  return (team.goal?'Cách đích ':'Cách trưởng đoàn ')+Math.ceil(d)+' m';
}

export function sharedStage(team){
  const goal=team.goal;
  if(team.trip||!goal?.route?.[goal.stage])return null;
  const waiting=team.members.filter(m=>!m.riding&&(!m.arrived||m.away));
  return {
    progress:(goal.stage+1)+'/'+goal.route.length,
    final:goal.stage===goal.route.length-1,
    waiting,
    request:{token:goal.token,stage:goal.stage}
  };
}
