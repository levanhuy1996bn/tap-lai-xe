import {drivingMs} from './poll.js';
import {newId} from '../uuid.js';
import {datPoint,followRide,generateDatExploration} from '../dat.js';

import {spawn,guildModel} from './convoy.js';

export const poseInterval=drivingMs.pose;
const heartbeat=drivingMs.heartbeat;
const errors={
  'Wheel unavailable':'Dừng xe và kết thúc chuyến nhóm trước khi bàn giao lái.',
  'Hire crew first':'Tất cả tài xế sẵn sàng cần nhận lời thuê trước.',
  'Equipment missing':'Đội còn thiếu xe chuyên dụng cho hợp đồng này.',
  'Wrong work step':'Kiểm tra lượt, dừng trong 12 m, đi đủ 400 m và bật thiết bị bằng U.',
  'Invalid shared route':'Chọn 1–5 điểm, mỗi chặng tối đa 5 km, hai điểm cách nhau ít nhất 10 m.',
  'Route changed':'Tuyến đã thay đổi. Kiểm tra lại điểm hẹn.',
  'Waiting for crew':'Chờ các tài xế kết nối và dừng trong vòng 12 m.',
  'Already joined':'Tài khoản đang trong đoàn. Nếu vừa mất mạng, chờ 35 giây rồi thử lại.',
  'Select finish':'Trưởng đoàn mở bản đồ M đặt đích cách mọi xe 10–5.000 m khi thi đỗ hoặc 200–5.000 m khi tính giờ.',
  'Not at finish':'Dừng xe trong vùng đích và kiểm tra quãng đường đã đi.',
  'Locked guild car':'Xe hội chưa mở. Chọn lại xe ở sảnh.',
  'Consent required':'Lời mời đã hết hạn hoặc chưa được xác nhận.',
  'Room full':'Phòng đã đủ 4 người.',
  'Invalid invite':'Link mời không hợp lệ.',
  'Crew not ready':'Cần ít nhất hai tài xế sẵn sàng, cùng dừng trong 120 m.',
  'Reward cooldown':'Có tài xế vừa nhận thưởng. Mỗi tài khoản được nhận một lần trong 10 phút.',
  'Invalid route':'Hãy tập trung trên trục đường chính rồi thử lại.',
  'Access denied':'Không thể vào phòng do giới hạn truy cập hoặc danh sách chặn.',
  'Action unavailable':'Chưa thể thực hiện. Khi đi chung, hai xe cần dừng trong 15 m.'
};
export const convoyError=e=>errors[e?.message]??(e?.code==='PGRST202'?'Chưa cài migration 021 trên Supabase.':'Không kết nối được phòng. Kiểm tra mạng và link mời.');
export function routeStops(run,type){
  const main=run.route.main;
  if(type==='crossCountry'){
    const start=run.progress;
    const end=start<main.length/2?main.length-35:35;
    return Array.from({length:7},(_,i)=>{
      const {x,z}=datPoint(main,start+(end-start)*(i+1)/7,end>start?2:-2);
      return {x,z};
    });
  }
  const sign=run.progress+1250<main.length?1:-1;
  return (type==='tour'?[350,750,1150]:[600]).map(distance=>{
    const {x,z}=datPoint(main,run.progress+sign*distance,2);
    return {x,z};
  });
}
import {validOffer} from './park-pair.js';
import {footPose,validFoot} from './appearance.js';
export function validPose(p){
  return p&&(p.park==null||validOffer(p.park))&&(p.tool===undefined||typeof p.tool==='boolean')&&(p.foot==null||validFoot(p.foot,p))&&typeof p.id==='string'&&[p.x,p.z,p.yaw,p.speed,p.steer,p.clock].every(Number.isFinite)
    &&Math.abs(p.x)<1e7&&Math.abs(p.z)<1e7&&Math.abs(p.speed)<=50&&Math.abs(p.steer)<2
    &&Math.abs(p.yaw)<1e5&&[null,'left','right','both'].includes(p.signal);
}
// Idle poses arrive every 2.4 s. Advance the blink locally between packets.
export function peerSignalLit(peer,side,now){
  if(peer.signal!=='both'&&peer.signal!==side)return false;
  return (peer.clock*1000+Math.max(0,now-peer.at))%760<380;
}
// Keep the original field names so clients from the previous build can still join.
// Quantize only the broadcast copy. Authoritative sync still uses the full pose.
const round=(n,scale)=>Math.round(n*scale)/scale;
export function compactPose(frame){
  const {x,z,yaw,speed,steer,clock,foot,id,brake,signal}=frame;
  const pose={id,x:round(x,100),z:round(z,100),yaw:round(yaw,10000),speed:round(speed,100),
    steer:round(steer,1000),clock:round(clock,1000),signal};
  if(frame.park)pose.park=frame.park;
  if(brake)pose.brake=true;
  if(frame.tool)pose.tool=true;
  if(foot)pose.foot={...foot,x:round(foot.x,100),z:round(foot.z,100),
    facing:round(foot.facing,10000),stride:round(foot.stride,100)};
  return pose;
}
export function shouldSend(previous,next,ms){
  return !previous||ms>=2400||JSON.stringify(previous.park)!==JSON.stringify(next.park)||JSON.stringify(previous.foot)!==JSON.stringify(next.foot)||['x','z','yaw','steer','speed','signal','brake','tool'].some(k=>previous[k]!==next[k]);
}

