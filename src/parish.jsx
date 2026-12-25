import {parishView} from './game/parish-view.js';
import {enclosedNave,behindClosedDoors} from './game/church-view.js';
import {visitorLook,visitorGesture} from './game/parish-visitors.js';
import {LightBudget} from './season.js';
import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Color,DynamicDrawUsage,Euler,Matrix4,Quaternion,Vector3} from 'three';
import {choirBreath,preacherPose,serviceAt} from './game/parish.js';

// Batch the entire congregation by primitive, including moving limbs and faces.
const sides=[-1,1],skin=['#eab595','#ac7456','#dca57c','#efba8e'];
const hair=['#34221c','#231d21','#523328','#65514a','#201b1b'];
const coats=['#9f3d47','#1f536c','#408377','#875279','#bb7440','#4a527e','#57765c'];
const ivory='#fff3d9',gold='#e0ab47',black='#241b1b',navy='#283348';
const up=new Vector3(0,1,0);
function animator(visible){
  const root=new Matrix4(),joint=new Matrix4(),transform=new Matrix4(),q=new Quaternion();
  const center=new Vector3(),scale=new Vector3(),direction=new Vector3(),color=new Color(),angles=new Euler();
  let meshes,eyeX,eyeZ,simple;
  function put(kind,c){
    const batch=meshes[kind],i=batch.count++;
    batch.setMatrixAt(i,transform.premultiply(joint));
    batch.setColorAt(i,color.set(c));
  }
  function part(kind,c,x,y,z,w,h,d,pitch=0,yaw=0,roll=0){
    transform.compose(center.set(x,y,z),q.setFromEuler(angles.set(pitch,yaw,roll)),scale.set(w,h,d));
    put(kind,c);
  }
  function limb(c,x,y,z,u,v,w,r){
    direction.set(u-x,v-y,w-z);
    const length=direction.length();
    transform.compose(center.set((x+u)/2,(y+v)/2,(z+w)/2),q.setFromUnitVectors(up,direction.normalize()),scale.set(r,length,r));
    put(2,c);
  }
  function face(i,y,turn,bend,mouth,t,priest=false,look){
    const tone=skin[i%4],cut=look?.gray?'#b4aaa0':priest?['#b2a795','#47413a','#ded9c7','#332621'][i%4]:hair[i%5];
    joint.makeRotationFromEuler(angles.set(bend,turn,0,'YXZ')).setPosition(0,y,-.015).premultiply(root);
    part(0,tone,0,0,0,.121,.151,.127);
    part(0,cut,0,.078,.034,.127,.102,.122);
    part(0,cut,0,.01,.084,.112,.126,.067);
    if(!priest&&i%3===1)part(0,cut,0,-.052,.096,.139,.207,.082);
    if(look?.bun)part(0,cut,0,.082,.13,.078,.084,.074);
    if(simple&&!priest){joint.copy(root);return}
    if(look?.glasses){
      const frame='#473537';
      part(1,frame,0,.018,-.136,.035,.006,.009);
      for(const s of sides){
        for(const h of sides){
          part(1,frame,s*.053,.012+h*.026,-.133,.08,.006,.008);
          part(1,frame,s*.053+h*.038,.012,-.133,.006,.052,.008);
        }
        part(1,frame,s*.098,.027,-.067,.006,.007,.134,0,s*.125);
      }
    }
    part(0,tone,0,-.017,-.122,.023,.028,.021);
    part(0,'#572c29',0,-.063,-.117,.031,.005+.031*mouth,.009);
    for(const s of sides){
      const blink=(t+i*.73+.38)%(3.1+(i%5)*.39)<.115;
      part(0,tone,s*.115,-.01,0,.021,.038,.027);
      part(0,black,s*.047,.012,-.116,.012,blink?.002:.014,.01);
      part(1,cut,s*.049,.043,-.115,.046,.008,.009,0,0,-s*.1);
      if(priest&&i%3!==1)part(1,'#574034',s*.05,.035,-.131,.092,.007,.01);
    }
    joint.copy(root);
  }
  function actor(x,y,z,yaw){
    simple=eyeX!=null&&(x-eyeX)**2+(z-eyeZ)**2>100;
    root.makeRotationY(yaw).setPosition(x,y,z);
    joint.copy(root);
  }
  function transport(a,t,variant){
    const v=a.transport;
    if(!v?.visible)return;
    const {x,z,yaw,reverse}=v.pose,i=a.i;
    if(!visible(x,z,0,3.3))return;
    const paint=['#357080','#91384a','#d7ae60','#548889'][i-8],trim='#192430',metal='#bac6cb';
    const light=a.hidden?'#fff5c0':'#a7bac4';
    actor(x,.06,z,yaw);
    const box=(c,...args)=>part(1,c,...args);
    function wheel(dx,dz,r,width){
      limb(black,dx-width,r,dz,dx+width,r,dz,r);
      limb(metal,dx-width-.006,r,dz,dx+width+.006,r,dz,r*.64);
      limb(trim,dx-width-.012,r,dz,dx+width+.012,r,dz,r*.32);
    }
    if(v.bike){
      for(const s of sides){
        wheel(0,s*.63,.31,.074);
        limb(metal,.1*s,.31,-.63,.1*s,.99,-.39,.038);
      }
      box(trim,0,.26,0,.36,.105,.96);
      part(0,paint,0,.52,.36,.241,.229,.526);
      box(trim,0,.741,.29,.428,.115,.78,-.06);
      box(paint,0,.63,-.42,.385,.69,.176,.31);
      box(light,0,.94,-.44,.245,.136,.12);
      box('#ec433e',0,.57,.847,.266,.089,.07);
      limb(trim,-.36,1,-.36,.36,1,-.36,.028);
    }else{
      box(trim,0,.38,0,1.79,.26,4.17);
      box(paint,0,.692,0,1.87,.476,4.24);
      box(paint,0,1.46,.15,1.56,.101,1.97);
      box(trim,0,.59,-2.126,.87,.23,.024);
      for(const s of sides){
        for(const end of sides){
          wheel(.834*s,1.35*end,.326,.122);
          limb(paint,.87*s,.91,.13+1.49*end,.746*s,1.46,.15+.94*end,.062);
          box(metal,0,.54,2.14*end,.44,.116,.018);
        }
        box(trim,.832*s,1.18,.26,.079,.535,.11);
        box(trim,s*.412,1.022,.19,.52,.32,.16);
        box(light,s*.654,.747,-2.126,.417,.134,.032);
        box(reverse?'#fffce4':'#ba3139',s*.67,.757,2.126,.38,.154,.032);
        box(paint,s*.96,.993,-.819,.196,.11,.152);
      }
      joint.makeRotationY(-v.door*1.05).setPosition(-.936,0,-.88).premultiply(root);
      box(paint,0,.689,.533,.038,.489,1.055);
      box(metal,-.024,.841,.873,.023,.033,.17);
      box(trim,0,1.166,1.036,.04,.5,.05);
      box(trim,0,1.413,.597,.04,.044,.91);
      joint.copy(root);
    }
    if(!a.hidden)return;
    const dx=v.bike?0:-.412,dy=v.bike?.8:.65;
    root.multiply(joint.makeTranslation(dx,dy,0));
    joint.copy(root);
    part(0,coats[(i+variant)%7],0,.22,0,.198,.29,.148,-.14);
    face(i,.562,0,.07,0,t);
    if(v.bike)part(0,paint,0,.638,0,.156,.13,.164);
    for(const s of sides){
      limb(coats[(i+variant)%7],s*.158,.345,0,s*.227,.19,-.159,.069);
      limb(skin[i%4],s*.227,.19,-.159,s*.296,.221,-.36,.047);
      if(v.bike){
        limb(navy,s*.146,.04,0,s*.207,-.126,-.27,.092);
        limb(navy,s*.207,-.126,-.27,s*.19,-.428,-.15,.073);
        box(black,s*.19,-.456,-.2,.121,.088,.25);
      }
    }
  }
  function visitor(a,site,reduced){
    if(!visible(a.x,a.z))return;
    const t=reduced?0:site.time??0,variant=site.life?.i??0;
    const look=visitorLook(a.i,variant);
    const gesture=a.stage==='seated'&&!a.receive&&!a.gait?site.mass?.gesture:null;
    const {book,mouth,wave,turn}=visitorGesture(a,site,look,reduced);
    const {i,sit}=a,shade=coats[(i+variant)%7],tone=skin[i%4];
    const swing=Math.sin(a.stride)*a.gait;
    const k=a.kneel??0,hands=Math.max(k,a.receive??0);
    const breath=Math.sin(t*(1.48+.051*i)+i*2.7);
    const hip=.81-.34*k-.212*sit+.031*Math.abs(swing)+.005*breath;
    actor(a.x,.07,a.z,a.yaw);
    part(0,navy,0,hip+.04,0,.172,.123,.125);
    part(0,shade,0,hip+.32,0,.216,.29,.151);
    part(0,i%2?ivory:gold,0,hip+.54,0,.148,.055,.145);
    part(0,tone,0,hip+.61,0,.068,.084,.073);
    for(const s of sides){
      const x=s*.098,step=swing*s,lift=Math.max(0,-Math.cos(a.stride)*s)*.115*a.gait;
      const knee=hip*.55-.17*k+.222*sit+lift*.38,kz=-.058+step*.13-.327*sit;
      const foot=step*.233-.388*sit+.35*k;
      limb(navy,x,hip,0,x,knee,kz,.084);
      limb(navy,x,knee,kz,x,.091+lift,foot,.063);
      part(0,black,x,.058+lift,foot-.042,.075,.06,.134);
      const raised=Math.max(0,s*wave);
      const handX=s*(.214-.107*sit-.175*hands+.14*raised);
      let hx=handX*(1-book)+s*.14*book;
      let hy=hip+(.09+.14*sit+.34*hands)*(1-book)+.401*book+raised*(.52+.042*Math.sin(7*t));
      let hz=(-.089-step*.19-.18*sit-.29*hands)*(1-book)-.32*book-.1*raised;
      if(gesture?.cross&&s>0){
        const {amount,across,high}=gesture.cross;
        hx+=(.177*across-hx)*amount;
        hy+=(hip+.365+.435*high-hy)*amount;
        hz+=(-.208-hz)*amount;
      }
      const elbowY=hip+.231+.21*(s>0?gesture?.cross?.high??0:0)+.18*raised,elbowZ=.02-step*.103-.13*book;
      limb(shade,s*.179,hip+.48,0,s*.235,elbowY,elbowZ,.075);
      limb(shade,s*.235,elbowY,elbowZ,hx,hy,hz,.052);
      part(0,tone,hx,hy,hz,.049,.063,.046);
    }
    if(book>.01){
      const y=hip+.396;
      for(const s of sides){
        part(1,look.accent,s*.078,y,-.33,.158*book,.018,.206*book,.58,0,-s*.14);
        part(1,ivory,s*.077,y+.014,-.322,.147*book,.012,.192*book,.58,0,-s*.14);
      }
    }
    if(look.scarf){
      part(0,look.accent,0,hip+.551,0,.159,.057,.155);
      part(1,look.accent,-.092,hip+.406,-.149,.078,.267,.028,0,0,-.16);
    }
    if((i+variant)%3===0){
      part(0,ivory,0,hip+.515,0,.189,.069,.171);
      part(1,ivory,.105,hip+.362,-.137,.076,.071,.014);
    }else if((i+variant)%3===1){
      part(1,navy,0,hip+.33,-.146,.024,.39,.019);
      for(const s of sides)part(0,gold,s*.053,hip+.421,-.142,.011,.011,.009);
    }
    const gaze=(1-a.gait)*(1-k)*(.12*Math.sin(.55*t+i)+.045*Math.sin(t*1.24+i));
    face(i,hip+.745,gaze+turn+.58*Math.sign(a.x)*(gesture?.turn??0),-.32*(gesture?.bow??0)-.058-.26*k+.033*breath-.31*(a.bow??0)-.27*book,mouth,t,false,look);
  }
  function robe(c,band,breathe,stride=0){
    part(3,c,0,.47,0,.274,.88,.226);
    part(0,c,0,1.12+breathe,0,.251,.362,.188);
    part(0,band,0,1.37+breathe,0,.224,.1,.179);
    part(0,ivory,0,1.422+breathe,0,.089,.063,.086);
    for(const s of sides){
      part(1,band,s*.084,1.02,-.169,.064,.77,.03);
      part(0,black,s*.109,.044+.058*Math.max(0,s*stride),-.054+.16*s*stride,.084,.058,.135);
    }
  }
  function neighbor(a,life,reduced){
    if(!a.job||!visible(a.x,a.z))return;
    const t=reduced?0:life.last;
    const priest=a.role==='priest',nun=a.role==='sister';
    const i=priest?life.i:nun?life.i+2:life.i+3;
    const tone=skin[i%4],fabric=priest?navy:nun?life.habit:life.coat;
    const talking=life.speech?.actor===a;
    const breathe=.009*Math.sin(t*2+i),step=reduced?0:Math.sin(a.stride)*a.gait;
    const work=!a.attentive&&!a.gait;
    const sweeping=a.job==='sweep',prayer=a.job==='prayer';
    const sweep=work&&sweeping?.22*Math.sin(t*3.2):0;
    const since=t-Math.max(a.waveAt??-Infinity,talking?life.speech.start:-Infinity);
    const wave=!reduced&&since>=0&&since<1.8?.5-.5*Math.cos(since/1.8*Math.PI*2):0;
    actor(a.x,.07+.021*Math.abs(step),a.z,a.yaw);
    if(nun||priest){
      robe(fabric,fabric,breathe,step);
      part(2,black,0,.91,0,.213,.064,.173);
      part(1,ivory,0,1.421,-.112,.096,.058,.038);
      if(nun){
        part(0,ivory,0,1.39,0,.247,.107,.198);
        part(0,ivory,0,1.58,.016,.146,.182,.146);
        part(0,fabric,0,1.641,.051,.158,.158,.154);
        part(3,fabric,0,1.395,.145,.204,.545,.129,-.18);
      }
      for(const s of sides)limb(gold,s*.108,1.393,-.151,0,1.184,-.199,.008);
      part(1,gold,0,1.14,-.206,.019,.125,.015);
      part(1,gold,0,1.16,-.206,.074,.017,.015);
    }else{
      part(0,fabric,0,1.13+breathe,0,.229,.34,.167);
      part(1,ivory,.122,1.213,-.145,.087,.067,.014);
      part(0,tone,0,1.421,0,.073,.092,.081);
    }
    for(const s of sides){
      if(!priest&&!nun){
        limb(navy,.105*s,.92,0,.108*s,.074,s*step*.24,.095);
        part(0,black,.106*s,.065,s*step*.24-.04,.092,.061,.145);
      }
      const raised=s===(sweeping?-1:1)?wave:0;
      const x=s*(prayer?.039:sweeping?.053:.213)+sweep+.17*s*raised;
      const y=(prayer?1.25:sweeping?1.08+s*.135:1.01)+raised*.48;
      const z=prayer?-.31:sweeping?-.36:.09*step*s-.231;
      limb(fabric,.189*s,1.32,0,s*.245,1.058+.18*raised,-.095,.075);
      limb(fabric,s*.245,1.058+.18*raised,-.095,x,y,z,.062);
      part(0,tone,x,y,z,.052,.076,.057);
    }
    if(sweeping){
      limb('#986035',sweep-.18,.13,-.48,sweep+.12,1.46,-.32,.023);
      part(1,'#be9452',sweep-.18,.1,-.48,.413,.17,.081);
    }
    if(a.job==='flowers'){
      part(2,'#59968a',0,.96,-.32,.158,.235,.158);
      limb('#40665f',-.212,1.01,-.231,.212,1.01,-.231,.021);
      limb('#59968a',.111,.92,-.32,.19,1.08,-.65,.035);
      if(work)for(let j=0;j<5;j++)part(0,'#aadbea',.19,1.04-.59*((t*1.38+j*.2)%1),-.67,.013,.031,.013);
    }
    face(i,1.58+breathe,reduced?0:.062*Math.sin(t+i),prayer?-.39:
      -.083+.069*Math.sin(t*2.4+i)-.16*wave,talking?.57*(life.speech.mouth??0):0,t,priest);
  }
  function ministers(site,reduced){
    const {ritual:r,reading}=site.mass,t=site.time;
    for(const [i,a] of [...r.servers,r.reader].entries()){
      if(!visible(a.x,a.z,a.y,2.2))continue;
      const reader=i===2,side=i===0?-1:1;
      const stride=reduced?0:a.stride;
      const readingNow=reader&&reading!==null&&reading!==2;
      const breath=reduced?0:.008*Math.sin(t*1.73+i);
      actor(a.x,a.y+.019*Math.abs(stride),a.z,a.yaw);
      robe(ivory,reader?'#275660':'#972c3b',breath,stride);
      face(i+1,1.56+breath,reader?0:.12*side,readingNow?-.32+.09*Math.sin(t*2):-.13,
        readingNow?site.mouth??0:0,t);
      for(const s of sides){
        const carrying=t<18||site.mass.left<15;
        const hand=reader?s*.17:s*.043,h=1.18+s*(carrying?.093:.021);
        limb(ivory,s*.184,1.31,0,s*.234,1.05,-.127,.082);
        limb(ivory,s*.234,1.05,-.127,hand,h,-.32,.066);
        part(0,skin[i+1],hand,h,-.32,.058,.067,.061);
      }
      if(reader){
        part(1,'#872434',0,1.18,-.36,.355,.249,.058,-.42);
        part(1,ivory,0,1.2,-.36,.337,.227,.064,-.42);
      }else if(t<18||site.mass.left<15){
        limb(gold,0,.55,-.34,0,1.65,-.34,.022);
        part(2,gold,0,1.64,-.34,.096,.055,.096);
        part(2,ivory,0,1.8,-.34,.046,.294,.046);
        part(0,'#ffbc45',0,1.99,-.34,.027,.065+breath,.027);
      }else if(r.offer>0){
        if(i===0){
          part(2,gold,0,1.26,-.34,.176,.032,.176);
          part(2,ivory,0,1.292,-.34,.114,.034,.114);
        }else{
          part(0,'#812637',0,1.26,-.34,.093,.117,.093);
          part(2,gold,0,1.381,-.34,.038,.114,.038);
        }
      }
    }
  }
  function candles(day,t){
    if(!day||!['Mùa Vọng','Phục sinh'].includes(day.season))return;
    const advent=day.season==='Mùa Vọng';
    actor(-1.52,.48,-18.45,0);
    part(2,gold,0,.036,0,.256,.072,.256);
    part(2,'#92642e',0,.51,0,.047,1,.047);
    part(2,gold,0,1,0,advent?.4:.156,.064,advent?.4:.156);
    if(advent)for(let i=0;i<20;i++){
      const a=i*Math.PI/10;
      part(0,i%2?'#225e45':'#407643',.33*Math.cos(a),1.07,.33*Math.sin(a),.125,.105,.125);
    }
    for(let i=0;i<(advent?4:1);i++){
      const x=advent?(i%2?.23:-.23):0,z=advent?(i<2?.23:-.23):0;
      const height=advent?.46:1.27,r=advent?.062:.094;
      part(2,advent?(i===2?'#f08896':'#75338a'):ivory,x,1.04+height/2,z,r,height,r);
      if(!advent){
        part(1,'#ac2132',0,1.84,.095,.03,.36,.013);
        part(1,'#ac2132',0,1.91,.095,.16,.034,.013);
        for(const y of [1.2,2.19])part(2,gold,0,y,0,.098,.038,.098);
      }
      if(!advent||i<day.week){
        part(0,'#ffac31',x,1.12+height,z,.042,.091+.009*Math.sin(t*7+i),.042);
        part(0,'#fff5a6',x,1.09+height,z+.015,.029,.056,.029);
      }
    }
  }
  function priest(t,id,mouth,site,reduced){
    const p=preacherPose(t,site.mass?site.readings.voice:id);
    const m=site.mass?.minister??0,give=site.giving??0;
    if(site.mass?.audio===null)Object.assign(p,{hand:0,mouth:0,page:0,nod:-.15});
    const r=site.mass?.ritual;
    const a=r?.priest??{x:2.78,y:.484,z:-18.19,yaw:Math.PI-.18,stride:0};
    const stride=reduced?0:a.stride;
    const fold=r&&!site.mass.cue&&site.mass.audio!==null&&site.mass.audio<24&&!m?1:0;
    const liftCup=r?.chalice??0,liftHost=r?.host??0,elevation=liftCup+liftHost;
    if(r&&!site.mass.passion&&site.mass.left<=101&&site.mass.left>86){
      actor(0,1.59,-19.91,0);
      const cx=.32*(1-liftCup),cy=.92*liftCup;
      part(2,gold,cx,cy,0,.104,.03,.104);
      part(2,gold,cx,cy+.106,0,.026,.187,.026);
      part(3,gold,cx,cy+.219,0,.123,.139,.123,Math.PI);
      part(2,gold,-.22,0,0,.155,.024,.155);
      part(2,ivory,-.22*(1-liftHost),.03+1.016*liftHost,0,.087,.014,.087,1.57*liftHost);
    }
    actor(a.x,a.y+.027*Math.abs(stride),a.z,a.yaw);
    if(m>.95){
      part(2,gold,.18,1.18,-.42,.112,.092,.112);
      part(2,gold,.18,1.08,-.42,.026,.15,.026);
      if(give>0)part(2,ivory,-.065,1.24+.075*give,-.48-.26*give,.058,.015,.058,1.3);
    }
    const b=reduced?0:.009*Math.sin(site.time*1.83);
    const fabric=site.celebration?.color??ivory;
    robe(fabric,gold,b,stride);
    if(site.life){
      const trim=['#a87629','#ae3244','#246958','#334f86','#713658'][site.life.i%5];
      for(const s of sides){
        part(1,trim,s*.084,1.019,-.188,.026,.76,.012);
        part(1,gold,s*.084,.76,-.198,.057,.014,.012);
      }
    }
    part(1,'#8c2532',0,1.204,-.192,.022,.174,.012);
    part(1,'#8c2532',0,1.231,-.193,.096,.025,.012);
    face(site.life?.i??0,1.579+b,reduced?0:p.gaze*(1-m),p.nod-.12*give-.45*(r?.bow??0)+.39*elevation,site.mass?.cue&&site.mass.reading!==2?0:mouth??p.mouth,site.time,true);
    for(const s of sides){
      const lift=(reduced?0:p.hand)*(s===p.side?1:.33)+(s>0?r?.blessing??0:0),page=s===1?Math.sin(Math.PI*p.page):0;
      const elbow=s*(.258+.151*lift+.032*give);
      let x=s*(.194+.265*lift-.124*elevation-.15*fold)-page*.31+(s<0?.129*give:0);
      let y=1.219+.91*liftHost+.80*liftCup+.331*lift+.065*page+.019*Math.sin(3*t+s);
      let z=-.453+.135*fold-.095*elevation+.097*lift-.109*page-(s<0?.215*give:0);
      const gesture=site.mass?.gesture;
      if(s>0&&gesture?.cross){
        const {amount,across,high}=gesture.cross;
        x+=((gesture.blessing?.31:.18)*across-x)*amount;
        y+=(1.18+.46*high-y)*amount;
        z+=((gesture.blessing?-.52:-.23)-z)*amount;
      }
      limb(fabric,s*.17,1.328+b,0,elbow,1.09+.61*elevation+.194*lift,-.16-.088*give,.105);
      limb(fabric,elbow,1.09+.61*elevation+.194*lift,-.16-.088*give,x,y,z,.081);
      part(0,skin[(site.life?.i??0)%4],x,y,z,.06,.044+.039*lift,.08,-lift*.65,0,-s*lift*.55);
      part(0,skin[(site.life?.i??0)%4],x-s*.048,y+.02,z,.021,.036,.033);
    }
    actor(2.78,1.661,-17.45,0);
    const angle=Math.PI*p.page;
    part(1,ivory,.123*Math.cos(angle),.012+.123*Math.sin(angle),0,.246,.009,.32,0,0,angle);
  }
  function singer(i,t,accent){
    const song=choirBreath(t,i),lift=.012*Math.sin(t*2+i);
    actor(-4.69+i*.648,.487,-18.13+.185*Math.sin(i*.82),Math.PI+.36+.04*Math.sin(t+i));
    robe(ivory,accent,lift);
    face(i+4,1.545+lift+.026*(i%3),.12*Math.sin(t*.9+i),-.142+.108*Math.sin(t*1.4+i),song,t);
    for(const s of sides){
      limb(ivory,s*.184,1.314,0,s*.246,1.07,-.128,.09);
      limb(ivory,s*.246,1.07,-.128,s*.179,1.167+lift,-.316,.065);
      part(1,'#632832',s*.087,1.199+lift,-.336,.181,.227,.026,-.47,-s*.29);
      part(1,ivory,s*.087,1.21+lift,-.324,.168,.224,.021,-.47,-s*.29);
      part(0,skin[i%4],s*.175,1.153+lift,-.347,.046,.061,.039);
    }
  }
  function organist(t,playing){
    actor(4.58,.488,-18.24,Math.PI/2);
    part(1,'#613a29',0,.55,-.65,1.51,1.09,.44);
    part(1,'#301f1b',0,.84,-.447,1.52,.13,.38);
    for(let i=0;i<21;i++){
      const x=(i-10)*.064;
      part(1,ivory,x,.921,-.412,.06,.041,.252);
      if(i%7!==2&&i%7!==6)part(1,black,x+.03,.964,-.466,.035,.049,.145);
      const h=1.18+Math.abs(x)*1.46;
      part(2,i%2?gold:'#b88e54',x,1+h/2,-.77,.027,h,.027);
    }
    part(0,navy,0,1.07,0,.196,.332,.147);
    face(7,1.504,.08,-.23+.072*Math.sin(t*3),0,t);
    for(const s of sides){
      const x=s*.195+(playing?.083*Math.sin(t*3+s):0);
      limb(navy,s*.144,1.293,0,s*.246,1.028,-.12,.082);
      limb(navy,s*.246,1.028,-.12,x,.99,-.353,.064);
      part(0,skin[3],x,.986+(playing?.027*Math.sin(13*t+s):0),-.353,.073,.041,.083);
      limb(navy,s*.098,.86,0,s*.098,.081,-.084,.087);
      part(0,black,s*.098,.05,-.127,.078,.051,.13);
    }
  }
  const scaleVector=new Vector3();
  function roomPerson(a,t,variant){
    if(!visible(a.x,a.z,a.room.level*4))return;
    const {job,i}=a;
    const child=job==='student',teach=job==='teacher'||job==='speaker';
    const reading=job==='read'||job==='singer'||child;
    const moving=Math.sin(t*2.3+i),phase=(t+i*1.73)%9;
    const raise=a.answer&&t%14>4&&t%14<7?Math.sin((t%14-4)*Math.PI/3):0;
    const speaking=job==='teacher'&&t%14<5||a.answer&&t%14>6&&t%14<11||job==='speaker'||(job==='singer'&&a.room.note!=null)||(job==='guest'||job==='clerk')&&phase<3.2;
    const sit=a.sit,scale=a.size??1;
    const shade=child?'#faf3de':job==='clerk'?'#346079':coats[(i+variant)%7];
    actor(a.x,a.room.level*4+.045+(1-scale)*.49* sit,a.z,a.yaw);
    root.scale(scaleVector.setScalar(scale));
    joint.copy(root);
    const hip=sit?.55:.82,step=Math.sin(a.stride)*a.gait;
    part(0,navy,0,hip,0,.181,.113,.132);
    part(0,shade,0,hip+.31,0,.217,.307,.146);
    part(0,skin[i%4],0,hip+.606,0,.067,.085,.072);
    if(child||teach||job==='clerk'){
      const trim=child?(a.room.side<0?'#d74738':'#2b779b'):gold;
      for(const s of sides)limb(trim,s*.146,hip+.533,-.075,0,hip+.39,-.157,.024);
      part(1,child?trim:ivory,0,hip+.334,-.155,child?.045:.119,.105,.019);
    }
    const gaze=a.look+.12*Math.sin(t*.92+i);
    face(i,hip+.748,gaze,reading&&!raise?-.27:-.07+.05*moving,speaking?.4*Math.abs(Math.sin(t*11)):0,t);
    for(const s of sides){
      const x=s*.101,kz=sit?-.31:-.05+s*step*.1,ky=sit?.482:.421;
      const foot=sit?-.36:s*step*.18;
      limb(navy,x,hip,0,x,ky,kz,.081);
      limb(navy,x,ky,kz,x,.08,foot,.062);
      part(0,black,x,.056,foot-.033,.076,.056,.126);
      let hx=s*.18,hy=hip+.39,hz=-.341;
      if(job==='pray'){hx=s*.04;hy=hip+.48}
      if(job==='piano'){
        hx+=((a.room.note??1)-1)*.128;
        hy=.96-(a.room.note==null?0:.047);hz=-.506;
      }else if(job==='clerk'){
        hx+=.053*moving;hy=(sit?.855:.934)+.024*Math.sin(t*12+s);hz=-.506;
      }
      if(job==='cook'||job==='tidy'){hy=job==='cook'?1.09:.85;hz=-.548;hx+=moving*.102}
      if(job==='eat'){hy=.94+.27*Math.max(0,moving);hz=-.531+.34*Math.max(0,moving)}
      if(s===1&&(raise||teach||speaking&&job==='guest')){
        const lift=teach?.42+.23*moving:raise||.29;
        hx+=.17*lift;hy+=.68*lift;hz-=.11*lift;
      }
      const elbow=hip+.23+Math.max(0,hy-hip-.44)*.68;
      limb(shade,s*.174,hip+.49,0,s*.23,elbow,-.129,.074);
      limb(shade,s*.23,elbow,-.129,hx,hy,hz,.058);
      part(0,skin[i%4],hx,hy,hz,.052,.057,.062);
      if(reading){
        const tilt=.27*s+.13*Math.sin(t*1.5+i);
        part(1,'#794133',s*.093,hip+.385,-.358,.194,.237,.029,-.68,tilt);
        part(1,ivory,s*.093,hip+.398,-.342,.178,.229,.024,-.68,tilt);
      }
    }
    if(job==='clerk'){
      part(1,'#3a4148',0,.835,-.462,.54,.028,.194);
      part(1,'#fff0ce',.42,.851,-.76,.27,.064,.35);
    }
    if(job==='eat'||job==='cook'){
      const y=job==='cook'?1.044:.834;
      part(2,ivory,0,y,-.808,.185,.055,.185);
      part(0,'#df983e',0,y+.047,-.808,.122,.043,.121);
      part(2,'#7aaca2',.31,y+.075,-.734,.063,.177,.063);
    }
  }
  return (batches,site,reduced,house,eye,enclosed,hiddenNave)=>{
    const origin=house??site;
    eyeX=eye?eye.x-origin.x:null;
    eyeZ=eye?eye.z-origin.z:null;
    if(house){
      meshes=batches;
      for(const mesh of meshes)mesh.count=0;
      for(const a of house.occupants??[])roomPerson(a,reduced?0:house.clock,site.life.i);
      upload();
      return;
    }
    meshes=batches;
    for(const mesh of meshes)mesh.count=0;
    const t=site.time??0;
    for(const group of [site.people,site.departing,site.faithful])for(const a of group??[]){
      if(!enclosed)transport(a,t,site.life?.i??0);
      if(!a.hidden&&a.stage!=='gone'&&(!enclosed||a.z<1)&&(!hiddenNave||a.z>-1))visitor(a,site,reduced);
    }
    if(site.life&&!enclosed){
      for(const z of [4,8]){
        if(!visible(-5.71,z))continue;
        actor(-5.71,0,z,0);
        for(let i=-3;i<=3;i++){
          const h=.52+.09*Math.cos(i*4);
          limb('#49703a',0,.17,i*.17,0,h,i*.17,.018);
          part(0,'#5c893a',.035,h-.13,i*.17,.078,.119,.056,0,0,-.46);
          part(0,i%2?'#fff0d6':'#ed8190',0,h,i*.17,.093,.076,.089);
          part(0,gold,.076,h+.025,i*.17,.037,.037,.037);
        }
      }
      const event=site.life.outreach;
      if(event){
        const {host,points,progress,done,id}=event;
        const pulse=reduced?0:.05*Math.sin(site.life.last*4);
        if(!done&&host.job){
          actor(host.x,2.14+pulse,host.z,0);
          part(1,gold,0,0,0,.18,.18,.18,.78,.78,.78);
        }
        points.forEach(([x,z],i)=>{
          actor(x,.065,z,0);
          const finished=done||(progress!=null&&i<progress);
          if(i===progress&&!done){
            for(let j=0;j<12;j++){
              const angle=j*Math.PI/6;
              part(0,gold,.52*Math.cos(angle),.035,.52*Math.sin(angle),.05,.027,.05);
            }
          }
          if(id==='sweep'&&!finished){
            for(let j=0;j<7;j++)part(0,j%2?'#b75d25':'#dc9f35',.31*Math.cos(j*2),.022,.29*Math.sin(j*2),.1,.015,.046,0,j);
          }else if(id==='gifts'){
            part(1,finished?'#bf3941':'#b17c48',0,.18,0,.55,.36,.45);
            if(finished){
              part(1,gold,0,.19,0,.07,.39,.47);
              part(1,gold,0,.37,0,.57,.04,.065);
            }
          }else if(id==='flowers'&&finished){
            for(let j=-2;j<=2;j++)part(0,'#69cded',0,.29+.05*Math.cos(j),j*.13,.04,.067,.04);
          }
        });
      }
      for(const a of site.life.actors)neighbor(a,site.life,reduced);
    }
    if(hiddenNave)return upload();
    if(visible(-1.52,-18.45,.48,2.5))candles(site.displayDay,reduced?0:t);
    if(site.mass)ministers(site,reduced);
    if(!site.silent)priest(site.mass?.audio??t,site.id,site.mouth,site,reduced);
    const accent=(site.style??site.id)==='anh-sao'?'#ac243d':(site.style??site.id)==='an-binh'?'#315e9b':'#126456';
    if(!site.silent)for(let i=0;i<5;i++)if(visible(-4.69+i*.648,-18.13,.49))singer(i,site.phase,accent);
    if(!site.silent&&!site.mass?.passion&&visible(4.58,-18.24,.49,2.1))organist(t,site.phase<24);
    upload();
  };
  function upload(){
    for(const mesh of meshes){
      mesh.visible=mesh.count>0;
      if(!mesh.visible)continue;
      for(const attribute of [mesh.instanceMatrix,mesh.instanceColor]){
        attribute.setUsage(DynamicDrawUsage);
        attribute.clearUpdateRanges();
        attribute.addUpdateRange(0,mesh.count*attribute.itemSize);
        attribute.needsUpdate=true;
      }
    }
  };
}

export default function Parish({site,reducedMotion,house,session}){
  const batches=useRef([]),view=useMemo(parishView,[]);
  const animate=useMemo(()=>animator(view.visible),[view]);
  const budget=React.useContext(LightBudget);
  useFrame(({clock,camera})=>{
    const car=session.current;
    const enclosed=enclosedNave(car,camera.position);
    if(house&&enclosed)return;
    if(!view.update(camera,house??site,clock.elapsedTime,budget!=='normal',!!house))return;
    animate(batches.current,site,reducedMotion,house,budget==='normal'||car.photo?null:camera.position,enclosed,!house&&behindClosedDoors(site,car,camera.position));
  });
  return <group>{[<sphereGeometry args={budget==='normal'?[1,10,8]:[1,7,5]}/>,<boxGeometry/>,<cylinderGeometry args={[1,1,1,budget==='normal'?8:6]}/>,
    <cylinderGeometry args={[.72,1,1,12]}/>].map((geometry,i)=>
    <instancedMesh key={i} ref={node=>{batches.current[i]=node}} args={[null,null,[4200,2200,2600,18][i]]} frustumCulled={false}>
      {geometry}<meshStandardMaterial roughness={.73}/>
    </instancedMesh>)}</group>;
}
