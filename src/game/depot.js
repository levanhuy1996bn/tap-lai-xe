export const limitKg=2600;
export const pallets=[1200,1800,1400];
export function newDepot(){
  return {x:0,y:2,riding:false,raised:false,cargo:null,loaded:[],message:''};
}
export const weight=s=>s.loaded.reduce((kg,id)=>kg+pallets[id],0);
export const complete=s=>!!s&&weight(s)===limitKg;
export const lines=[1,2,3];
const moves={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
export function depotStep(s,action){
  const state={...s,message:''};
  const warn=message=>({...s,message});
  const {x,y,cargo,riding,raised,loaded}=s;
  if(action==='mount'){
    if(!riding&&(x!==1||y!==2))return warn('Đi đến xe nâng màu vàng.');
    if(cargo!==null||raised)return warn('Hạ càng và trả hàng trước.');
    if(riding)return warn('Bấm Ra kho để về xe tải.');
    return {...state,riding:true};
  }
  if(action==='lift'){
    if(!riding)return warn('Lên xe nâng trước.');
    if(raised){
      if(cargo===null)return {...state,raised:false};
      if(x===7&&lines.includes(y)&&y!==2&&!loaded.includes(y-1)){
        if(weight(s)+pallets[cargo]>limitKg)return warn('Quá tải. Trả pallet về kệ ban đầu.');
        if(cargo!==y-1)return warn('Căn đúng ô theo ký hiệu A hoặc C.');
        return {...state,cargo:null,loaded:[...loaded,cargo],raised:false};
      }
      if(x===3&&y===cargo+1)return {...state,cargo:null,raised:false};
      return warn('Hạ tại ô xe cùng ký hiệu hoặc trả về kệ.');
    }
    const id=y-1;
    const take=x===3&&lines.includes(y)&&!loaded.includes(id);
    return {...state,raised:true,cargo:take?id:null,message:take?'':'Càng trống · Hạ càng sát kệ trước khi nâng.'};
  }
  if(!moves[action])return s;
  const [dx,dy]=moves[action];
  const nx=x+dx,ny=y+dy;
  if(nx<0||nx>7||ny<0||ny>4)return s;
  if(!riding){
    if(nx>1)return warn('Lên xe nâng để vào khu xếp hàng.');
    if(nx===1&&ny!==2)return s;
    return {...state,x:nx,y:ny};
  }
  const occupied=(a,b)=>a===4&&lines.includes(b)&&!loaded.includes(b-1)&&cargo!==b-1;
  if(occupied(nx,ny)||cargo!==null&&occupied(nx+1,ny))return warn('Vướng pallet · Lùi lại và đổi làn.');
  return {...state,x:nx,y:ny};
}
