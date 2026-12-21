// Local forward is -Z. Limb pairs move on opposite phases.
const dark='#202329',white='#fff4db',gold='#f9aa30';
const fur=['#8d939d','#edac4a',white,'#d99642',white,'#ae6741','#ff8491',dark];
const scale=[1.46,1.36,1,.94,.74,.88,.92,.78];
export function animal(api,i,x,z,yaw,phase,size,eat=0){
  const k=scale[i]*size,coat=fur[i],step=Math.sin(phase);
  const ball=(c,u,y,v,w,h=w,d=w)=>api.ball(c,k*u,k*y,k*v,k*w,k*h,k*d);
  const rod=(c,u,y,v,a,b,d,r)=>api.rod(c,k*u,k*y,k*v,k*a,k*b,k*d,k*r);
  api.origin(x,.16,z,yaw);
  if(i>=6){
    const flamingo=i===6;
    for(const s of [-1,1]){
      const foot=s*step*.11;
      rod(flamingo?'#bb615a':gold,s*.086,.85,0,s*.1,.08,foot,.038);
      ball(flamingo?'#bb615a':gold,s*.1,.05,foot-.08,.09,.045,.16);
    }
    const y=flamingo?1.06:.66;
    ball(coat,0,y,0,.32,flamingo?.28:.56,flamingo?.52:.3);
    if(flamingo){
      rod(coat,0,y,-.31,0,1.46,-.55,.068);
      rod(coat,0,1.46,-.55,0,1.83-.53*eat,-.41-.17*eat,.065);
    }else ball(white,0,.64,-.135,.27,.47,.19);
    const h=flamingo?1.86-.53*eat:1.13+.14*eat,v=flamingo?-.44-.17*eat:-.08;
    ball(coat,0,h,v,.21);
    ball(gold,0,h-.05,v-.21,.089,.063,.15);
    if(flamingo)ball(dark,0,h-.12,v-.31,.069,.105,.065);
    for(const s of [-1,1]){
      ball(flamingo?'#ee526c':dark,s*.29,y,.03,.095,.25,flamingo?.38:.15);
      ball(white,s*.103,h+.025,v-.169,.051);
      ball(dark,s*.103,h+.025,v-.21,.024);
    }
    return;
  }
  const y=[1.31,1.56,1.24,.88,.88,1.2][i],w=[.61,.43,.41,.4,.51,.36][i];
  const leg=i===4?dark:coat;
  ball(coat,0,y,0,w,w*1.13,.89);
  for(const s of [-1,1])for(const end of [-1,1]){
    const u=s*w*.61,v=end*.54,foot=v+step*s*end*.18;
    rod(leg,u,y,v,u,y*.52,v+.063*end,w*.34);
    rod(leg,u,y*.52,v+.063*end,u,.12,foot,w*.255);
    ball(i===3?coat:dark,u,.11,foot-.04,w*.31,.102,w*.39);
  }
  rod(leg,0,y+.12,.77,.17*step,y-.44,1.08,.042);
  ball(dark,.17*step,y-.44,1.08,.076,.14,.065);
  const h=(y+(i===1?1.73:i===5?.81:.37))*(1-eat)+eat*(i===0?1.78:1.24/k)+Math.sin(phase*.5)*.064;
  const f=i===1?-1.18-.72*eat:-.92;
  rod(coat,0,y,-.49,0,h,f,i===1?.18:w*.78);
  if(i===3)ball('#8c4527',0,h-.035,f+.1,.55,.59,.43);
  ball(coat,0,h,f,i===4?.49:.37,i===0?.49:.39,.39);
  if(i!==0){
    ball(i===2?'#50494a':white,0,h-.13,f-.31,.238,.164,.228);
    ball(dark,0,h-.09,f-.51,.095,.063,.05);
  }
  for(const s of [-1,1]){
    if(i===0){
      ball('#777f8b',s*.42,h,f+.06,.36,.54,.14);
      rod(white,s*.21,h-.23,f-.22,s*.29,h-.47,f-.59,.055);
    }else{
      ball(i===4?dark:coat,s*.28,h+.31,f,.115,i===2?.21:.14,.103);
      if(i===4)ball(dark,s*.17,h+.04,f-.319,.147,.154,.085);
    }
    ball(dark,s*.164,h+.049,f-(i===4?.402:.346),.049);
    ball(white,s*.161,h+.065,f-(i===4?.443:.385),.015);
    if(i===1||i===5){
      rod('#794524',s*.14,h+.29,f,s*.22,h+.62,f+.1,.05);
      if(i===5)rod('#794524',s*.18,h+.48,f,s*.38,h+.68,f-.04,.032);
      else ball('#794524',s*.22,h+.62,f+.1,.08);
    }
    if(i===2)for(let j=-3;j<=3;j++){
      const z=j*.2;
      ball(dark,s*w*Math.sqrt(1-(z/.9)**2)*.89,y+.05,z,.06,.39-.02*Math.abs(j),.055);
    }
    if(i===1||i===5)for(let j=-2;j<=2;j++){
      const z=j*.28;
      ball(i===1?'#944e29':white,s*w*Math.sqrt(1-(z/.9)**2)*.93,y+.07*(j%2),z,i===1?.114:.05);
      if(i===1){
        const u=.5+j*.14;
        ball('#944e29',s*.156,(y+.12)*(1-u)+h*u,-.49*(1-u)+f*u,.068,.09,.096);
      }
    }
  }
  if(i===0){
    rod(coat,0,h,f-.31,.08*step,h-.63,f-.51,.137);
    rod(coat,.08*step,h-.63,f-.51,.21*step,h-1,f-.8,.098);
  }
  if(i===2)for(let j=0;j<5;j++)ball(dark,0,y+.46+j*.05,-.38-j*.1,.072,.16,.1);
}

