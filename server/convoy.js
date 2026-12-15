import {seatAction,detach,startCrew,crewProgress,paymentEnabled,payCrew} from './crew.js';
import {community} from './community.js';
import {plateNumber} from '../src/game/plate.js';
import {Room,ServerError} from '@colyseus/core';
import {randomUUID} from 'node:crypto';
import {versions,models,validInput,spawn} from '../src/game/convoy.js';
import {generateDatExploration,advanceDat,prepareDatAhead} from '../src/dat.js';
import {DAT_REGIONS} from '../src/dat-frontier.js';
import {DAT_WEATHER} from '../src/dat-clock.js';

const sessions=new Set();
const clean=(value,n)=>typeof value==='string'?value.replace(/[\p{C}]/gu,'').trim().slice(0,n):'';
export class Convoy extends Room {
  maxClients=12;
  players=new Map();
  banned=new Set();
  weather='clear';
  goal=null;
  tick=0;
  async onCreate(o){
    if(o.protocol!==versions.protocol || o.generatorVersion!==versions.generatorVersion)throw new ServerError(400,'Phiên bản không khớp');
    if(o.private===true){
      this.invite=randomUUID();
      await this.setPrivate(true);
    }
    this.seed=randomUUID();
    this.start=Date.now();
    this.onMessage('input',(c,m)=>{
      const p=this.players.get(c.sessionId);
      if(!p || p.riding || !validInput(m,p.seq) || !this.limit(p))return;
      const {seq,gear,engineOn,handbrake,signal,throttle,brake,left,right}=m;
      Object.assign(p,{seq,signal,last:this.tick,input:{gear,engineOn,handbrake,throttle,brake,left,right}});
    });
    this.onMessage('action',(c,m)=>this.action(c,m));
    this.setSimulationInterval(()=>this.step(),50);
  }
  limit(p){
    if(p.window!==Math.floor(this.tick/20)){p.window=Math.floor(this.tick/20);p.count=0}
    return ++p.count<=40;
  }
  async onAuth(c,o){
    if(o.protocol!==versions.protocol || o.generatorVersion!==versions.generatorVersion)throw new ServerError(400,'Cần tải lại phiên bản mới');
    if(this.invite && this.players.size && o.invite!==this.invite)throw new ServerError(403,'Link mời không hợp lệ');
    if(plateNumber(o.plate??'')===null)throw new ServerError(400,'Biển số không hợp lệ');
    let identity;
    if(o.token){
      const url=process.env.VITE_SUPABASE_URL,key=process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      if(!url||!key || typeof o.token!=='string')throw new ServerError(401,'Chưa cấu hình xác thực');
      const res=await fetch(url+'/auth/v1/user',{headers:{apikey:key,Authorization:'Bearer '+o.token},signal:AbortSignal.timeout(5000)});
      const id=res.ok && (await res.json()).id;
      if(!id)throw new ServerError(401,'Phiên đăng nhập hết hạn');
      identity='user:'+id;
    }else{
      if(process.env.CONVOY_REQUIRE_AUTH==='1' || !/^[a-f0-9-]{36}$/.test(o.guest))throw new ServerError(401,'Cần đăng nhập');
      identity='guest:'+o.guest;
    }
    if(this.banned.has(identity))throw new ServerError(403,'Bạn đã bị mời ra khỏi phòng');
    return identity;
  }
  onJoin(c,o,identity){
    if(sessions.has(identity))throw new ServerError(409,'Phiên này đã ở trong đoàn');
    this.route??=generateDatExploration(this.seed,DAT_REGIONS);
    const id=c.sessionId;
    const slot=Array.from({length:12},(_,i)=>i).find(i=>![...this.players.values()].some(p=>p.slot===i));
    const vehicle=models.find(v=>v.id===o.vehicle)?.id??models[0].id;
    const run=spawn(this.route,vehicle,slot);
    const p={id,identity,plate:plateNumber(o.plate??""),slot,vehicle,run,name:clean(o.name,22)||'Tài xế '+(slot+1),seq:0,last:0,ready:false,signal:null};
    p.ranking=community().register(identity,o.club);
    p.pending=0;
    sessions.add(identity);
    this.players.set(id,p);
    this.host??=id;
    this.welcome(c,p);
  }
  welcome(c,p){
    p.previous=new Map();
    if(p.ranking)Object.assign(p.ranking,community().progress(p.identity));
    c.send('welcome',{ranking:p.ranking,...versions,seed:this.seed,slot:p.slot,start:this.start,invite:this.invite??''});
    this.roster();
  }
  roster(){
    const trip=this.trip;
    this.broadcast('team',{trip:trip?{type:trip.type,stage:trip.stage,index:trip.index,total:trip.stops.length,ids:trip.ids,share:trip.share}:null,
      rewards:paymentEnabled(),host:this.host,weather:this.weather,goal:this.goal,
      members:[...this.players.values()].map(({id,name,plate,vehicle,ready,away,arrived,riding,request,identity})=>({id,name,plate,vehicle,ready,riding,request,account:identity.startsWith('user:'),away:!!away,arrived:!!arrived}))});
  }
  action(c,m){
    const p=this.players.get(c.sessionId);
    if(!p||!m||!this.limit(p))return;
    const other=this.players.get(m.id);
    if(m.type==='chat'){
      const text=clean(m.text,160);
      if(text && this.tick>=(p.chatAt??0)){
        p.chatAt=this.tick+20;
        this.broadcast('chat',{id:p.id,name:p.name,text});
      }
      return;
    }
    if(m.type==='report'&&other&&other!==p){
      if(this.tick>=(p.reportAt??0)){
        p.reportAt=this.tick+200;
        community().report(this.roomId,p.identity,other.identity);
        c.send('reported',true);
      }
      return;
    }
    if(m.type==='forget'&&p.identity.startsWith('user:')){
      p.ranking=null;
      community().remove(p.identity);
      c.send('forgotten',true);
      return;
    }
    const driving=this.trip?.stage==='driving';
    const locked=driving&&this.trip.ids.includes(p.id);
    if(['askRide','allowRide','unseat','cancelRide'].includes(m.type)){
      if(m.type==='allowRide'&&driving&&this.trip.ids.includes(other?.id))return;
      if(!seatAction(this.players,p,other,m.type)){c.send('tip','Hai xe cần dừng trong 15 m và còn chỗ.');return}
    }else if(m.type==='ready'&&!locked&&!p.riding)p.ready=!p.ready;
    else if(m.type==='retryPay'&&p.id===this.host&&this.trip?.stage==='failed'){
      this.trip.stage='paying';
      this.settle(this.trip);
    }else if(m.type==='endTrip'&&p.id===this.host&&['driving','done'].includes(this.trip?.stage)){
      this.trip=null;
      this.goal=null;
      for(const member of this.players.values())member.arrived=false;
    }else if(['tour','freight'].includes(m.type)&&p.id===this.host&&!this.trip){
      this.trip=startCrew(this.players,p,m.type,paymentEnabled());
      if(!this.trip){c.send('tip','Cần trưởng đoàn và ít nhất một tài xế cùng sẵn sàng, dừng trong 120 m.');return}
      this.goal=this.trip.stops[0];
      for(const member of this.players.values())member.arrived=false;
    }
    else if(m.type==='rescue' && !locked && !p.riding && ![...this.players.values()].some(m=>m.riding===p.id) && Math.abs(p.run.car.speed)<.1 && this.tick>=(p.rescueAt??0)){
      p.rescueAt=this.tick+200;
      p.run=spawn(this.route,p.vehicle,p.slot);
      p.input=null;
      this.welcome(c,p);
      return;
    }else if(p.id!==this.host)return;
    else if(m.type==='kick'&&other&&other!==p){
      this.banned.add(other.identity);
      if(other.away)other.kicked=true;
      else this.clients.getById(other.id)?.leave(4003);
      return;
    }else if(m.type==='weather'&&typeof m.value==='string'&&Object.hasOwn(DAT_WEATHER,m.value))this.weather=m.value;
    else if(m.type==='goal'&&!this.trip){
      const {x,z}=m;
      if(!Number.isFinite(x)||!Number.isFinite(z)||Math.hypot(x-p.run.car.x,z-p.run.car.z)>5000)return;
      this.goal={x,z};
      for(const member of this.players.values())member.arrived=false;
    }else return;
    this.roster();
  }
  async settle(trip){
    try{await payCrew(trip);trip.stage='done'}catch{trip.stage='failed'}
    this.roster();
  }
  step(){
    this.tick++;
    const cars=[];
    for(const p of this.players.values()){
      if(p.riding)continue;
      const {car}=p.run;
      const input=p.input&&!p.away&&this.tick-p.last<10?p.input:{brake:true,handbrake:true,engineOn:false,gear:'P'};
      if(input.gear===car.gear || Math.abs(car.speed)<.25 || input.gear==='N')car.gear=input.gear;
      car.engineOn=input.engineOn;
      car.handbrake=input.handbrake;
      car.datStartedAt=this.start;
      car.datClock=(this.tick-1)/20;
      if(this.tick%6===p.slot%6)prepareDatAhead(p.run);
      const before=p.run.distanceDriven;
      advanceDat(p.run,{...input,progressiveSteering:true,weather:this.weather},.05);
      if(p.ranking&&!p.away){
        p.pending+=Math.min(1.12,Math.max(0,p.run.distanceDriven-before));
        if(this.tick%40===0)this.flush(p);
      }

      const {x,z,yaw,speed,steer}=car;
      cars.push({id:p.id,x,z,yaw,speed,steer,brake:input.brake,signal:p.signal,seq:p.seq,clock:car.datClock});
    }
    for(const p of this.players.values()){
      const driver=this.players.get(p.riding);
      if(driver){
        const {x,z,yaw,speed,steer,datClock}=driver.run.car;
        Object.assign(p.run.car,{x,z,yaw,speed,steer,datClock});
        p.run.progress=driver.run.progress;
        p.run.route=driver.run.route;
        p.run.car.examBounds=driver.run.route.bounds;
        p.run.car.course.heightAt=driver.run.route.heightAt;
        cars.push({id:p.id,x,z,yaw,speed,steer,seq:p.seq,clock:datClock});
      }
      const car=p.run.car;
      const arrived=!!this.goal&&!p.away&&Math.abs(car.speed)<.1&&Math.hypot(car.x-this.goal.x,car.z-this.goal.z)<12;
      if(arrived!==!!p.arrived){p.arrived=arrived;this.roster()}
    }
    if(crewProgress(this.trip,this.players)){
      if(this.trip.stage==='driving'){
        this.goal=this.trip.stops[this.trip.index];
        for(const m of this.players.values())m.arrived=false;
      }else{
        for(const m of this.players.values())m.ready=false;
        if(this.trip.stage==='paying')this.settle(this.trip);
      }
      this.roster();
    }
    for(const c of this.clients){
      const p=this.players.get(c.sessionId);
      if(!p)continue;
      const {x,z}=p.run.car;
      // A string retains an unchanged nearby vehicle. Refresh all every second.
      const next=new Map();
      const frame=[];
      for(const v of cars){
        if(Math.hypot(x-v.x,z-v.z)>=240)continue;
        const old=p.previous?.get(v.id);
        next.set(v.id,v);
        const unchanged=old && old.x===v.x && old.z===v.z && old.yaw===v.yaw &&
          old.speed===v.speed && old.steer===v.steer && old.brake===v.brake && old.signal===v.signal;
        frame.push(v.id!==p.id && this.tick%20 && unchanged?v.id:v);
      }
      p.previous=next;
      c.send('frame',frame);
    }
  }
  flush(p){
    const metres=Math.floor(p.pending);
    if(!p.ranking||!metres)return;
    community().add(p.identity,metres);
    p.pending-=metres;
    const client=this.clients.getById(p.id);
    if(client)client.send('progress',{...p.ranking,...community().progress(p.identity)});
  }
  async onLeave(c,consented){
    const p=this.players.get(c.sessionId);
    if(!p)return;
    if(!consented&&!this.banned.has(p.identity)){
      p.away=true;
      this.roster();
      try{
        const back=await this.allowReconnection(c,20);
        if(p.kicked){back.leave(4003);return}
        p.away=false;
        this.welcome(back,p);
        return;
      }catch{}
    }
    this.flush(p);
    sessions.delete(p.identity);
    this.players.delete(p.id);
    for(const m of this.players.values()){
      if(m.riding===p.id)detach(m);
      if(m.request===p.id)m.request=null;
    }
    if(this.trip?.stage==='driving'&&this.trip.ids.includes(p.id)){
      this.trip=null;this.goal=null;
      this.broadcast('tip','Một tài xế đã rời đoàn. Chuyến nhóm đã hủy.');
    }
    if(this.host===p.id)this.host=this.players.keys().next().value;
    this.roster();
  }
  onDispose(){for(const p of this.players.values())sessions.delete(p.identity)}
}
