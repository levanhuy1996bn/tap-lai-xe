// Periodic traffic only. The argument is aggregate career session-hours per month.
import {drivingMs} from '../src/game/poll.js';
import {readdirSync,readFileSync,statSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const career=Number(process.argv[2]??1);
if(!Number.isFinite(career)||career<0)throw Error('Expected a non-negative hour count');
const assets=readdirSync('dist/assets',{recursive:true}).filter(f=>statSync('dist/assets/'+f).isFile());
for(const name of assets)if(!/-[A-Za-z0-9_-]{8}\.[^.]+$/.test(name))throw Error('Unversioned immutable asset: '+name);
const sizes=assets.map(f=>gzipSync(readFileSync('dist/assets/'+f)).length);
console.log(JSON.stringify({
  hours:{career},
  periodicReads:{career:Math.ceil(career*3600000/drivingMs.checkpoint)},
  build:{files:assets.length,allAssetsGzipBytes:sizes.reduce((a,b)=>a+b,0),largestGzipBytes:Math.max(...sizes)}
},null,2));
