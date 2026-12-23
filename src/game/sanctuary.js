import {portrait} from './portrait.js';
import {BufferGeometry,Float32BufferAttribute,SphereGeometry} from 'three';

// Runner, oak, vault, stained glass, flower, ornament around the cross.
export const sanctuaries={
  'anh-sao':['#193762','#673e30','#445778','#6cbdff','#f4bc55','star'],
  'an-binh':['#ac4b31','#783824','#ffe5bb','#efa33c','#ffbea4','sun'],
  'thien-an':['#166963','#503327','#754632','#60ded4','#fffbee','water'],
  'duc-ba':['#922443','#542824','#654255','#e54d68','#ea7885','rose'],
  'thanh-giuse':['#56402f','#4a2821','#d4b689','#edae56','#fff0c8','timber'],
  fatima:['#33796e','#634534','#fff1cd','#6dc69c','#fffbee','olive'],
  'la-vang':['#952e21','#5b2417','#bd6844','#ff9689','#ffabb7','lotus'],
  'man-coi':['#563065','#5c3026','#424776','#bc85e6','#f589be','beads'],
  'thanh-phero':['#225678','#513729','#ccdacd','#53adc6','#ffc591','shell'],
  'kito-vua':['#642141','#482923','#323e55','#eeb653','#f2b634','crown'],
  'nam-dinh':['#873527','#512e21','#286b71','#5bc6c7','#e6b047','wheel'],
};
const gold='#e0ad53',ivory='#fff1d1',tau=2*Math.PI;

// Carved sections following a centre line. Each row specifies height, width,
// depth, lateral offset and projection from the timber.
function carving(rows,n=12){
  const vertices=[],indices=[];
  for(const [j,[y,w,d,x=0,z=0]] of rows.entries()){
    for(let i=0;i<n;i++){
      const a=i*tau/n;
      vertices.push(x+w*Math.sin(a),y,z+d*Math.cos(a));
      if(j){
        const k=j*n+i,h=j*n+(i+1)%n;
        indices.push(k-n,k,h,h,h-n,k-n);
      }
    }
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(vertices,3));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}
// Narrow waist, raised shoulders and a slight lateral shift at the hips.
// The head is modelled around its own tilted axis so the brow, eyes and
// crown follow the same inclination as the wood carving.
const torso=carving([[.19,.071,.07],[.128,.129,.095],[.094,.224,.113],[.064,.276,.121],
  [-.04,.24,.134],[-.138,.215,.132],[-.235,.186,.124],[-.35,.15,.108,-.012],
  [-.458,.157,.11,-.023],[-.545,.196,.122,-.023],[-.64,.19,.124,-.025]],18);
const drape=carving([[-.47,.169,.127,-.023],[-.55,.222,.151,-.025],[-.706,.226,.167,-.01],
  [-.818,.231,.167,.015],[-.849,.025,.026,.02]]);
const beard=carving([[-.066,.094,.061,0,.067],[-.108,.099,.08,0,.058],
  [-.157,.071,.062,0,.063],[-.194,.02,.032,0,.082]],16);
// Continuous profiles avoid seams at the elbows and knees.
const arm=carving([[.04,.067,.068],[0,.088,.079],[-.16,.074,.075],[-.29,.079,.069],
  [-.409,.052,.051],[-.45,.057,.054],[-.55,.061,.055],[-.74,.043,.041,0,-.026],[-.854,.033,.036,0,-.051]],14);
const leg=carving([[0,.101,.096,0,.025],[-.182,.117,.113,.01,.023],[-.414,.092,.091,.036,.039],
  [-.535,.067,.079,.046,.057],[-.59,.071,.082,.048,.065],[-.66,.059,.061,.044,.04],
  [-.798,.077,.075,.025,0],[-.96,.053,.05,.007,-.01],[-1.17,.036,.039,-.018,-.036]],16);
