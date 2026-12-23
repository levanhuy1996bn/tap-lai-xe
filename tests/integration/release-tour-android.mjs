// Run only against an authorized physical handset with Chrome already open.
import {execFileSync,spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {homedir} from 'node:os';
import {fileURLToPath} from 'node:url';
const sdk=homedir()+'/Library/Android/sdk/platform-tools/adb';
const bin=process.env.ADB||(existsSync(sdk)?sdk:'adb');
const adb=(...args)=>execFileSync(bin,args,{encoding:'utf8',timeout:12000}).trim();
const devices=adb('devices').split('\n').slice(1).filter(l=>/\sdevice$/.test(l)).map(l=>l.split(/\s/)[0]);
if(!process.env.ANDROID_SERIAL&&devices.length===1)process.env.ANDROID_SERIAL=devices[0];
if(!devices.includes(process.env.ANDROID_SERIAL))throw Error('Cần một điện thoại Android đã cấp quyền USB. Nếu có nhiều máy, chọn ANDROID_SERIAL.');
if(process.env.ANDROID_SERIAL.startsWith('emulator-')||adb('shell','getprop','ro.kernel.qemu')==='1')
  throw Error('Bài đo này yêu cầu điện thoại thật.');
const model=adb('shell','getprop','ro.product.model');
const version=adb('shell','getprop','ro.build.version.release');
console.log('Android',version,model);
if(!adb('shell','pidof','com.android.chrome'))throw Error('Mở Chrome trên điện thoại trước khi đo.');
let port,reversed=false;
try{
  port=adb('forward','tcp:0','localabstract:chrome_devtools_remote');
  if(!/^\d+$/.test(port))throw Error('Không lấy được cổng Chrome DevTools.');
  adb('reverse','--no-rebind','tcp:5636','tcp:5636');
  reversed=true;
  const file=fileURLToPath(new URL('release-tour.mjs',import.meta.url));
  const run=spawnSync(process.execPath,[file],{stdio:'inherit',env:{...process.env,ADB:bin,
    ANDROID_MODEL:model,ANDROID_VERSION:version,ANDROID_CDP:'http://127.0.0.1:'+port}});
  if(run.error)throw run.error;
  process.exitCode=run.status??1;
}finally{
  if(reversed)spawnSync(bin,['reverse','--remove','tcp:5636']);
  if(/^\d+$/.test(port))spawnSync(bin,['forward','--remove','tcp:'+port]);
}
