import {lagoon,reservePose} from './game/wildlife.js';

const sides=[-1,1],ink='#201d24',ivory='#fff1cf';
export function reserveAnimal(api,e,j,t){
  const {x,y,z,yaw,phase,depth}=reservePose(e,j,t);
  const i=e.i,a=phase*9,step=Math.sin(a);
  const k=i>=8?.8+.18*Math.sin(j):j?.83:1;
  const ball=(c,x,y,z,w,h=w,d=w)=>api.ball(c,x*k,y*k,z*k,w*k,h*k,d*k);
  const rod=(c,x,y,z,u,v,w,r)=>api.rod(c,x*k,y*k,z*k,u*k,v*k,w*k,r*k);
  const eyes=(w,h,d,r=.052)=>{
    for(const s of sides){
      ball(ink,s*w,h,d,r);
      ball(ivory,s*w,h+.32*r,d-.84*r,r*.32);
    }
  };
  const jump=i===4?.54*Math.max(0,step):0;
  if(i<8&&i!==1&&i!==6){
    api.origin(x,.169,z,yaw);
    ball(['#898249',null,'#365634','#c88d49','#916938','#455e3e',null,'#ad964c'][i],0,0,0,.72,.016,1.31);
  }
  if(depth>.05){
    api.origin(x,lagoon.surface+.022,z,yaw);
    for(const s of sides)for(let n=0;n<8;n++){
      const u=(n/8+t*.53)%1;
      const r=(i===1?.68:.38)+.68*u;
      const wake=depth*(1-u)*.09;
      ball('#b6e1d4',s*r,0,-.83+u*3,wake,.022,wake*3);
      if(depth<.96)ball('#a8d8ce',s*(.45+u),Math.sin(u*Math.PI)*.48,-.5+.68*Math.sin(n*4),.057);
    }
  }
  api.origin(x,y+jump,z,yaw,depth*.061*Math.sin(phase*6));
  if(i>=8&&j<5){
    for(let n=0;n<5;n++){
      const bubble=(t*.86+n*1.47+j)%7;
      ball('#9adfea',.58*Math.cos(bubble),(.6+bubble-y)/k,1.12,.04+.013*n);
    }
  }
  if(i===8){
    const pulse=.68+.12*Math.cos(a);
    ball('#a5e6ff',0,0,0,pulse,.41,pulse);
    ball('#bb98ed',0,-.21,0,pulse+.02,.18,pulse+.02);
    for(let n=0;n<7;n++){
      const theta=n*6.28/7,u=.42*Math.sin(theta),v=.42*Math.cos(theta);
      const drift=.23*Math.sin(a+n),c=n%2?'#edaaff':'#8edcff';
      rod(c,u,-.24,v,u+drift,-.87,v+.13,.044);
      rod(c,u+drift,-.87,v+.13,u,-1.26-.25*Math.sin(n),v+.36,.028);
    }
    return;
  }
  if(i===9){
    ball('#2074f1',0,0,0,.144,.36,.58);
    ball('#1744ab',0,.25,.06,.08,.18,.39);
    for(const s of sides){
      ball(ink,s*.105,.085,.12,.045,.165,.365);
      ball('#2185ed',s*.146,.09,.02,.02,.103,.17);
      rod('#ffd832',s*.1,-.08,-.25,s*.29,-.13,.03,.044);
      rod('#ffdb35',0,0,.44,.18*step,s*.22,.72,.096);
    }
    eyes(.101,.053,-.394,.044);
    return;
  }
  const coat=['#898582','#895f61','#df721f','#bc773c','#bc6541','#603d2c','#4b663d','#30272b'][i];
  const h=[1.23,1,.87,1.65,.88,1.06,.28,1.23][i];
  const w=[.72,.85,.38,.55,.37,.59,.47,.5][i];
  const len=[1.49,1.51,1.12,1.29,.59,1.12,1.34,.72][i];
  ball(coat,0,h,0,w,w*.96,len);
  const biped=i===4||i===7;
  for(const s of sides){
    for(const d of biped?[1]:sides){
      const u=s*w*.61,v=d*len*.55,stride=biped?(i===4?step:s*step):d*s*step;
      const foot=v+(.29+.31*depth)*stride-(biped?.43:0);
      const knee=v-(biped?.42:.09)+.14*stride;
      const leg=i===7?'#c98d74':coat;
      rod(leg,u,h,v,u,h*.55,knee,w*.31);
      rod(leg,u,h*.55,knee,u,.09+depth*h*.3,foot,i===7?.052:w*.22);
      ball(i===6?coat:ink,u,.083+depth*h*.3,foot-.09,w*.29,.094,biped?.27:.156);
    }
  }
  if(i===6){
    ball(coat,0,.26,-1.48,.37,.23,.77);
    ball('#bfba88',0,.154,-1.77,.313,.093,.57);
    eyes(.23,.437,-1.43,.078);
    for(let n=0;n<11;n++)ball('#334626',0,.71-.18*Math.cos(n*.628),-1+n*.2,.15,.104,.12);
    rod(coat,0,h,.84,.24*step,.19,1.85,.238);
    rod(coat,.24*step,.19,1.85,.6*step,.15,2.91,.119);
    return;
  }
  if(biped){
    const neck=i===7?'#d6b3a1':coat,H=i===7?2.44+.13*step:1.84;
    rod(neck,0,h,-.32,0,H,-.67,i===7?.096:.187);
    ball(neck,0,H,-.71,.205,.212,.26);
    ball(i===7?'#eea875':'#d4966a',0,H-.063,-.98,.135,.092,.189);
    eyes(.145,H+.044,-.884);
    if(i===7){
      for(const s of sides)ball('#eddfc1',s*.39,h,.09,.15,.284,.54);
      ball(ivory,0,h+.06,.59,.36,.26,.34);
    }else{
      ball(ink,0,H-.04,-1.14,.073);
      rod(coat,0,h,.34,0,.26,1.24,.19);
      rod(coat,0,.26,1.24,0,.09,1.99,.089);
      for(const s of sides){
        rod(coat,s*.12,H+.09,-.62,s*.22,H+.42,-.53,.065);
        rod(coat,s*.17,1.32,-.42,s*.21,1,-.77,.078);
      }
    }
    return;
  }
  const H=[1.18,.99,1.11,2.67,0,1.35][i]+step*.046;
  const f=i===3?-1.55:-len,R=i===3?.29:w*.76;
  rod(coat,0,h,-.63,0,H,f,R*.89);
  ball(coat,0,H,f,R,R,R*1.13);
  const muzzle=i===1?'#ac7979':i===5?'#ad805a':i===2?ivory:coat;
  ball(muzzle,0,H-.13,f-R,R*.94,R*.62,R*.93);
  eyes(R*.68,H+.062,f-R*.77,.066);
  for(const s of sides){
    ball(coat,s*R*.71,H+R*.79,f,.122,.16,.09);
    ball(ink,s*.41*R,H-.06,f-1.8*R,.055);
  }
  if(i===0){
    rod(ivory,0,H+.12,f-.8,0,H+.74,f-.99,.105);
    rod('#c3b7a3',0,H+.26,f-.58,0,H+.51,f-.66,.094);
    ball('#76777a',0,h+.1,-.58,.77,.76,.37);
  }
  if(i===3)for(const s of sides)ball('#995e31',0,h+.48,s*.48,.4,.54,.41);
  if(i===2){
    for(const s of sides)for(let n=0;n<8;n++){
      const v=-.84+.24*n;
      ball(ink,s*w*.91*Math.sqrt(1-(v/len)**2),h+.063,v,.062,.265,.049);
    }
    for(let n=0;n<9;n++)ball(n%2?ink:coat,.31*Math.sin(a*.35+n*.32),h-.065*n,.94+n*.13,.084,.112,.135);
  }
}
