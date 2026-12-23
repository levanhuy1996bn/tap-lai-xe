// Coordinates relative to the church door. The road centre is at +68 m.
// Keep both wings between |x| = 52..78 and z = -27..25 for future buildings.
export const roadOffset=68,gateZ=60;
export const fatimaCourt={z:42,radius:3.45,base:3.42};
export const gardens={
  'anh-sao':['star','#dfbd91','#884b3e','#b52949','fir'],
  'an-binh':['parterre','#e2b782','#934e37','#ff9267','shade'],
  'thien-an':['mirror','#d8dbd6','#506674','#e6eef5','birch'],
  'duc-ba':['cloister','#edd2ac','#a25436','#fbd048','fir'],
  'thanh-giuse':['maze','#b8ada1','#4c5052','#ba9dea','fir'],
  fatima:['olive','#f6e6c6','#689288','#ffffff','olive'],
  'la-vang':['lotus','#dcaa73','#96422c','#ff9abc','shade'],
  'man-coi':['beads','#ead2ad','#2e5877','#da6095','birch'],
  'thanh-phero':['piazza','#e6c796','#647c77','#f08558','cypress'],
  'kito-vua':['crown','#f2d6a5','#806135','#e4b628','cypress'],
  'nam-dinh':['piazza','#c9bbab','#817368','#df836e','cypress']
};