const oval=new SphereGeometry(1,10,7);
const skin='#ac7048',hair='#392519',bronze='#865028';
export function crucifix({box,add,ring},cy,k,wood){
  const z=-21.04;
  const block=(c,x,y,d,w,h,b,r=0)=>box(c,x*k,cy+y*k,z+d*k,w*k,h*k,b*k,r);
  const form=(c,x,y,d,w,h,b,r=0)=>add(oval,c,x*k,cy+y*k,z+d*k,w*k,h*k,b*k,r);

  block(wood,0,-.51,0,.225,3.47,.17);
  block(wood,0,.27,.006,2.68,.208,.17);
  for(const s of [-1,1]){
    block(bronze,s*.095,-.51,.091,.011,3.44,.01);
    block(gold,s*.719,.27+s*.079,.095,1.203,.012,.01);
    block(gold,s*1.318,.27,.012,.045,.225,.19);
  }
  block(ivory,0,.86,.11,.55,.195,.05);
  const mark=(x,y,w,h,a)=>block(hair,x,y,.143,w,h,.009,a);
  for(const x of [-.192,.192]){mark(x,.86,.018,.123);for(const y of [.805,.915])mark(x,y,.06,.015)}
  for(const x of [-.114,-.032,.041])mark(x,.86,.016,.126);
  mark(-.073,.86,.016,.145,.59);
  for(const y of [.916,.86])mark(.079,y,.08,.014);
  mark(.117,.888,.014,.058);mark(.095,.828,.016,.088,.8);
  ring(-.048*k,cy+.317*k,z+.117*k,.272*k,.019*k,gold,true);
  add(torso,skin,0,cy,z+.235*k,k,k,k);
  for(const s of [-1,1]){
    form(skin,s*.247,.04,.23,.098,.081,.079,s*.45);
    add(arm,skin,s*.244*k,cy+.045*k,z+.214*k,k,k,k,s*1.83);
    form(skin,s*1.112,.317,.15,.044,.018,.019,s*.86);

    form(skin,s*.12,.035,.331,.117,.024,.01,s*.1);
    form(skin,s*1.1,.271,.144,.083,.059,.048,s*.27);
    for(let i=-1;i<=2;i++)form(skin,s*1.172,.267+i*.021,.131,.057,.012,.015,s*(.13+i*.11));
    form('#483731',s*1.09,.268,.198,.022,.022,.013);
    add(leg,skin,s*.097*k,cy-.74*k,z+.243*k,k,k,k,-s*.042);
    form(skin,.01+s*.025,-1.949,.18+s*.035,.056,.136,.075,.29);
  }
  form('#483731',.018,-1.963,.298,.02,.02,.014);
  add(drape,ivory,0,cy,z+.245*k,k,k,k);
  for(let i=0;i<5;i++){
    form(i%2?'#fff2cf':'#d6b589',-.012,-.561-i*.054,.388,.213,.036,.034,.34-i*.127);
  }
  form(ivory,-.211,-.641,.373,.068,.059,.054,.4);
  for(let i=0;i<3;i++)form(i===1?'#c7a47d':ivory,-.24-i*.035,-.842+i*.04,.318,.035,.228,.042,-.16-i*.14);
  form(skin,0,.158,.263,.081,.124,.091);
  const tilt=.34;
  function detail(c,x,y,depth,w,h,d,a=0,g=oval){
    add(g,c,(-.055+x*Math.cos(tilt)-y*Math.sin(tilt))*k,cy+(.29+y*Math.cos(tilt)+x*Math.sin(tilt))*k,
      z+(.36+depth)*k,w*k,h*k,d*k,tilt+a);
  }
  detail(hair,0,.02,-.081,.165,.192,.139);
  const likeness=portrait('christ');
  detail(skin,0,0,0,1.21,1.14,1.17,0,likeness.geometry);
  for(const [g,c] of likeness.parts)detail(c,0,0,0,1.21,1.14,1.17,0,g);
  detail(hair,0,0,0,1,1,1,0,beard);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      detail(i%2?'#503226':hair,s*(.013+i*.016),-.144+i*.006,.129-i*.003,.014,.051-i*.004,.012,-s*.23);
    }
    detail(hair,s*.04,-.081,.13,.032,.008,.011,-s*.36);
    detail(hair,s*.096,-.064,.072,.022,.069,.031,-s*.25);
    detail(hair,s*.063,.14,.058,.086,.057,.056,-s*.47);
    for(let j=0;j<4;j++){
      detail(j%2?'#523321':hair,s*(.127+j*.012),-.036-j*.011,.039-j*.018,.023,.146+j*.01,.033,-s*(.12+j*.06));
    }
  }
  for(let i=0;i<3;i++)detail(hair,-.102+i*.014,.01,.114+i*.004,.011,.097-i*.012,.014,-.19);
  for(let i=0;i<15;i++){
    const x=(i-7)*.021,d=.129-2.5*x*x;
    detail(i%2?bronze:hair,x,.085+.006*Math.sin(i*3),d,.027,.011,.014,i%2?.54:-.54);
    if(i%3===1)detail(hair,x,.104,d,.004,.031,.005,i%2?-.62:.62);
  }
}

