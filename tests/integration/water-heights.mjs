import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const browser=await chromium.launch({channel:'chrome'});
try{
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))});
  // Expose the actual shaders and pool grid only in this isolated Vite response.
  await page.route(/\/src\/(aqua-park|living-water)\.jsx(\?|$)/,async r=>{
    const response=await r.fetch();
    const extra=r.request().url().includes('aqua-park')?',surface':'';
    await r.fulfill({response,body:await response.text()+'\nexport {vertexShader'+extra+'};'});
  });
  await page.route('**/height-test',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Water</title>'}));
  await page.goto('http://localhost:5173/height-test');
  const results=await page.evaluate(async()=>{
    const T=await import('/node_modules/three/build/three.module.js');
    const water=await import('/src/living-water.jsx');
    const park=await import('/src/aqua-park.jsx');
    const {basins,waterAt}=await import('/src/game/aqua.js');
    const {airAt,swell,smooth}=await import('/src/game/landscape.js');
    const renderer=new T.WebGLRenderer();
    const target=new T.WebGLRenderTarget(33,33,{type:T.FloatType});
    renderer.setRenderTarget(target);
    const out=[],pixels=new Float32Array(33*33*4);
    for(const [name,mode,x,z,w,h,s] of [
      ['harbor',0,120,140,1200,1000,208],['bay',1,0,0,700,850,208],
      ['lake',2,-480,326,56,48,76],['ferry',3,-325,510,81,200,128],
      ['ocean',4,-1160,625,1050,1500,208],['lazy',5,-538,737],['wave',5,-555,689]
    ]){
      const bath=mode===5,scene=new T.Scene();
      const grid=bath?park.surface(basins.find(p=>p.id===name)):new T.PlaneGeometry(1,1,s,s);
      const uniforms={time:{value:0},t:{value:0},wind:{value:new T.Vector2()},extent:{value:new T.Vector2(w,h)},mode:{value:mode}};
      const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
        vertexShader:bath?park.vertexShader.replace('gl_Position=','v.y=h;gl_Position='):water.vertexShader,
        fragmentShader:'varying vec3 '+(bath?'v':'world')+';void main(){gl_FragColor=vec4('+(bath?'v':'world')+',1.);}'});
      const mesh=new T.Mesh(grid,mat);
      if(!bath)mesh.position.set(x,0,z);
      mesh.frustumCulled=false;
      scene.add(mesh);
      const radius=name==='lazy'?1.5:8;
      const camera=new T.OrthographicCamera(-radius,radius,radius,-radius,.1,100);
      camera.position.set(x,20,z);camera.up.set(0,0,-1);camera.lookAt(x,0,z);
      const deviations=[];
      for(const t of [0,1.7,4.3,11.4]){
        const wind=airAt(t);
        uniforms.wind.value.set(wind.x,wind.z);uniforms.t.value=uniforms.time.value=t;
        renderer.render(scene,camera);
        renderer.readRenderTargetPixels(target,0,0,33,33,pixels);
        for(let i=0;i<pixels.length;i+=4){
          const a=pixels[i],b=pixels[i+2];
          if(!pixels[i+3])continue;
          let y=swell(a,b,t,wind,mode===0);
          if(bath)y=waterAt(a,b,t)?.surface;
          if(mode===2||mode===3)y=(mode===2?.013:.027)*(Math.sin(.7*a+1.3*b-1.6*t)+.6*Math.sin(2*a-.6*b-2.1*t));
          if(mode===4)y*=smooth((Math.min(Math.hypot(a+924,b-830),Math.hypot(a+1110,b-630),Math.hypot(a+934,b-404))-46)/44);
          if(Number.isFinite(y))deviations.push(1000*Math.abs(y-pixels[i+1]));
        }
      }
      deviations.sort((a,b)=>a-b);
      out.push({name,n:deviations.length,p95mm:deviations[Math.floor(deviations.length*.95)],maxmm:deviations.at(-1)});
      grid.dispose();mat.dispose();
    }
    target.dispose();renderer.dispose();
    return out;
  });
  console.table(results);
  assert.deepEqual(errors,[]);
  assert.ok(results.every(r=>r.n>4000&&r.maxmm<15));
  writeFileSync('docs/phase-87/heights.json',JSON.stringify(results,null,2));
}finally{await browser.close()}
