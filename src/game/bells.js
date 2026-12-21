import {bellMix} from './liturgy.js';

// The towers share a clock but have independent direction and attenuation.
export function churchBells(ctx,bus){
  const buffers=new Map(),towers=new Map();
  function stop(site){
    const tower=towers.get(site);
    if(!tower)return;
    tower.source.stop();
    tower.pan.disconnect();
    towers.delete(site);
  }
  function quiet(){for(const site of towers.keys())stop(site)}
  function load(bell){
    const cached=buffers.get(bell);
    if(cached&&(!cached.retry||ctx.currentTime<cached.retry))return cached.data;
    const entry={};
    buffers.set(bell,entry);
    fetch(import.meta.env.BASE_URL+'audio/'+bell+'.wav')
      .then(response=>response.arrayBuffer()).then(bytes=>ctx.decodeAudioData(bytes))
      .then(data=>{entry.data=data}).catch(()=>{entry.retry=ctx.currentTime+10});
  }
  function update(scene,car){
    const event=car.liturgy;
    if(!scene||scene.musicOnly||!scene.settings.roadVolume||!scene.settings.ambientVolume||
       !event)return quiet();
    if(event.preload&&scene.route?.churches?.some(site=>bellMix(car,site).level>0))load(event.preload);
    if(event.chime==null)return quiet();
    const {bell,chime}=event;
    const sites=scene.route?.churches??[];
    for(const site of towers.keys())if(!sites.includes(site))stop(site);
    for(const site of sites){
      const mix=bellMix(car,site);
      if(!mix.level){stop(site);continue}
      const buffer=load(bell);
      const now=ctx.currentTime;
      let tower=towers.get(site);
      if(tower&&(bell!==tower.bell||Math.abs(now-tower.start-chime)>.55)){
        stop(site);
        tower=null;
      }
      if(!buffer)continue;
      if(!tower){
        const source=ctx.createBufferSource(),pan=ctx.createStereoPanner(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
        source.buffer=buffer;
        if(chime>=buffer.duration)continue;
        source.connect(filter).connect(gain).connect(pan).connect(bus);
        gain.gain.value=0;
        source.start(0,chime);
        tower={source,pan,filter,gain,bell,start:now-chime};
        towers.set(site,tower);
      }
      tower.gain.gain.setTargetAtTime(mix.level*(bell==='midnight'&&car.parish ? .5 : 1),now,.065);
      tower.pan.pan.setTargetAtTime(mix.pan,now,.1);
      tower.filter.frequency.setTargetAtTime(mix.cutoff,now,.1);
    }
  }
  return {quiet,update};
}
