import {outfits} from './outfits.js';
import {personal} from './cloud.js';
export const choices={
  build:['Cân đối','Nhỏ gọn','Cao thanh','Vai rộng'],
  skin:['Mật ong','Nâu đậm','Nâu sáng','Đồng'],
  hair:['Nâu sẫm','Đen','Nâu hạt dẻ'],
  cut:['Mái lệch','Vuốt cao','Búi sau','Tóc bob'],
  face:['Trái xoan','Mặt tròn','Góc cạnh','Mặt dài'],
  top:['Polo','Áo khoác','Thể thao','Áo có mũ'],
  pants:['Xanh than','Đen','Kaki','Xám'],
  accessory:['Không','Ba lô','Mũ lưỡi trai','Kính']
};
// Older saves paired the hairstyle with the hair colour.
export function lookIndex(look,key){
  if(look[key]!==undefined)return look[key];
  if(key==='cut')return look.hair;
  if(key==='build'||key==='face'||key==='top')return 0;
}
export function validLook(look){
  return !!look&&Object.entries(choices).every(([key,values])=>{
    const index=lookIndex(look,key);
    return Number.isInteger(index)&&index>=0&&index<values.length;
  });
}
export function readLook(){
  try{
    const look=JSON.parse(localStorage.getItem(personal('vdo:look')));
    if(validLook(look))return look;
  }catch{}
  return {skin:0,hair:0,pants:0,accessory:0};
}
export function footPose(p){
  if(!p)return null;
  const {x,z,facing,stride=0,moving,running,outfit,look}=p;
  return {x,z,facing,stride,moving,running,outfit,look,waving:performance.now()<p.waveUntil,shaking:performance.now()<p.shakeUntil};
}
export function validFoot(p,car){
  return (p.shaking==null||typeof p.shaking==='boolean')&&validLook(p.look)&&Number.isInteger(p.outfit)&&p.outfit>=0&&p.outfit<4
    &&[p.x,p.z,p.facing,p.stride].every(Number.isFinite)&&Math.hypot(p.x-car.x,p.z-car.z)<=41
    &&[p.moving,p.running,p.waving].every(v=>typeof v==='boolean');
}

// Local outfit slots only contain cosmetic indices. Never load profile fields from them.
export function outfitSlots(data){
  return Array.from({length:3},(_,i)=>{
    const item=data?.[i];
    if(!validLook(item)||!Number.isInteger(item.shirt)||item.shirt<0||item.shirt>=4)return null;
    const outfit={shirt:item.shirt};
    for(const key of Object.keys(choices))if(item[key]!==undefined)outfit[key]=item[key];
    return outfit;
  });
}
export function loadOutfits(){
  try{return outfitSlots(JSON.parse(localStorage.getItem(personal('vdo:outfit-slots'))))}
  catch{return outfitSlots(null)}
}

export function readOutfit(){
  try {
    const n=Number(localStorage.getItem(personal('vdo:outfit')));
    return outfits[n]?n:0;
  } catch { return 0; }
}