// A shared fusiform body with a vertical shark tail or horizontal dolphin flukes.
export function swimmer(api,type,t){
  const {ball,rod}=api;
  const fin=Math.sin(t*4);
  if(type==='ray'){
    ball('#39618a',0,0,0,1.26,.13,.76);
    for(const s of [-1,1])ball('#39618a',s*1.04,.16*fin,.1,.57,.083,.41);
    rod('#203553',0,0,.48,.3*fin,.04,2,.046);
    return;
  }
  if(type==='turtle'){
    ball('#577941',0,0,0,.64,.32,.85);
    ball('#afce62',0,.06,-.86,.216);
    for(const s of [-1,1]){
      ball('#a8c867',s*.63,fin*.14,-.32,.43,.09,.21);
      ball('#a8c867',s*.42,-.05,.61,.24,.09,.18);
      ball(dark,s*.14,.1,-.99,.04);
    }
    return;
  }
  const small=type==='clown',dolphin=type==='dolphin';
  const c=small?'#ff8125':dolphin?'#578ba7':'#64788e',r=small?.32:1;
  ball(c,0,0,0,.37*r,.43*r,1.24*r);
  ball(white,0,-.21*r,-.13*r,.318*r,.25*r,.99*r);
  ball(c,0,.03*r,1.08*r,.213*r,.232*r,.72*r);
  if(dolphin)ball(c,0,-.047,-1.21,.18,.113,.415);
  if(small)for(const z of [-.16,.1])ball(white,0,0,z,.12,.14,.041);
  rod(c,0,.24*r,0,0,.78*r,.26*r,.108*r);
  for(const s of [-1,1]){
    ball(dark,s*.25*r,.07*r,-.87*r,.056*r);
    rod(c,s*.22*r,0,-.24*r,s*.81*r,-.24*r,.24*r,.094*r);
    ball(c,dolphin?s*.31:.12*fin*r,dolphin?.18*fin:s*.28*r,1.75*r,
      dolphin?.39:.073*r,dolphin?.08:.38*r,.21*r);
  }
}
