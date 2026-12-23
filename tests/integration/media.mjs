// Test artifacts are opt-in and never belong in the documentation tree.
import {mkdirSync,writeFileSync,readdirSync,statSync,unlinkSync} from 'node:fs';
import {join} from 'node:path';

const folder='test-results/media';
let cleaned=false;
function output(path){
  if(!cleaned){
    mkdirSync(folder,{recursive:true});
    const cutoff=Date.now()-7*86400000;
    for(const entry of readdirSync(folder,{withFileTypes:true})){
      if(!entry.isFile()||!/^qa-.*\.(png|jpe?g|webm|webp)$/i.test(entry.name))continue;
      const file=join(folder,entry.name);
      try{
        if(statSync(file).mtimeMs<cutoff)unlinkSync(file);
      }catch(error){if(error.code!=='ENOENT')throw error}
    }
    cleaned=true;
  }
  return join(folder,'qa-'+path.replace(/^(docs|test-results|\/tmp)\//,'').replaceAll('/','-'));
}
export async function testShot(target,options){
  if(process.env.TEST_MEDIA==='1')return target.screenshot({...options,path:output(options.path)});
}
export function testVideo(path,data){
  if(process.env.TEST_MEDIA!=='1')return;
  const file=output(path);
  writeFileSync(file,data);
}
