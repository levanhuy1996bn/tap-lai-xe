// Periodic traffic only. Arguments are aggregate session-hours per month.
import {pollMs,drivingMs} from '../src/game/poll.js';
import {readdirSync,statSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
const args=process.argv.slice(2).map(Number);
if(args.length>5||args.some(n=>!Number.isFinite(n)||n<0))throw Error('Expected up to five non-negative hour counts');
const [community=1,chat=0,directory=1,room=1,career=1]=args;
if(chat>community)throw Error('Chat hours are part of community hours');
const calls=(hours,ms)=>Math.ceil(hours*3600000/ms);
const assets=readdirSync('dist/assets',{recursive:true}).filter(f=>statSync('dist/assets/'+f).isFile());
for(const name of assets)if(!/-[A-Za-z0-9_-]{8}\.[^.]+$/.test(name))throw Error('Unversioned immutable asset: '+name);
const sizes=assets.map(f=>gzipSync(readFileSync('dist/assets/'+f)).length);
console.log(JSON.stringify({
  hours:{community,chat,directory,fullFourDriverRoom:room,career},
  periodicReads:{board:calls(community,pollMs.board),friends:calls(community-chat,pollMs.contacts)+calls(chat,pollMs.chat),
    directory:calls(directory,pollMs.directory),convoy:calls(room,drivingMs.heartbeat)*4,career:calls(career,drivingMs.checkpoint)},
  movingRoomPoseMessages:calls(room,drivingMs.pose)*4*4,
  build:{files:assets.length,allAssetsGzipBytes:sizes.reduce((a,b)=>a+b,0),largestGzipBytes:Math.max(...sizes)}
},null,2));
