import {canDrive,jobs,offer} from './career.js';

const dispatch={hospital:'ambulance',mall:'fire',mart:'mechanic'};

export function serviceDesk(type,profile){
  const kind=dispatch[type];
  if(!kind||!profile||profile.active)return null;
  const job=jobs[kind];
  const vehicle=job.truck?'Tải C1':job.passenger?'Xe con':'Xe con hoặc tải C1';
  return {kind,title:job.title,requirements:vehicle+' · '+job.level+' XP',
    contract:canDrive(profile,kind)?offer(profile,kind):null};
}
