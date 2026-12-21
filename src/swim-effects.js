// A moving silhouette and air trail remain legible through opaque water.
export function diverTrail(api,x,z,yaw,surface,depth,t){
  if(depth<.12)return;
  api.origin(x,surface+.036,z,yaw);
  const c=depth>.65?'#126881':'#185975';
  api.ball(c,0,0,-.45,.155,.036,.17);
  api.ball(c,0,0,.02,.22,.028,.4);
  for(const s of [-1,1]){
    const a=.5+.5*s*Math.sin(t*4);
    api.rod(c,s*.16,0,-.19,s*(.34+.23*a),0,.42-.98*a,.052);
    api.rod(c,s*.11,0,.29,s*(.15+.19*a),0,1.04,.061);
  }
  for(let i=0;i<9;i++){
    const u=(t*.84+i*.47)%1;
    api.ball('#adebed',.19*Math.sin(i*7+u),.04+.06*u,u*1.5-.56,.046*(1-u));
  }
}

export function deckGuest(api,p,t,i){
  const {x,z,yaw,pose}=p;
  const skin='#edb483',suit=['#b62f56','#257ca1','#f38135','#374687'][i%4];
  const h=.86-pose.tuck*.23;
  api.origin(x,pose.y,z,yaw,-pose.lean);
  api.ball(suit,0,h+.22,0,.236,.36,.18);
  api.ball(skin,0,h+.72,0,.156,.192,.167);
  api.ball(suit,0,h+.85,0,.17,.117,.18);
  api.box('#173349',0,h+.73,-.15,.26,.053,.05);
  for(const s of [-1,1]){
    const knee=-.09-.27*pose.tuck;
    api.rod(skin,s*.11,h,0,s*.12,h*.56,knee,.092);
    api.rod(skin,s*.12,h*.56,knee,s*.12,.08+.18*pose.tuck,0,.077);
    const reach=pose.reach;
    api.rod(skin,s*.19,h+.42,0,s*.32,h+.12+.26*reach,-.19*reach,.083);
    api.rod(skin,s*.32,h+.12+.26*reach,-.19*reach,s*.29,h-.14+.48*reach,-.54*reach,.068);
  }
}