// PostgreSQL owns membership and the trip. Realtime packets only animate peers.
// Nearby actors cross cell boundaries at full rate. Distant actors keep a coarse pose.
export function zoneDelay(local,remote){
  const a=local.onFoot?.ride?.origin??local.onFoot??local,b=remote.foot??remote;
  const gap=Math.hypot(a.x-b.x,a.z-b.z);
  if(gap<=120)return 0;
  const cell=x=>Math.floor(x/200);
  return gap<400&&Math.max(Math.abs(cell(a.x)-cell(b.x)),Math.abs(cell(a.z)-cell(b.z)))<=1?250:1000;
}
function priorityPose(a,b){
  return !!(a.park||b.park)||['brake','signal','tool'].some(k=>!!a[k]!==!!b[k])||a.signal!==b.signal||!!a.foot!==!!b.foot;
}
export function createConvoy(client,events){
  let session=newId();
  const lease=events.owner&&'vdo:convoy:1:'+events.owner;
  const remember=()=>{
    if(!lease||!net.room.roomId)return;
    try{sessionStorage.setItem(lease,JSON.stringify({room:net.room.roomId,session,until:Date.now()+33000}))}catch{}
  };
  function forget(){
    try{if(lease&&JSON.parse(sessionStorage.getItem(lease))?.session===session)sessionStorage.removeItem(lease)}catch{}
  }
  const net={peers:new Map(),blocked:[],generation:0,connected:false,room:{},input:{}};
  let closed=false,channel,topic,subscribed=false,lastOk=Date.now(),timer,refreshTimer;
  let lastPose,lastSent=0,pending=false,queue=Promise.resolve(),presence=new Set();
  async function rpc(op,data={},room=net.room.roomId){
    const {data:result,error}=await client.rpc('vdo_convoy',{p_op:op,p_room:room??null,p_session:session,p_data:data})
      .abortSignal(AbortSignal.timeout(8000));
    if(error)throw error;
    return result;
  }
  const refresh=()=>{
    if(closed||refreshTimer)return;
    refreshTimer=setTimeout(()=>{refreshTimer=null;sync()},350);
  };
  function receive(p,fallback=false){
    if(!validPose(p)||p.id===net.room.sessionId||!net.team.members.some(m=>m.id===p.id&&!m.riding))return;
    const old=net.peers.get(p.id);
    if(old&&!fallback&&!priorityPose(old,p)&&net.riding!==p.id&&performance.now()-old.at<zoneDelay(net.run.car,p))return;
    // A delayed broadcast must not rewind a peer or the passenger camera.
    // Database snapshots use our clock, so don't compare them to remote time.
    if(!fallback&&old&&!old.fallback){
      const elapsed=(performance.now()-old.at)/1000;
      if(elapsed<3.2&&(p.clock<old.clock||Math.hypot(p.x-old.x,p.z-old.z)>55*elapsed+25))return;
    }
    net.peers.set(p.id,{...p,brake:!!p.brake,fallback,at:performance.now(),prev:old?{x:old.x,z:old.z,yaw:old.yaw}:p});
    if(net.riding===p.id)followRide(net.run,p);
  }
  function subscribe(next){
    if(topic===next)return;
    const previous=channel;
    topic=next;
    subscribed=false;
    presence.clear();
    if(previous)client.removeChannel(previous);
    const id=net.room.sessionId;
    const room=client.channel(topic,{config:{private:true,presence:{key:id},broadcast:{self:false}}});
    channel=room;
    room.on('broadcast',{event:'pose'},({payload})=>{if(channel===room&&!closed)receive(payload)})
      .on('broadcast',{event:'changed'},refresh)
      .on('presence',{event:'sync'},()=>{
        if(channel!==room||closed)return;
        presence=new Set(Object.keys(room.presenceState()));
        lastPose=null;
        refresh();
      }).subscribe(async state=>{
        if(channel!==room||closed)return;
        subscribed=state==='SUBSCRIBED';
        if(subscribed){
          lastPose=null;
          events.status('');
          try{await room.track({id})}catch{if(!closed&&channel===room)events.status('Chưa cập nhật được trạng thái có mặt.')}
          refresh();
        }else events.status('Realtime đang nối lại · Tạm đồng bộ chậm qua Supabase.');
      });
  }
  function update(result,reset=false){
    const {team,me}=result;
    const mine=team.members.find(m=>m.id===me);
    const wasRiding=net.riding;
    net.riding=mine.riding;
    if(net.riding&&net.run)net.run.car.onFoot=null;
    if(reset||!net.run||net.run.car.vehicle.id!==mine.vehicle){
      net.run=spawn(generateDatExploration('vdo3',team.region?[team.region]:['city','industry','plains','coast']),mine.vehicle,result.slot);
      if(mine.guildCar)net.run.car.vehicle=guildModel(net.run.car.vehicle);
      net.run.car.datStartedAt=result.start;
      net.run.car.datClock=Math.max(0,(Date.now()-result.start)/1000);
      net.run.car.convoy=net;
      if([mine.x,mine.z,mine.yaw].every(Number.isFinite))
        followRide(net.run,{...mine,speed:0,steer:0,clock:net.run.car.datClock});
      net.input={};lastPose=null;
      net.generation++;
      events.run(net.run);
    }else if(wasRiding&&!net.riding){
      Object.assign(net.run.car,{x:mine.x,z:mine.z,yaw:mine.yaw,speed:0,gear:'P',engineOn:false,handbrake:true});
      net.input={};
    }
    const gesture=mine.proposal;
    if(gesture?.kind==='shake'&&gesture.until!==net.lastShake){
      net.lastShake=gesture.until;
      const p=net.run.car.onFoot,q=net.peers.get(gesture.to)?.foot;
      if(p&&q&&Math.hypot(q.x-p.x,q.z-p.z)<2&&!net.blocked.includes(gesture.to)){
        p.facing=Math.atan2(p.x-q.x,p.z-q.z);
        p.shakeUntil=performance.now()+2400;
      }
    }
    if(wasRiding!==net.riding){net.peers.clear();lastPose=null}
    net.team=team;
    remember();
    const now=performance.now();
    for(const id of net.peers.keys())if(!team.members.some(m=>m.id===id&&!m.riding))net.peers.delete(id);
    for(const m of team.members){
      if(m.id===me||m.riding)continue;
      if(!subscribed||now-(net.peers.get(m.id)?.at??-Infinity)>3200)
        receive({...m,clock:net.run.car.datClock,speed:0,steer:0,signal:null},true);
      // Presence alone does not confirm a recent position for route advancement.
      if(!team.goal?.route&&presence.has(m.id))m.away=false;
    }
    events.team(team);events.ranking(result.ranking);events.chat(result.chat);
    lastOk=Date.now();
    if(!net.connected)events.status('');
    net.connected=true;
    subscribe(result.topic);
  }
  function enqueue(op,data){
    const seat=net.riding,generation=net.generation;
    queue=queue.then(async()=>{
      if(closed||op==='sync'&&(generation!==net.generation||seat!==net.riding))return;
      try{
        if(op==='sync'&&!net.connected){
          const state=await rpc('resume');
          if(closed)return;
          const mine=state.team.members.find(m=>m.id===state.me);
          if(!mine.riding&&Number.isFinite(mine.x)&&Number.isFinite(mine.z)){
            Object.assign(net.run.car,{x:mine.x,z:mine.z,yaw:mine.yaw,speed:0,gear:'P',handbrake:true,onFoot:null});
            net.input={};
          }
          update(state);
          events.status('Đã nối lại đoàn · Kiểm tra GPS trước khi đi tiếp.');
          return;
        }
        const result=await rpc(op,data);
        if(closed)return;
        update(result,op==='rescue');
        if(op!=='sync'&&subscribed)channel.send({type:'broadcast',event:'changed',payload:{}});
        if(op==='avoid')events.status('Đã chặn tài khoản và ngừng ghép phòng chung.');
        if(op==='report')events.status('Đã gửi báo cáo.');
        if(op==='forget')events.forgot();
      }catch(error){
        if(closed)return;
        if(error.code==='P0002'||Date.now()-lastOk>35000)return events.exit('Phiên đã kết thúc hoặc bạn đã rời phòng.');
        if(op!=='sync')events.status(['offerWheel','takeWheel'].includes(op)&&['Host only','Action unavailable'].includes(error.message)
          ?'Máy chủ chưa hỗ trợ giao lái. Kiểm tra migration 0128.':convoyError(error));
        else if(error.message==='Invalid movement'){
          const state=await rpc('resume');
          if(closed)return;
          const mine=state.team.members.find(m=>m.id===state.me);
          Object.assign(net.run.car,{x:mine.x,z:mine.z,yaw:mine.yaw,speed:0});
          update(state);
        }else{
          net.connected=false;
          events.status('Mất mạng · Đang thử kết nối lại…');
        }
      }
    }).catch(()=>{if(!closed)events.status('Chưa thể đồng bộ đoàn xe.')});
    return queue;
  }
  function sample(){
    const {x,z,yaw,speed,toolActive}=net.run.car;
    return {x,z,yaw,speed,tool:!!toolActive};
  }
  function sync(){
    if(pending||closed||!net.run)return;
    pending=true;
    enqueue('sync',sample()).finally(()=>{pending=false});
  }
  net.retry=sync;
  net.pose=signal=>{
    if(closed||!subscribed||!net.connected||net.riding||net.team.members.length<2)return;
    const {x,z,yaw,speed,steer,datClock}=net.run.car;
    const p=net.run.car.onFoot,park=p?.ride?.park;
    // Keep the parked avatar within the normal walking radius on the wire.
    const foot=footPose(park?{...p,...p.ride.origin,moving:false,stride:0}:p);
    const frame=compactPose({tool:net.run.car.toolActive,foot,park,id:net.room.sessionId,x,z,yaw,speed,steer,clock:datClock,brake:!!net.input.brake,signal});
    const now=performance.now();
    if(!shouldSend(lastPose,frame,now-lastSent))return;
    // Use the fastest required cadence in this private room. Riders always need their driver's pose.
    if(lastPose&&!priorityPose(lastPose,frame)&&now-lastSent<1000&&net.team.members.every(m=>{
      if(m.id===net.room.sessionId)return true;
      if(m.riding===net.room.sessionId)return false;
      const peer=net.peers.get(m.riding||m.id);
      return peer&&now-peer.at<3200&&now-lastSent<zoneDelay(net.run.car,peer);
    }))return;
    lastPose=frame;lastSent=now;
    channel.send({type:'broadcast',event:'pose',payload:frame});
  };
  net.action=(op,data)=>{
    if(closed||!net.connected)return;
    if(net.run?.car.onFoot&&!(op==='score'&&net.team.trip?.type==='expo')&&['offerWheel','takeWheel','workStep','rescue','askRide','allowRide','inviteRide','takeSeat','ready','tour','freight','crossCountry','parking','timed','score'].includes(op)){
      events.status('Lên xe trước khi thực hiện thao tác này.');
      return;
    }
    events.status('');
    if(['freight','tour','crossCountry'].includes(op))data={...data,stops:routeStops(net.run,op)};
    // Queue a fresh snapshot even if a heartbeat is already in flight.
    if(['workStep','offerWheel','takeWheel'].includes(op))enqueue('sync',sample());
    if(['nearChat','freight','tour','crossCountry','parking','timed','score','inviteRide','takeSeat','askRide','allowRide','unseat','rescue'].includes(op))sync();
    enqueue(op,data);
  };
  net.join=async(mode,id,options)=>{
    if(!client)throw Error('Missing Supabase');
    let result;
    if(mode==='resume'){
      const saved=JSON.parse(sessionStorage.getItem(lease));
      if(!saved||saved.until<Date.now()||id&&id!==saved.room)throw Error('Expired seat');
      session=saved.session;
      try{result=await rpc('resume',{},saved.room)}
      catch(e){if(e.code==='P0002')forget();throw e}
    }else result=await rpc(mode,options,mode==='link'?id:null);
    if(mode==='world'&&result.team.region!==options.region){await rpc('leave',{},result.room);throw Error('Invalid region')}
    net.room={roomId:result.room,sessionId:result.me};
    if(closed){await rpc('leave');return}
    net.privateRoom=!!result.invite;
    net.link=location.origin+'/doan-xe#room/'+result.room+(result.invite?'/'+result.invite:'');
    update(result);
    timer=setInterval(sync,heartbeat);
    window.addEventListener('online',refresh);
    window.addEventListener('pageshow',refresh);
    window.addEventListener('pagehide',hide);
  };
  function hide(e){
    if(e.persisted)return;
    if(lease)remember();else net.close();
  }
  net.close=()=>{
    if(closed)return;
    closed=true;net.connected=false;
    window.removeEventListener('online',refresh);
    window.removeEventListener('pageshow',refresh);
    window.removeEventListener('pagehide',hide);
    forget();
    clearInterval(timer);clearTimeout(refreshTimer);
    if(channel)client.removeChannel(channel);
    if(net.room.roomId)rpc('leave').catch(()=>{});
  };
  return net;
}
