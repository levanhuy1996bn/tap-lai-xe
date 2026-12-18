export const defaults = {axis:0, dead:12, gain:100, invert:false, gas:'b7', brake:'b6'};
export function axisValue(raw, {dead,gain,invert}) {
  if (!Number.isFinite(raw)) return 0;
  const magnitude = Math.max(0, Math.abs(raw)*100-dead)/(100-dead);
  return Math.sign(raw)*(invert?-1:1)*Math.min(1,magnitude*gain/100) || 0;
}
export function pedalValue(pad, key) {
  const index=Number(key.slice(1));
  const raw=key.startsWith('b') ? pad.buttons[index]?.value : pad.axes[index];
  if (!Number.isFinite(raw)) return 0;
  const pressure=key.startsWith('b') ? raw : (1+(key.startsWith('-')?-raw:raw))/2;
  return Math.min(1,Math.max(0,(pressure-.05)/.95));
}
export function tiltAngle({beta,gamma}, rotation) {
  if (![beta,gamma].every(Number.isFinite)) return null;
  switch ((rotation+360)%360) {
    case 90: return beta;
    case 270: return -beta;
    case 180: return -gamma;
    default: return gamma;
  }
}
export function devices(){
  try { return Array.from(navigator.getGamepads?.()??[]).filter(p=>p?.connected!==false && p); }
  catch { return []; }
}
const profiles=new Map();
function read(key,fallback){
  try { return JSON.parse(localStorage.getItem('drive53:'+key))??fallback; }
  catch { return fallback; }
}
export function save(key,value){
  try {localStorage.setItem('drive53:'+key,JSON.stringify(value));} catch {}
  profiles.set(key,value);
}
export function profile(id,pad){
  if(!profiles.has(id)) profiles.set(id,{...defaults,...(pad && pad.mapping!=='standard'?{gas:'none',brake:'none'}:{}),...read(id,{})});
  return profiles.get(id);
}
export const deviceState={mode:read('mode','auto'), tilt:null, center:null, rotation:null};
export function orientation(event){
  const rotation=window.screen.orientation?.angle??window.orientation??0;
  const angle=tiltAngle(event,rotation);
  if(angle===null)return;
  if(deviceState.rotation!==rotation || deviceState.center===null) deviceState.center=angle;
  Object.assign(deviceState,{rotation,tilt:angle});
}
export function selectedPad(list){
  const {mode}=deviceState;
  return list.find(p=>mode==='auto'?p.mapping==='standard':mode==='pad:'+p.id);
}
export function sample(){
  const {mode,tilt,center}=deviceState;
  if(mode==='off') return null;
  if(mode==='tilt') return tilt===null?null:{steer:axisValue((tilt-center)/35,profile('tilt')),gas:0,brake:0};
  const pad=selectedPad(devices());
  if(!pad)return null;
  const config=profile('pad:'+pad.id,pad);
  return {steer:axisValue(pad.axes[config.axis],config),gas:pedalValue(pad,config.gas),brake:pedalValue(pad,config.brake)};
}
export function combine(current,reading){
  if(!reading)return current;
  const {steer,gas,brake}=reading;
  const analog=!!steer&&!current.touchSteering&&!current.left&&!current.right;
  return {...current,...(analog?{analogSteering:true,left:Math.max(0,-steer),right:Math.max(0,steer)}:{}),
    throttle:current.throttle||gas>0, brake:current.brake||brake>0,
    gasLevel:current.throttle?1:gas, brakeLevel:current.brake?1:brake};
}
export function padInput(current){
  return document.hidden || !document.hasFocus() ? current : combine(current,sample());
}
export function stopTilt(){
  window.removeEventListener('deviceorientation',orientation);
  if(deviceState.mode==='tilt')deviceState.mode='off';
  deviceState.tilt=deviceState.center=null;
}