export function grounds(site,block,draw,features){
  const [kind,sand,accent,bloom,tree]=gardens[site.id];
  const central=site.id==='nam-dinh';
  if(central){
    const {z,radius}=fatimaCourt;
    for(let j=0;j<7;j++){
      const dz=(j-3)*radius*2/7;
      block(0,z+dz,2*Math.sqrt(radius**2-dz**2),2*radius/7);
    }
  }
  const tau=Math.PI*2,sides=[-1,1],white='#f8e4bd',iron='#263e3c',gold='#d6a145';
  const grass='#779658',leaf='#376943',water='#42b7bd',wood='#865236';
  const box=(c,x,y,z,w,h,d,a=0)=>draw('box',c,x,y,z,w,h,d,a);
  const disc=(c,x,y,z,r,h)=>draw('disc',c,x,y,z,r,h,r);
  const bush=(c,x,y,z,w,h,d=w)=>draw('bush',c,x,y,z,w,h,d);
  function walk(x,z,w,d,c=sand,y=.039){box(c,x,y,z,w,.025,d)}
  function treeAt(x,z,i,type=tree){
    features?.trees.push({x,z});
    block(x,z,.65,.65);
    if(!draw)return;
    const k=.91+.18*Math.sin(i*47+x);
    disc(type==='birch'?'#d8d5c4':wood,x,2,z,.23,4);
    const plaza=Math.abs(x)<42&&z>=14;
    if(plaza)disc(accent,x,.086,z,1.38,.04);
    disc('#587c49',x,plaza?.11:.036,z,plaza?1.22:1.74,.024);
    if(type==='fir'){
      for(let j=0;j<4;j++)draw('cone',['#1b4d40','#265f4b','#37715b','#458361'][j],
        x,k*(3.1+1.45*j),z,k*(2.55-.4*j),k*4.75,k*(2.55-.4*j));
    }else if(type==='cypress'){
      bush('#224f3c',x,5*k,z,1.25,4.9*k);
      bush('#366548',x,7*k,z,.92,3.4*k);
    }else{
      const tones=type==='olive'?['#697d4d','#8b9d6e','#a8ad73']:
        type==='birch'?['#527c45','#7ca75a','#a7ba64']:['#346537','#4e803e','#72974b'];
      for(let j=0;j<7;j++){
        const a=j*tau/6,r=j===6?0:1.6;
        draw('bush',tones[j%3],x+r*Math.sin(a),k*(j===6?6.45:4.61+.54*Math.cos(3*a)),z+r*Math.cos(a),2.08,2.19,2.08,0,Number(type!=='olive'));
      }
    }
  }
  function lamp(x,z){
    block(x,z,.42,.42);
    if(!draw)return;
    disc(iron,x,.32,z,.23,.64);
    disc(iron,x,1.93,z,.077,3.44);
    disc(gold,x,3.48,z,.25,.11);
    draw('glow','#ffdf97',x,3.89,z,.33,.48,.33);
    draw('cone',iron,x,4.49,z,.49,.46,.49);
    disc(gold,x,4.77,z,.065,.21);
  }
  function bench(x,z,side){
    features?.benches.push({x,z,side});
    block(x,z,3.3,.87,true);
    if(!draw)return;
    for(const s of sides){
      box(accent,x+s*1.18,.28,z,.32,.46,.72);
      box(white,x+s*1.18,.138,z,.52,.145,.83);
      box(accent,x+s*1.49,.76,z,.12,.38,.68);
      box(white,x+s*1.49,.95,z,.16,.08,.76);
    }
    box(white,x,.55,z,3.32,.16,.83);
    box(accent,x,.46,z,3.26,.035,.77);
    box(white,x,.86,z+side*.36,3.27,.52,.13);
    box(accent,x,.86,z+side*.36,3.29,.087,.145);
    for(const u of [-1.17,0,1.17])box(gold,x+u,.86,z+side*.36,.11,.115,.155);
  }
  function bed(x,z,w,d,a=0,flowers=true){
    block(x,z,w,d,true,a);
    if(!draw)return;
    box(white,x,.19,z,w,.36,d,a);
    box(leaf,x,.47,z,w-.18,.37,d-.18,a);
    if(!flowers)return;
    const n=Math.ceil(w*1.65);
    for(let i=0;i<n;i++){
      const t=w*((i+.5)/n-.5),u=Math.sin(i*4)*d*.23;
      const px=x+t*Math.cos(a)+u*Math.sin(a),pz=z-t*Math.sin(a)+u*Math.cos(a),y=.83+.073*Math.sin(i*2);
      bush(i%2?'#528d43':'#427143',px,.65,pz,.416,.181,.34);
      for(let j=0;j<5;j++){
        const angle=i+j*tau/5;
        bush(i%5?bloom:white,px+.107*Math.cos(angle),y,pz+.107*Math.sin(angle),.119,.103,.124);
      }
      bush(gold,px,y+.082,pz,.085,.072,.085);
    }
  }
  function fountain(x,z,r,tiers=1){
    features?.pools.push({x,z,r,tiers});
    // Short chords keep the circular rim walkable right up to its edge.
    for(let i=0;i<16;i++){
      const a=tau*i/16;
      block(x+(r-.24)*Math.sin(a),z+(r-.24)*Math.cos(a),r*.41,.53,true,a);
    }
    if(!draw)return;
    for(const [dr,c,h] of [[2.1,accent,.067],[1.94,white,.073],[1.04,accent,.079],[.85,sand,.084]])
      disc(c,x,h,z,r+dr,.012);
    for(let j=0;j<40;j++){
      const a=j*tau/40;
      box(j%2?accent:gold,x+(r+1.51)*Math.sin(a),.094,z+(r+1.51)*Math.cos(a),.4,.014,.4,a+.785);
    }
    disc(accent,x,.2,z,r,.36);
    disc(white,x,.48,z,r-.12,.21);
    disc(water,x,.6,z,r-.51,.075);
    for(let i=0;i<24;i++){
      const a=tau*i/24;
      const u=x+(r-.3)*Math.sin(a),v=z+(r-.3)*Math.cos(a);
      box(i%2?accent:gold,u,.599,v,.32,.038,.17,a);
      if(i%3===0)draw('glow','#fff1b3',u,.635,v,.093,.046,.093);
    }
    for(let j=0;j<tiers;j++){
      const y=1.34+j*1.14;
      disc(white,x,y-.27,z,.49-j*.1,1.31);
      disc(accent,x,y+.27,z,1.55-j*.39,.26);
      disc(white,x,y+.44,z,1.65-j*.39,.13);
      disc(water,x,y+.54,z,1.45-j*.39,.1);
    }
    for(let i=0;i<12;i++){
      const a=tau*i/12;
      draw('jet',water,x,z,a,r-.83,tiers);
    }
  }
  function arcade(x,z,length,asian=false){
    const n=Math.round(length/4);
    for(let i=0;i<=n;i++)for(const s of sides){
      const px=x-length/2+i*length/n,pz=z+s*2;
      block(px,pz,.69,.69);
      if(!draw)continue;
      disc(asian?accent:white,px,2.13,pz,.24,4.25);
      for(const y of [.33,3.89])disc(gold,px,y,pz,.39,.27);
    }
    if(!draw)return;
    for(const s of sides)box(accent,x,4.19,z+s*2,length+1,.42,.4);
    for(let j=0;j<=length;j++){
      const u=j-length/2;
      box(asian?accent:wood,x+u,4.54,z,.24,.32,5.7);
      bush(j%3?leaf:bloom,x+u,4.76,z+1.92,.78,.5,.82);
    }
    if(asian)for(let j=0;j<7;j++)box(accent,x,5.55-.22*j,z,length+1+j*.24,.26,.52+j*.93);
  }
  function pool(x,z,w,d){
    block(x,z,w,d,true);
    if(!draw)return;
    box(accent,x,.25,z,w,.47,d);
    box(white,x,.49,z,w-.24,.14,d-.24);
    box(water,x,.57,z,w-.84,.07,d-.84);
  }
  if(draw){
    walk(0,-4,168,128,grass,.003);
    // Stone loop, processional axis and crosswalks. Separate heights avoid flicker.
    for(const s of sides){
      walk(s*45,-2,5,106);
      walk(s*27,15,22,6);
      walk(s*64,31,34,4);
      walk(s*64,-31,34,4);
      walk(s*79,0,4,102);
      walk(s*18,54,6,12);
    }
    walk(0,-52,158,5,sand,.048);
    walk(0,49,158,6,sand,.049);
    walk(0,31,89,34,sand,.035);
    walk(0,40,12,42,sand,.072);
    walk(0,-31,88,6,sand,.058);
    walk(0,-24,31,11,sand,.046);
    walk(0,62,11,5,sand,.04);
    for(const s of sides)walk(s*18,62,4,5,sand,.045);
    for(let j=0;j<4;j++){
      const z=24+9*j;
      if(central&&z===fatimaCourt.z)continue;
      disc(accent,0,.089,z,2.69,.012);
      disc(white,0,.096,z,2.49,.012);
      disc(sand,0,.103,z,2.29,.012);
      const rays=kind==='star'?8:kind==='beads'?12:4;
      for(let k=0;k<rays;k++){
        const a=k*tau/rays;
        box(k%2?gold:accent,1.24*Math.sin(a),.114,z+1.24*Math.cos(a),.4,.014,1.4,a);
      }
      disc(accent,0,.122,z,.54,.019);
    }
    for(const s of sides){
      walk(s*5.48,40,.32,41,accent,.095);
      walk(s*4.95,40,.09,41,white,.093);
      for(const z of [19,45])walk(s*25,z,38,.28,accent,.063);
      for(let z=23;z<60;z+=3)box(accent,s*4.29,.098,z,.56,.04,.56,Math.PI/4);
    }
    for(let i=-21;i<=21;i++)box('#b69c7d',i*2,.051,31,.034,.006,33);
    for(let i=0;i<16;i++)box('#ad9478',0,.054,16+i*2,88,.005,.034);
  }
  for(const s of sides){
    for(let j=0;j<15;j++)treeAt(s*81,-59+j*8.2,j);
    for(let j=-5;j<=5;j++)treeAt(s*49,j*9,j);
    for(let i=0;i<10;i++)treeAt(s*(4+i*8),-61,i);
    for(let i=0;i<7;i++)treeAt(s*(26+8*i),55,i);
    for(const z of [19,31,44,54])lamp(s*(central&&z===44?10:6.78),z);
    for(const z of [-46,-25,-4,17,41])lamp(s*41.5,z);
    for(const x of [13,25,36]){
      bench(s*x,20,-1);
      bench(s*x,44,1);
    }
    for(const z of [-19,-11,-3,5,17])treeAt(s*19,z,z,central||site.style==='an-binh'?'shade':'fir');
    for(const z of [-23,-15,-7,1,9]){
      if(kind==='crown'&&z===-23||kind==='piazza'&&z===-15)continue;
      treeAt(s*36,z,z);
    }
    for(const z of [-24,-6,9])bench(s*29,z,1);
    if(draw){
      walk(s*14,-12,4,33,sand,.074);
      walk(s*29,-10,5,40,sand,.055);
      walk(s*32,10,26,5,sand,.059);
      walk(s*29,14,4,5,sand,.071);
      walk(s*39,-9,4,39,sand,.062);
    }
    if(draw){
      for(const x of [22,36])for(const z of [-23,-8,5]){
        walk(s*x,z,7,10,'#648a44',.032);
        for(let j=-1;j<=1;j++)bush(j?leaf:bloom,x*s+1.83*j,.63,z-3,.95,.69);
      }
      if(kind==='star'||kind==='beads'||kind==='olive'){
        const x=kind==='beads'?24:23;
        disc(accent,x*s,.061,32,10.56,.01);
        disc('#789748',x*s,.067,32,10.24,.01);
      }
      if(kind==='parterre')walk(s*16,32,14,14,'#74944a',.066);
      if(kind==='maze')walk(s*30,32,19,16,'#93a760',.066);
      if(kind==='mirror')walk(s*17,38,18,7,'#89a764',.066);
      if(kind==='crown')walk(s*32,32,14,17,'#789748',.066);
      if(kind==='cloister')walk(s*29,28,18,9,'#789748',.066);
      if(kind==='piazza')for(let j=0;j<6;j++)
        box(accent,s*13,.068,23+j*3.4,7,.012,.18);
    }
    // Each garden has a different arrangement around the open central axis.
    switch(kind){
      case 'star':
        fountain(s*23,32,4.5,2);
        for(let j=0;j<8;j++){
          const a=j*tau/8;
          bed(s*23+7.26*Math.cos(a),32+7.26*Math.sin(a),4.45,1.28,-a);
        }
        for(const x of [10,36])treeAt(x*s,32,x);
        break;
      case 'parterre':
        fountain(s*33,32,4);
        for(const dz of [-1,1]){
          bed(s*16,32+dz*7,15,1.4);
          bed(s*22.8,32+dz*4.2,5,1.45,Math.PI/2);
          bed(s*9.2,32+dz*4.2,5,1.45,Math.PI/2);
        }
        treeAt(s*16,32,s);
        arcade(s*26,-18,12);
        break;
      case 'mirror':
        pool(s*21,27,24,5.5);
        bed(s*17,36,16,2);
        fountain(s*35,37,3.8);
        for(let j=0;j<4;j++)treeAt(s*(11+5*j),40,j);
        break;
      case 'cloister':
        arcade(s*24,39,28);
        fountain(s*15,28,4.5,2);
        for(let j=0;j<4;j++)bed(s*(23+j*4.5),28,8,2,Math.PI/2);
        break;
      case 'maze':
        fountain(s*14,32,4,2);
        for(const k of sides){
          bed(s*30,32+k*8,19,1.1,0,false);
          bed(s*30,32+k*4,11,1.18);
          bed(s*(30+9*k),32-k*2,11,1.1,Math.PI/2,false);
        }
        treeAt(30*s,32,3);
        break;
      case 'olive':
        fountain(s*23,32,5.7);
        for(const i of [0,1,3,4,5,7]){
          const a=i*tau/8;
          treeAt(s*23+11*Math.cos(a),32+10*Math.sin(a),i);
        }
        for(const x of [9,37])bed(s*x,32,13,1.6,Math.PI/2);
        break;
      case 'lotus':
        for(const side of sides)pool(s*29,32+side*4.63,18,5.74);
        if(draw)for(let j=-19;j<=19;j++)box(wood,s*29+j*.47,.073,32,.44,.066,3.55);
        fountain(s*13,32,3.8);
        arcade(s*29,32,16,true);
        if(draw)for(let j=0;j<26;j++){
          const x=s*29+Math.sin(j*15)*7.3,z=32+(-1)**j*(3.3+j%4);
          disc('#588846',x,.66,z,.58,.07);
          bush(bloom,x,.83,z,.23,.24);
        }
        break;
      case 'beads':
        fountain(s*24,32,4.36,2);
        for(let i=0;i<12;i++){
          const a=i*tau/12;
          bed(s*24+12*Math.cos(a),32+8*Math.sin(a),2.7,2.45,-a);
        }
        break;
      case 'piazza':
        fountain(s*28,32,6,3);
        for(let j=-3;j<=3;j++)treeAt(s*(39-j*j*.62),32+j*3.42,j);
        arcade(s*28,-12,16);
        break;
      case 'crown':
        fountain(s*18,32,5,3);
        for(let j=-2;j<=2;j++)bed(s*(32-Math.abs(j)*1.68),32+j*3.6,12-Math.abs(j)*2,1.61,s*j*.22);
        arcade(s*28,-21,16);
        break;
    }
  }
  // Rear contemplation garden and paths to the two service wings.
  for(const s of sides){
    for(const x of [12,24,36]){
      bed(s*x,-42,8,3,s*Math.PI/12);
      bench(s*x,-47,1);
    }
    lamp(s*5,-49);
    lamp(s*5,-32);
    for(let i=0;i<5;i++)treeAt(s*(50+i*6),-56,i);
  }
  if(draw){
    walk(0,-42,7,20,sand,.074);
    for(const s of sides)walk(s*14,-26,4,8,sand,.066);
  }
  // Public facilities. The entrances face the paved forecourt.
  for(const x of [-65,-59,-53])block(x,-40,.3,7);
  block(-59,-43.5,12,.3);
  if(draw){
    walk(-59,-34,15,6,sand,.061);
    walk(-59,-40,12,7,sand,.052);
    box(accent,-59,3.54,-40,13.3,.37,8.54);
    box(white,-59,1.72,-43.5,12,3.44,.3);
    for(const x of [-65,-59,-53])box(white,x,1.72,-40,.3,3.44,7);
    box(white,-59,3.08,-36.5,12,.72,.3);
  }
  for(const x of [-62,-56]){
    block(x,-36.5,3,.32);
    if(draw){
      box(white,x,1.4,-36.5,3,2.8,.32);
      for(let i=-3;i<=3;i++)box(wood,x+i*.4,1.41,-36.3,.21,2.76,.12);
    }
  }
  // The two side portals lead to footpaths. The central gate has no overhead beam.
  function fence(x,z,w,d){
    block(x,z,w,d);
    if(!draw)return;
    box(accent,x,.39,z,w,.78,d);
    for(const y of [.84,1.77])box(iron,x,y,z,w,.11,d);
    const n=Math.ceil(Math.max(w,d)/.64);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n-.5;
      box(iron,x+(w>d?w*t:0),1.31,z+(w<d?d*t:0),.074,1.06,.074);
    }
    const count=Math.ceil(Math.max(w,d)/7);
    for(let j=0;j<=count;j++){
      const t=j/count-.5;
      box(white,x+(w>d?w*t:0),1,z+(w<d?d*t:0),.56,2.02,.56);
    }
  }
  fence(0,-68,168,.45);
  for(const s of sides){
    fence(s*84,-4,.45,128);
    fence(s*52,gateZ,64,.45);
    fence(s*11,gateZ,10,.45);
    for(const x of [6,16,20]){
      const h=x===6?4.8:3.13;
      block(s*x,gateZ,1.35,1.35);
      if(draw){
        box(white,s*x,h/2,gateZ,1.32,h,1.32);
        for(const y of [.34,h-.32,h])box(accent,s*x,y,gateZ,1.6,.21,1.6);
        draw('glow','#ffe1a6',s*x,h+.53,gateZ,.47,.47,.47);
        draw('cone',accent,s*x,h+1.29,gateZ,.91,.74,.91);
      }
    }
    if(draw)box(accent,s*18,3.2,gateZ,4.9,.52,1.25);
  }
  block(10,53,4.36,.42);
  if(draw){
    for(const x of [8,12])box(wood,x,1.38,53,.18,2.76,.25);
    box(wood,10,1.83,53,4.25,2,.23);
    box(accent,10,2.95,53,4.68,.21,.84);
  }
}
