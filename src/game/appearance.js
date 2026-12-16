import {personal} from './cloud.js';
export const choices={
  skin:['Mật ong','Nâu đậm','Nâu sáng','Đồng'],
  hair:['Nâu sẫm','Đen','Nâu hạt dẻ'],
  pants:['Xanh than','Đen','Kaki','Xám'],
  accessory:['Không','Ba lô','Mũ lưỡi trai','Kính']
};
export function validLook(look){
  return !!look&&Object.entries(choices).every(([key,values])=>Number.isInteger(look[key])&&look[key]>=0&&look[key]<values.length);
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
  return {x,z,facing,stride,moving,running,outfit,look,waving:performance.now()<p.waveUntil};
}
export function validFoot(p,car){
  return validLook(p.look)&&Number.isInteger(p.outfit)&&p.outfit>=0&&p.outfit<4
    &&[p.x,p.z,p.facing,p.stride].every(Number.isFinite)&&Math.hypot(p.x-car.x,p.z-car.z)<=41
    &&[p.moving,p.running,p.waving].every(v=>typeof v==='boolean');
}

// Local outfit slots only contain cosmetic indices. Never load profile fields from them.
export function outfitSlots(data){
  return Array.from({length:3},(_,i)=>{
    const item=data?.[i];
    if(!validLook(item)||!Number.isInteger(item.shirt)||item.shirt<0||item.shirt>=4)return null;
    const {shirt,skin,hair,pants,accessory}=item;
    return {shirt,skin,hair,pants,accessory};
  });
}
export function loadOutfits(){
  try{return outfitSlots(JSON.parse(localStorage.getItem(personal('vdo:outfit-slots'))))}
  catch{return outfitSlots(null)}
}
