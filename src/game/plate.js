// Cosmetic game identifier. Restrict public text to a numeric plate and a short series.
export function plateNumber(value){
  if(typeof value!=='string'||value.length>16)return null;
  if(!value.trim())return '';
  const m=/^([0-9]{2})[ -]?([A-Za-z]{1,2}[0-9]?)[ -]?([0-9]{3})\.?([0-9]{2})$/.exec(value.trim());
  return m ? m[1]+m[2].toUpperCase()+'-'+m[3]+'.'+m[4] : null;
}
export const plateKey=id=>'vdo:plate:1:'+id;
export function readPlate(id){
  try{return plateNumber(localStorage.getItem(plateKey(id))) || ''}catch{return ''}
}

// Display estimate only. Migration 030 recalculates the fee from the number.
export function plateOffer(raw){
  const number=plateNumber(raw);
  if(!number)return null;
  const digits=number.slice(-6).replace('.','');
  if(/^([0-9])\1{4}$/.test(digits))return {number,price:5000000,tier:'Ngũ quý'};
  if(/([0-9])\1{3}$/.test(digits))return {number,price:1500000,tier:'Đuôi tứ quý'};
  if('0123456789'.includes(digits))return {number,price:1500000,tier:'Số tiến'};
  if(/([0-9])\1{2}$/.test(digits))return {number,price:500000,tier:'Đuôi tam hoa'};
  if(digits===[...digits].reverse().join(''))return {number,price:500000,tier:'Đối xứng'};
  return {number,price:150000,tier:'Biển thường'};
}
