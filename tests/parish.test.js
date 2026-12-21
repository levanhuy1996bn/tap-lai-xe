import sermons from '../src/game/homilies.json' with {type:'json'};
import {readFileSync} from 'node:fs';
import {chapelImpulse} from '../src/game/parish-audio.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {installChurches,stepChurchDoors,nearbyPew} from '../src/game/churches.js';
import {stepParish,preacherPose,serviceAt,choirBreath} from '../src/game/parish.js';

test('Ca đoàn nghỉ khi linh mục bắt đầu giảng',()=>{
  assert.ok(choirBreath(3,1)>0);
  assert.equal(preacherPose(3).mouth,0);
  assert.equal(choirBreath(26,1),0);
  assert.ok(preacherPose(28).hand>.9);
  assert.match(serviceAt(25).line,/Anh chị em thân mến/);
  assert.equal(serviceAt(56).singing,false);
});

const world={objects:[],branchRails:[]};
installChurches(world);
for(const site of world.churches)test(site.id+' · vào lễ, chia ghế và ra về',()=>{
  const car={x:site.x,z:site.z+8,yaw:0,vehicle:{body:{front:-2,rear:2,halfWidth:1}}};
  const pew=site.pews.at(-1);
  const spot={x:site.x+pew.dx+Math.sign(pew.dx)*(pew.length/2-.5),z:site.z+pew.dz};
  const seat=nearbyPew(world,spot);
  car.onFoot={...spot,activity:{seat}};
  let opened=false;
  function advance(seconds){
    for(let i=0;i<60*seconds;i++){
      stepParish(world,car,1/60);
      stepChurchDoors(world,car.onFoot,1/60);
      if(site.open===1)opened=true;
      for(const a of site.people)if(Math.abs(a.z-8)<2)assert.ok(Math.abs(a.x)>1);
    }
  }
  advance(32);
  assert.ok(opened);
  assert.equal(site.open,0);
  assert.equal(new Set(site.people.map(a=>a.pew)).size,12);
  for(const a of site.people){
    assert.equal(a.sit,1);
    if(a.pew===pew)assert.ok(Math.abs(site.x+a.x-seat.x)>.7);
    const next=nearbyPew(world,{x:site.x+a.x,z:site.z+a.z});
    assert.ok(Math.abs(site.x+a.x-next.x)>.7);
  }
  advance(Math.ceil(sermons[site.style].reduce((total,p)=>total+p.length,0))+60);
  assert.ok(site.people.every(a=>a.visits===1));
});

for(const [id,parts] of Object.entries(sermons))test(id+' · bài giảng và phụ đề',()=>{
  let time=24;
  const lines=[];
  for(const [index,part] of parts.entries()){
    const audio=readFileSync('public/audio/homilies/'+id+'-'+index+'.mp3');
    const duration=audio.length/6000; // 48 kbps mono
    assert.ok(duration<part.length&&duration>part.cues.at(-1)[1]);
    for(const [start,end,line] of part.cues){
      const cue=serviceAt(time+(start+end)/2,id);
      assert.equal(cue.clip,index);
      assert.equal(cue.line,line);
      lines.push(line);
    }
    assert.equal(serviceAt(time+part.length-.15,id).line,undefined);
    time+=part.length;
  }
  assert.ok(time-24>=180&&time-24<=300);
  assert.ok(serviceAt(time+.01,id).singing);
  assert.equal(lines.join(' '),readFileSync('docs/phase-59.5/'+id+'.txt','utf8').trim().replace(/\s+/g,' '));
});

test('Phản xạ stereo đến sau tiếng trực tiếp và tắt dần',()=>{
  const ctx={sampleRate:48000,createBuffer:(channels,n)=>{
    const data=Array.from({length:channels},()=>new Float32Array(n));
    return {getChannelData:i=>data[i]};
  }};
  const tails=Object.keys(sermons).map(id=>{
    const impulse=chapelImpulse(ctx,id);
    const left=impulse.getChannelData(0);
    assert.equal(left.slice(0,800).some(Boolean),false);
    assert.notDeepEqual(left.slice(0,5000),impulse.getChannelData(1).slice(0,5000));
    assert.ok(left.slice(-500).every(v=>Math.abs(v)<.002));
    return left.length;
  });
  assert.equal(new Set(tails).size,3);
});
