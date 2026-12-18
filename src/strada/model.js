// STR1 decoder adapted from Strada motor.js (MIT, see public/strada/LICENSE.txt).
import {BufferGeometry,BufferAttribute,Color} from 'three';
const colors=['#ffffff','#172b38','#21242a','#191b20','#a4adb5','#dae0e4','#44454a',
  '#99112b','#df1432','#ff1e32','#c3e6ff','#fff7df','#257ac4','#ffaf15','#34353a',
  '#6d7480','#fb3714','#817e7a','#535254','#1e2126','#a99781'].map(c=>new Color(c));
export function decodeCar(buffer){
  if(new Uint32Array(buffer,0,1)[0]!==0x31525453)throw Error('Invalid STR1');
  const [offset,radius,frontRadius,rear,front]=new Float32Array(buffer,4,6);
  let cursor=28;
  function group(){
    const [n,count]=new Uint32Array(buffer,cursor,2);
    cursor+=8;
    const vertices=new Int16Array(buffer,cursor,n*8);
    cursor+=16*n;
    const indices=new Uint32Array(buffer,cursor,count);
    cursor+=4*count;
    const position=new Float32Array(n*3),normal=new Int16Array(n*3);
    const color=new Float32Array(n*3),finish=new Uint8Array(n);
    for(let i=0;i<n;i++){
      const j=i*8,k=i*3;
      finish[i]=vertices[j+6];
      const base=colors[finish[i]]??colors[6];
      const ao=.36+.64*vertices[j+7]/255;
      color[k]=base.r*ao;color[k+1]=base.g*ao;color[k+2]=base.b*ao;
      for(let a=0;a<3;a++){
        position[k+a]=vertices[j+a]/12000;
        normal[k+a]=vertices[j+a+3];
      }
    }
    const g=new BufferGeometry();
    g.setAttribute('position',new BufferAttribute(position,3));
    g.setAttribute('normal',new BufferAttribute(normal,3,true));
    g.setAttribute('color',new BufferAttribute(color,3));
    g.setAttribute('finish',new BufferAttribute(finish,1));
    g.setIndex(new BufferAttribute(indices,1));
    return g;
  }
  return {offset,radius,frontRadius,rear,front,body:group(),wheel:group()};
}