export function reredos(site,api,cy,k){
  const {box,add,rock,ring}=api;
  const [,wood,,glass,,style]=sanctuaries[site.id];
  const ray=(angle,r,w,h,color,lit=false)=>box(color,r*k*Math.sin(angle),cy+r*k*Math.cos(angle),-21.335,w*k,h*k,.026,-angle,0,lit);
  const arc=(r,c,t=.024)=>ring(0,cy,-21.303,r*k,t*k,c,true);
  const petals=(n,r,h,w,c,start=0,end=tau)=>{
    for(let j=0;j<n;j++){
      const a=start+end*(j+.5)/n;
      add(rock,c,r*k*Math.sin(a),cy+r*k*Math.cos(a),-21.355,w*k,h*k,.033,-a,0,true);
    }
  };
  switch(style){
    case 'star':
      for(let i=0;i<32;i++)ray(i*tau/32,1.24,.032,i%4?.48:1.28,gold,true);
      arc(1.01,ivory);arc(.91,gold);break;
    case 'sun':
      for(let i=0;i<23;i++)ray((i-11)*.144,1.19,.089,1.24,glass,true);
      arc(.68,gold,.06);break;
    case 'water':
      for(let i=-9;i<=9;i++)box(i%2?glass:gold,i*.2,cy,-21.33,.038,2.3+.7*Math.cos(i*.78),.022,0,0,true);
      break;
    case 'wheel':
      petals(16,1.21,.59,.15,glass);arc(.56,gold);arc(1.86,ivory);break;
    case 'rose':
      petals(12,1.15,.63,.27,glass);arc(1.82,gold);arc(1.71,ivory);break;
    case 'timber':
      for(let i=-9;i<=9;i++)box(i%2?wood:bronze,i*.178,cy,-21.36,.155,3.8-.16*Math.abs(i),.06);
      for(const s of [-1,1])box(gold,s*.9,cy+1.27,-21.29,2.32,.057,.05,-s*.68);
      break;
    case 'olive':
      petals(24,1.44,.255,.094,glass);arc(1.17,ivory);arc(1.8,gold);break;
    case 'lotus':
      petals(9,1.03,.99,.29,glass,-1.72,3.44);
      petals(7,.78,.68,.17,gold,-1.72,3.44);break;
    case 'beads':
      arc(1.57,gold,.017);
      for(let j=0;j<40;j++){
        const a=tau*j/40,r=j%5?.064:.116;
        add(rock,j%5?ivory:glass,1.57*Math.sin(a),cy+1.57*Math.cos(a),-21.265,r,r,r,0,0,true);
      }
      break;
    case 'shell':
      petals(13,1.05,.95,.18,glass,-1.66,3.32);
      for(let i=-6;i<=6;i++)ray(i*.255,1.05,.03,1.82,ivory,true);
      break;
    case 'crown':
      for(let j=-4;j<=4;j++)ray(j*.3,1.4,.106,j%2?.52:1.15,gold,true);
      arc(1.17,gold,.052);arc(1.05,ivory);break;
  }
  crucifix(api,cy,k,wood);
}
