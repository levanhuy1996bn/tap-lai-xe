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
