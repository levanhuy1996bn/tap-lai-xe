import GUI from 'three/addons/libs/lil-gui.module.min.js';
import {defaults,tuning} from './game/scene-tuning.js';

export function panel(){
  const ui=new GUI({title:'Ánh sáng · Hồ Sen',width:252});
  const key='vdo:lighting:98';
  let saved;
  try{saved=JSON.parse(localStorage.getItem(key))}catch{}
  const inputs=[];
  for(const [name,label,min,max] of [
    ['azimuth','Hướng nắng',-180,180],['exposure','Phơi sáng',.6,1.5],
    ['sun','Nắng',0,2],['shadow','Bóng',0,1],['fog','Tầm nhìn',.65,1.5],
    ['roughness','Độ nhám sơn',.6,1.5],['bloom','Quầng sáng'],['edges','Khử răng cưa'],['vignette','Tối viền']
  ]){
    const value=saved?.[name];
    if(typeof value===typeof defaults[name]&&(min==null||value>=min&&value<=max))tuning[name]=value;
    inputs.push(ui.add(tuning,name,min,max).name(label));
  }
  const apply=values=>{Object.assign(tuning,values);inputs.forEach(c=>c.updateDisplay())};
  const controls={
    save(){localStorage.setItem(key,JSON.stringify(tuning));saved={...tuning}},
    recall(){if(saved)apply(saved)},
    reset(){apply(defaults)}
  };
  ui.add(controls,'save').name('Lưu cấu hình');
  ui.add(controls,'recall').name('So với bản đã lưu');
  ui.add(controls,'reset').name('Mặc định');
  return ()=>{ui.destroy();Object.assign(tuning,defaults)};
}
