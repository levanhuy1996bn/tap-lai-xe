import {decodeRoom,themes} from './homes.js';

export const lighting={
  warm:['Vàng ấm','#ffcf93',10],day:['Trắng sáng','#f1fbff',16],
  soft:['Dịu mắt','#ffb397',4],off:['Tắt đèn','#ffffff',0]
};
export const presets=[
  ['Góc đọc sách','sea','03b48a'],
  ['Phòng thoáng','oak','380b75'],
  ['Góc thư giãn','rose','b37045']
];
function cleanLights(data){
  return Object.fromEntries(['living','upstairs','kitchen','bedroom','garden','pool','balcony']
    .filter(area=>Object.hasOwn(lighting,data?.[area])).map(area=>[area,data[area]]));
}
export function readDecor(key){
  let saved;
  try{saved=JSON.parse(localStorage.getItem(key))}catch{}
  const slots=Array.from({length:3},(_,i)=>{
    const slot=saved?.slots?.[i];
    if(!decodeRoom(slot?.code)||!Object.hasOwn(themes,slot.theme))return null;
    return {code:slot.code,theme:slot.theme,lights:cleanLights(slot.lights)};
  });
  return {slots,lights:cleanLights(saved?.lights)};
}
