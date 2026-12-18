export function radioList(config){
  const channels=[
    {id:'city',name:'Phố đêm',url:'/audio/radio/city.mp3',scheduled:true},
    {id:'coast',name:'Đường ven biển',url:'/audio/radio/coast.mp3',scheduled:true}
  ];
  try{
    const list=JSON.parse(config||'[]');
    if(Array.isArray(list))for(const item of list){
      if(!item||typeof item.name!=='string'||!item.name.trim()||!/^https:\/\//i.test(item.url))continue;
      let url;
      try{url=new URL(item.url)}catch{continue}
      if(!url||url.username||url.password||channels.some(c=>c.url===url.href))continue;
      channels.push({id:url.href,url:url.href,name:item.name.trim()});
    }
  }catch{}
  return channels;
}

export function nextSong(index,count,step,shuffle,random=Math.random){
  if(!count)return -1;
  if(index<0)return 0;
  if(shuffle&&count>1)return (index+1+Math.floor(random()*(count-1)))%count;
  return (index+step+count)%count;
}

export function cabinMix(car,duck,now){
  const foot=car.onFoot;
  const distance=foot?Math.hypot(foot.x-car.x,foot.z-car.z):0;
  const open=car.doorStep&&now-car.doorStep.at<520;
  const gain=foot?(open?.8:.34)*Math.max(0,1-distance/32)**2:1;
  return {gain:gain*(duck?.22:1),frequency:foot?(open?9000:1250):20000};
}

export function audioChain(audio){
  const ctx=new AudioContext();
  const filter=ctx.createBiquadFilter(),volume=ctx.createGain();
  volume.gain.value=0;
  filter.type='lowpass';
  ctx.createMediaElementSource(audio).connect(filter).connect(volume).connect(ctx.destination);
  return {
    resume:()=>ctx.resume(),
    close:()=>ctx.close(),
    mix({gain,frequency},level){
      filter.frequency.setTargetAtTime(frequency,ctx.currentTime,.045);
      volume.gain.setTargetAtTime(gain*level,ctx.currentTime,.06);
    }
  };
}
